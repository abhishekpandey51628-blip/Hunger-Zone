import mongoose from "mongoose";

const restaurantSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        unique:true
    },
    cuisine:{
        type:String,
        required:true
    },
    location:{
        type:String,
        required:true
    },
    openTime:{
        type:String,
        required:true
    },
    closeTime: {
        type: String,
        required: true
    },
    isOpen:{
        type:Boolean,
        default:true
    },
    image: String,
   
},{timestamps:true});

const Restaurant = mongoose.models.Restaurant || mongoose.model("Restaurant", restaurantSchema);
export default Restaurant;