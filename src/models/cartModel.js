import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Restaurant"
    },
    items: [
        {
            menuItem: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Menu"
            },
            name: String,
            price: Number,
            quantity: {
                type: Number,
                default: 1
            },
            specialInstruction: {
                type: String,
                default: ""
            }
        }
    ]
}, { timestamps: true });

// FIX: added mongoose.models guard to prevent OverwriteModelError on hot reload
const Cart = mongoose.models.Cart || mongoose.model("Cart", cartSchema);
export default Cart;
