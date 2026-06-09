import mongoose from "mongoose";
import Restaurant from "../models/restaurantModel.js";
import Order from "../models/orderModel.js";
import Menu from "../models/MenuModel.js";
import User from "../models/userModel.js";
import fs from "fs";
import path from "path";

export async function addRestaurant(req, res) {
    try {
        const existingRestaurant = await Restaurant.findOne({ owner: req.session.user._id });
        if (existingRestaurant) {
            return res.render("owner/addRestaurant", {
                title: "Add Restaurant", layout: "owner/layout",
                user: req.session.user, error: "You already have a restaurant"
            });
        }
        const { restaurantName, location, cuisine, openTime, closeTime } = req.body;
        const restaurant = new Restaurant({
            owner: req.session.user._id, name: restaurantName,
            location, cuisine, openTime, closeTime
        });
        await restaurant.save();
        return res.redirect("/owner/dashboard");
    } catch (err) {
        console.error("addRestaurant error:", err);
        return res.render("owner/addRestaurant", {
            title: "Add Restaurant", layout: "owner/layout",
            user: req.session.user, error: "Something went wrong"
        });
    }
}

export async function addMenu(req, res) {
    try {
        const restaurant = await Restaurant.findOne({ owner: req.session.user._id });
        if (!restaurant) return res.redirect("/owner/dashboard");

        const { name, price, category, foodType, isAvailable } = req.body;
        const image = req.file ? req.file.filename : null;

        const menuItem = new Menu({
            restaurant: restaurant._id, name,
            price: Number(price),
            category: category?.toLowerCase().trim(),
            foodType, image,
            isAvailable: isAvailable ? true : false
        });
        await menuItem.save();
        res.json(menuItem);
    } catch (err) {
        console.error("addMenu error:", err);
        res.redirect("/owner/dashboard");
    }
}

export async function showDashboard(req, res) {
    try {
        if (!req.session.user) return res.redirect("/login");
        const user = req.session.user;
        const restaurant = await Restaurant.findOne({ owner: user._id });
        if (!restaurant) return res.redirect("/owner/restaurant/add");

        // FIX: populate customer so name shows in dashboard table
        const recentOrders = await Order.find({ restaurant: restaurant._id })
            .populate("customer", "name")
            .sort({ createdAt: -1 })
            .limit(5);

        const allOrders = await Order.find({ restaurant: restaurant._id });
        const totalOrders = allOrders.length;
        const activeOrders = allOrders.filter(o =>
            ["placed", "preparing", "out_for_delivery"].includes(o.status)).length;
        const totalRevenue = allOrders
            .filter(o => o.status === "delivered")
            .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

        const menuItems = await Menu.find({ restaurant: restaurant._id });

        res.render("owner/dashboard", {
            title: "Owner Dashboard", layout: "owner/layout",
            user, restaurant, page: "dashboard",
            recentOrders, menuItems, totalOrders, activeOrders, totalRevenue
        });
    } catch (err) {
        console.error("showDashboard error:", err);
        res.status(500).render("error", { message: "Failed to load dashboard", user: req.session.user || null });
    }
}

export function showAddRestaurant(req, res) {
    if (!req.session.user) return res.redirect("/login");
    res.render("owner/addRestaurant", {
        title: "Add Restaurant", layout: "owner/layout", user: req.session.user
    });
}

export async function showAddMenu(req, res) {
    if (!req.session.user) return res.redirect("/login");
    const restaurant = await Restaurant.findOne({ owner: req.session.user._id });
    if (!restaurant) return res.redirect("/owner/dashboard");
    res.render("owner/addMenu", { title: "Add Menu", layout: "owner/layout", user: req.session.user });
}

export async function showMenu(req, res) {
    if (!req.session.user) return res.redirect("/login");
    const restaurant = await Restaurant.findOne({ owner: req.session.user._id });
    if (!restaurant) return res.redirect("/owner/dashboard");
    const menu = await Menu.find({ restaurant: restaurant._id });
    res.render("owner/manageMenu", {
        title: "Manage Menu", layout: "owner/layout",
        user: req.session.user, restaurant, menu
    });
}

export async function showOrders(req, res) {
    try {
        if (!req.session.user) return res.redirect("/login");
        const restaurant = await Restaurant.findOne({ owner: req.session.user._id });
        if (!restaurant) return res.redirect("/owner/dashboard");

        // BUG FIX 1: was missing .populate("customer") so order.customer?.name
        // was undefined and every card showed a blank customer name
        const orders = await Order.find({ restaurant: restaurant._id })
            .populate("customer", "name email")
            .sort({ createdAt: -1 });

        res.render("owner/orders", {
            title: "Orders", layout: "owner/layout",
            user: req.session.user, orders
        });
    } catch (err) {
        console.error("showOrders error:", err);
        res.status(500).render("error", { message: "Failed to load orders", user: req.session.user || null });
    }
}

