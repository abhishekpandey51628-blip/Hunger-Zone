import mongoose from "mongoose";
const menuSchema = new mongoose.Schema({
    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Restaurant"
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    foodType: {
        type: String,
        enum: ["veg", "non-veg"],
        required: true
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    category: {
        type:String,
        lowercase:true,
        trim:true
    },
    image: {
        type: String,
        default: ""
    }
}, { timestamps: true });

const Menu=mongoose.models.Menu || mongoose.model("Menu",menuSchema);

export default Menu;
