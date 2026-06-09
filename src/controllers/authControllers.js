import User from "../models/userModel.js";
import bcrypt from "bcrypt";

export async function registerUser(req,res){
    try{
        const{name,email,password,location,role,restaurantName, vehicleNumber}=req.body;

        const regex=/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
        if(!regex.test(password)){
            return res.render("user/register",{
                error:"Wrong password"
            });
        }
        const existingUser=await User.findOne({email});
        if(existingUser){
            return res.render("user/register",{
                error:"User already exists"
            });
            
        }
        const hashedPassword=await bcrypt.hash(password,10);
        const userId=new Date().getTime().toString();
        const user=new User({
            userId,
            name,
            email,
            password:hashedPassword,
            location,
            role,
            restaurantName:role==="owner"? restaurantName:null,
            vehicleNumber:role==="delivery"? vehicleNumber:null
        });

        await user.save();

        res.redirect("/login");
    }catch(err){
        console.log(err);
        res.render("user/register",{
            error:"Something went wrong"
        });
    }
}

export async function loginUser(req, res) {
    try {
        const { email, password } = req.body;

         if (!email || !password) {
            return res.render("user/login");
        }

        const user = await User.findOne({ email });
        if (!user) {
           return res.render("user/login",{
                error:"User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render("user/login",{
                error:"Invalid password"
            });
        }
        req.session.user=user;

        if(user.role==="customer"){
            return res.redirect("/user/home");
        }else if(user.role==="owner"){
            return res.redirect("/owner/dashboard");
        }else if(user.role==="delivery"){
            return res.redirect("/delivery/dashboard");
        }


    } catch (err) {
        console.log(err);
        res.render("user/login",{
            error:"Something went wrong"
        });

    }
}

export function logoutUser(req, res) {
    req.session.destroy((err) => {
        if (err) {
            console.log("Logout error:", err);
            return res.redirect("/"); // fallback
        }

        // clear cookie (important)
        res.clearCookie("connect.sid");

        res.redirect("/login"); // go to login page
    });
}