export async function showProfile(req, res) {
    if (!req.session.user) return res.redirect("/login");
    const user = req.session.user;
    const restaurant = await Restaurant.findOne({ owner: user._id });
    return res.render("owner/profile", {
        layout: "owner/layout", title: "Profile", user, restaurant
    });
}

export async function updateMenuItem(req, res) {
    try {
        const { name, price, category, foodType, isAvailable } = req.body;
        const updated = await Menu.findByIdAndUpdate(req.params.id, {
            name, price: Number(price),
            category: category?.toLowerCase().trim(),
            foodType, isAvailable: isAvailable ? true : false
        }, { new: true });
        if (!updated) return res.status(404).json({ error: "Item not found" });
        res.json(updated);
    } catch (err) {
        console.error("updateMenuItem error:", err);
        res.status(500).json({ error: "Update failed" });
    }
}

export async function deleteMenuItem(req, res) {
    try {
        const item = await Menu.findById(req.params.id);
        if (!item) return res.status(404).json({ error: "Item not found" });
        if (item.image) {
            const imagePath = path.join(process.cwd(), "public", "uploads", item.image);
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }
        await Menu.findByIdAndDelete(req.params.id);
        res.redirect("/owner/dashboard?tab=menu");
    } catch (err) {
        console.error("deleteMenuItem error:", err);
        res.status(500).json({ error: "Delete failed" });
    }
}

export async function editProfile(req, res) {
    try {
        const user = await User.findById(req.session.user._id);
        const restaurant = await Restaurant.findOne({ owner: req.session.user._id });
        res.render("owner/editProfile", { user, restaurant, layout: "owner/layout", title: "Edit Profile" });
    } catch (err) {
        console.error("editProfile error:", err);
        res.redirect("/owner/profile");
    }
}

export async function updateProfile(req, res) {
    try {
        const { name, cuisine, location, openTime, closeTime, isOpen } = req.body;
        const updateData = { name, cuisine, location, openTime, closeTime, isOpen: isOpen === "true" };
        if (req.file) {
            const existing = await Restaurant.findOne({ owner: req.session.user._id });
            if (existing?.image) {
                const oldPath = path.join(process.cwd(), "public", "uploads", existing.image);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }
            updateData.image = req.file.filename;
        }
        const restaurant = await Restaurant.findOneAndUpdate(
            { owner: req.session.user._id }, updateData, { new: true }
        );
        if (!restaurant) return res.status(404).send("Restaurant not found");
        res.redirect("/owner/profile");
    } catch (err) {
        console.error("updateProfile error:", err);
        res.status(500).send("Update failed");
    }
}

export async function updateOrderStatus(req, res) {
    try {
        const { status } = req.body;
        const orderId = req.params.id;

        // BUG FIX 2: no input validation — any string was accepted and saved to DB
        const VALID_STATUSES = ["placed", "preparing", "out_for_delivery", "delivered"];
        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).json({ error: "Invalid status value" });
        }

        // BUG FIX 3: no order existence check — findByIdAndUpdate silently did nothing on bad ID
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ error: "Order not found" });

        // BUG FIX 4: no transition guard — owner could skip steps (placed → delivered)
        // which leaves delivery partner stuck as unavailable and breaks the flow
        const ALLOWED_TRANSITIONS = {
            placed:           "preparing",
            preparing:        "out_for_delivery",
            out_for_delivery: "delivered"
        };
        if (ALLOWED_TRANSITIONS[order.status] !== status) {
            return res.status(400).json({
                error: `Cannot change status from "${order.status}" to "${status}". Next allowed: "${ALLOWED_TRANSITIONS[order.status]}"`
            });
        }

        let updateData = { status };

        // Assign available delivery partner when dispatching
        if (status === "out_for_delivery") {
            const deliveryBoy = await User.findOne({ role: "delivery", isAvailable: true });
            if (deliveryBoy) {
                updateData.deliveryPartner = deliveryBoy._id;
                deliveryBoy.isAvailable = false;
                await deliveryBoy.save();
            }
        }

        // BUG FIX 5: delivery partner was never freed when order was marked delivered
        // so partners would stay isAvailable:false forever after their first delivery
        if (status === "delivered" && order.deliveryPartner) {
            await User.findByIdAndUpdate(order.deliveryPartner, { isAvailable: true });
        }

        await Order.findByIdAndUpdate(orderId, updateData);
        res.json({ success: true, newStatus: status });

    } catch (err) {
        console.error("updateOrderStatus error:", err);
        res.status(500).json({ error: "Failed to update order status" });
    }
}
