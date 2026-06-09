import Cart from "../../models/cartModel.js";
import Order from "../../models/orderModel.js";
import Menu from "../../models/MenuModel.js";

export async function getCart(req, res) {
    try {
        const userId = req.session.user?._id;
        if (!userId) {
            return res.redirect("/login");
        }

        const cart = await Cart.findOne({ user: userId })
            .populate({
                path: "items.menuItem",
                populate: {
                    path: "restaurant",
                    select: "name"
                }
            });

        const items = cart ? cart.items.map(item => ({
            _id: item._id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.menuItem?.image || null,
            restaurantName: item.menuItem?.restaurant?.name || "Restaurant"
        })) : [];

        // FIX: pass user to view so customerNav partial can render correctly
        res.render("user/cart", { cart: items, user: req.session.user || null });

    } catch (err) {
        res.render("error", {
            message: "Error while loading cart",
            user: req.session.user || null
        });
    }
}

export async function addToCart(req, res) {
    try {
        const userId = req.session.user?._id;
        const { menuId } = req.body;

        if (!userId) return res.status(401).json({ error: "Not logged in" });

        const menuItem = await Menu.findById(menuId);
        if (!menuItem) return res.status(404).json({ error: "Menu item not found" });

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = await Cart.create({
                user: userId,
                restaurant: menuItem.restaurant,
                items: []
            });
        } else {
            if (
                cart.items.length > 0 &&
                cart.restaurant &&
                cart.restaurant.toString() !== menuItem.restaurant.toString()
            ) {
                return res.status(400).json({
                    error: "You can only order from one restaurant at a time. Clear your cart first."
                });
            }
            cart.restaurant = menuItem.restaurant;
        }

        const existingItem = cart.items.find(
            item => item.menuItem.toString() === menuId
        );

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.items.push({
                menuItem: menuId,
                name: menuItem.name,
                price: menuItem.price,
                quantity: 1
            });
        }

        await cart.save();

        res.json({ success: true, cart });

    } catch (err) {
        res.render("error", {
            message: "Error while adding to cart",
            user: req.session.user || null
        });
    }
}

// INCREASE QTY
export async function increaseQty(req, res) {
    try {
        const userId = req.session.user?._id;
        const { itemId } = req.params;

        if (!userId) {
            return res.redirect("/login");
        }

        await Cart.updateOne(
            { user: userId, "items._id": itemId },
            { $inc: { "items.$.quantity": 1 } }
        );

        res.json({ success: true });

    } catch (err) {
        res.status(500).json({ error: "Error while increasing quantity" });
    }
}

// DECREASE QTY
export async function decreaseQty(req, res) {
    try {
        const { itemId } = req.params;
        const userId = req.session.user?._id;
        if (!userId) return res.redirect("/login");

        const cart = await Cart.findOne({ user: userId });
        if (!cart) {
            return res.status(400).json({ error: "Cart not found" });
        }

        const item = cart.items.find(i => i._id.toString() === itemId);

        if (!item) {
            return res.status(404).json({ error: "Item not found in cart" });
        }

        if (item.quantity > 1) {
            item.quantity--;
        } else {
            cart.items = cart.items.filter(i => i._id.toString() !== itemId);
        }

        await cart.save();

        return res.json({ success: true, cart });

    } catch (err) {
        res.status(500).json({ error: "Error while updating cart" });
    }
}

// REMOVE ITEM
export async function removeItem(req, res) {
    try {
        const { itemId } = req.params;
        const userId = req.session.user?._id;
        if (!userId) return res.redirect("/login");

        await Cart.updateOne(
            { user: userId },
            { $pull: { items: { _id: itemId } } }
        );

        res.json({ success: true });

    } catch (err) {
        console.log("Remove error:", err);
        res.status(500).json({ error: "Error removing item" });
    }
}

// PLACE ORDER
export async function placeOrder(req, res) {
    try {
        const paymentMethod = req.body.payment;
        const userId = req.session.user?._id;
        if (!userId) return res.redirect("/login");

        const cart = await Cart.findOne({ user: userId });

        if (!cart || cart.items.length === 0) {
            return res.render("error", {
                message: "Your cart is empty!",
                user: req.session.user || null
            });
        }

        const orderItems = cart.items.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            specialInstruction: item.specialInstruction
        }));

        const subtotal = cart.items.reduce((sum, item) => {
            return sum + item.price * item.quantity;
        }, 0);

        const tax = Math.round(subtotal * 0.05);

        let deliveryCharge = 30;
        if (subtotal > 500) {
            deliveryCharge = 0;
        }

        const totalAmount = subtotal + tax + deliveryCharge;

        await Order.create({
            customer: userId,
            restaurant: cart.restaurant,
            items: orderItems,
            subtotal,
            tax,
            deliveryCharge,
            totalAmount,
            paymentMethod,
            status: "placed"
        });

        cart.items = [];
        cart.restaurant = null;
        await cart.save();

        // FIX: redirect to myOrders page so user sees their order confirmation
        res.redirect("/cart/orders");

    } catch (err) {
        console.log("Place order error:", err);
        res.status(500).send("Error placing order");
    }
}

export async function getCartData(req, res) {
    try {
        const userId = req.session.user?._id;
        if (!userId) return res.json({ items: [] });

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.json({ items: [] });
        }

        return res.json({ items: cart.items });

    } catch (err) {
        console.log(err);
        res.status(500).send("Error fetching cart");
    }
}

export async function getUserOrders(req, res) {
    try {
        if (!req.session.user) {
            return res.json([]);
        }

        const userId = req.session.user._id;

        const orders = await Order.find({ customer: userId })
            .sort({ createdAt: -1 });

        res.json(orders);
    } catch (err) {
        console.log("Get orders error:", err);
        res.status(500).json([]);
    }
}

// clear all cart
export async function clearCart(req, res) {
    try {
        const userId = req.session.user?._id;

        if (!userId) return res.sendStatus(401);

        await Cart.updateOne(
            { user: userId },
            { $set: { items: [], restaurant: null } }
        );
        res.sendStatus(200);
    } catch (err) {
        console.log("Clear cart error:", err);
        res.sendStatus(500);
    }
}

// for MyOrders page
export async function getUserOrderPage(req, res) {
    try {
        const userId = req.session.user?._id;
        if (!userId) return res.redirect("/login");

        const orders = await Order.find({ customer: userId })
            .populate("restaurant", "name")
            .sort({ createdAt: -1 });

        // FIX: pass user so customerNav partial can render
        res.render("user/myOrders", { orders, user: req.session.user || null });
    } catch (err) {
        console.log(err);
        res.status(500).send("Error loading orders");
    }
}
