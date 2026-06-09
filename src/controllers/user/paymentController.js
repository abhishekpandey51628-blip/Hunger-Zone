import Razorpay from "razorpay";
import crypto from "crypto";
import Cart from "../../models/cartModel.js";
import Order from "../../models/orderModel.js";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// razorpay order called when pay online
export async function createRazorpayOrder(req, res) {
    try {
        const userId = req.session.user?._id;
        if (!userId) {
            return res.redirect("/login");
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ error: "Cart is empty" });
        }

        const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        // FIX 1: was "taxt" (typo) — renamed to "tax"
        const tax = Math.round(subtotal * 0.05);
        const deliveryCharge = subtotal > 500 ? 0 : 30;
        const totalAmount = subtotal + tax + deliveryCharge;

        const razorpayOrder = await razorpay.orders.create({
            amount: totalAmount * 100,
            currency: "INR",
            receipt: `receipt_${userId}_${Date.now()}`,
            notes: {
                userId: userId.toString(),
                restaurantId: cart.restaurant?.toString() || ""
            }
        });

        res.json({
            success: true,
            razorpayOrderId: razorpayOrder.id,
            // FIX 2: was "razorpayOrder.currency" — should be "razorpayOrder.amount"
            amount: razorpayOrder.amount,
            key: process.env.RAZORPAY_KEY_ID,
            subtotal,
            tax,
            deliveryCharge,
            totalAmount,
            userName: req.session.user?.name || "",
            userEmail: req.session.user?.email || ""
        });

    } catch (err) {
        console.error("Razorpay order creation error:", err);
        res.status(500).json({ error: "Payment initiation failed. Please try again." });
    }
}

// verify & save order
export async function verifyAndPlaceOrder(req, res) {
    try {
        const userId = req.session.user?._id;
        if (!userId) return res.redirect("/login");

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            subtotal,
            tax,
            deliveryCharge,
            totalAmount
        } = req.body;

        // signature verification
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ error: "Payment verification failed. Signature mismatch." });
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ error: "Cart not found or already cleared" });
        }

        const orderItems = cart.items.map(item => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            specialInstruction: item.specialInstruction || ""
        }));

        // FIX 3: "totalAmount" was missing from Order.create — added it back
        await Order.create({
            customer: userId,
            restaurant: cart.restaurant,
            items: orderItems,
            subtotal: Number(subtotal),
            tax: Number(tax),
            deliveryCharge: Number(deliveryCharge),
            totalAmount: Number(totalAmount),
            paymentMethod: "online",
            paymentId: razorpay_payment_id,
            razorpayOrderId: razorpay_order_id,
            status: "placed"
        });

        cart.items = [];
        cart.restaurant = null;
        await cart.save();

        res.json({ success: true, message: "Order placed successfully!" });
    } catch (err) {
        console.error("Payment verification error:", err);
        res.status(500).json({ error: "Something went wrong while placing your order." });
    }
}

export async function paymentFailed(req, res) {
    try {
        const { razorpay_order_id, error } = req.body;
        console.log("Payment failed for order:", razorpay_order_id, "| Reason:", error);
        // FIX 4: typo "YOur" → "Your"
        res.json({ success: false, message: "Payment failed. Your cart is safe, please try again." });
    } catch (err) {
        console.error("paymentFailed handler error:", err);
        res.status(500).json({ error: "Internal error" });
    }
}
