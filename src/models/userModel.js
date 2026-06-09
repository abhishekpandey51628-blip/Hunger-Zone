import mongoose from "mongoose";

const userSchema=new mongoose.Schema({
    userId:{
        type:String,
        required:true
    },
    name:{
        type:String,
        required:true
    },email:{
    type:String,
    required:true,
    unique:true
},
password:{
    type:String,
    required:true
},
role:{
    type:String,
    enum:["customer","owner","delivery"],
    required:true
},
// phone:String,
restaurantName:String,
vehicleNumber:String,
location:{
    type:String
},
isAvailable: {
    type: Boolean,
    default: function () {
        return this.role === "delivery";
    }
}
});

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
