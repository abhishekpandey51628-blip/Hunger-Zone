import Order from "../models/orderModel.js";
import User from "../models/userModel.js";

// GET dashboard
export async  function  getDeliveryOrders(req,res){
     try {

            if(!req.session.user){
                return res.redirect("/login");
            }
        const deliveryBoyId = req.session.user._id;

            
        const orders = await Order.find({ deliveryPartner: deliveryBoyId });

        
        const totalDeliveries = orders.filter(o => o.status === "delivered").length;

        const totalEarnings = orders
            .filter(o => o.status === "delivered")
            .reduce((sum, o) => sum + (o.deliveryCharge || 30), 0);

        
        res.render("delivery/delivery", {
            user: req.session.user,
            orders,
            totalDeliveries,
            totalEarnings
        });

    } catch (err) {
        console.error(err);
        res.send("Error loading delivery dashboard");
    }
}



// MARK DELIVERED
export async function updateOrderStatus(req, res) {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ success: false });
        }

        if (order.status === "placed") {
            order.status = "preparing";
        } else if (order.status === "preparing") {
            order.status = "out_for_delivery";
        } else if (order.status === "out_for_delivery") {
            order.status = "delivered";

            // free delivery partner
            const deliveryBoy = await User.findById(order.deliveryPartner);
            if (deliveryBoy) {
                deliveryBoy.isAvailable = true;
                await deliveryBoy.save();
            }
        }

        await order.save();

        res.json({ success: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
}

export async function toggleDeliveryStatus(req, res) {
    const userId = req.session.user._id;

    const user = await User.findById(userId);

    user.isAvailable = !user.isAvailable;

    await user.save();

    res.json({ success: true, isAvailable: user.isAvailable });
}


