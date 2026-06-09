import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();
export  async function connectDB(){
    try{
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MOngoDB Connected");
    }catch(err){
        console.log(err);
    }
}
