import Restaurant from "../models/restaurantModel.js";
import Menu from "../models/MenuModel.js";

export function showRegister(req,res){
    res.render("user/register");
}

export function showLogin(req,res){
    res.render("user/login");

}


export async  function showUserHome(req,res){
    try {
        const restaurants = await Restaurant.find({}).sort({ createdAt: -1 });
        
        const trendingItems= await Menu.aggregate([
            {$match:{isAvailable:true}},
            {$sample: {size:6}}
        ])
       
        res.render("user/home", {
            user: req.session.user || null,
            search: "",
            restaurants,
            trendingItems,
            categoryItems:[]
            
        });
    } catch (err) {
        console.log(err);
        res.render("user/home", {
            user: req.session.user || null,
            search: "",
            restaurants: [],
            menuItems:[],
            trendingItems:[],
            categoryItems:[]
        });
    };
}

// this route is for showing advertisement to owner 



export async function showCategory(req, res) {
    try {
        const category = req.params.category;
        // Case-insensitive regex match on category name
        const regex = new RegExp(category, "i");

        const items = await Menu.find({
            isAvailable: true,
            $or: [
                { category: regex },
                { name: regex }
            ]
        }).populate("restaurant", "name location cuisine");

        res.render("user/categoryResults", {
            user: req.session.user || null,
            category: category.charAt(0).toUpperCase() + category.slice(1),
            items
        });
    } catch (err) {
        console.log(err);
        res.redirect("/");
    }
}

export async function searchItems(req, res) {
    try {
        const query = req.query.search || "";
        const regex = new RegExp(query, "i");

        const items = await Menu.find({
            isAvailable: true,
            $or: [
                { category: regex },
                { name: regex }
            ]
        }).populate("restaurant", "name location cuisine");

        res.render("user/categoryResults", {
            user: req.session.user || null,
            category: query || "Search Results",
            items
        });
    } catch (err) {
        console.log(err);
        res.redirect("/");
    }
}

// for filter based on food

export async function getCategoryItems(req,res){
     try {
        const type = req.params.type;

        //  find menu items by category
        const items = await Menu.find({
            category: type   // pizza, burger, etc
        }).populate("restaurant");

        const restaurants = await Restaurant.find({});

        res.render("user/home", {
            user: req.session.user || null,
            restaurants,
            trendingItems: [],
            categoryItems: items,
            selectedCategory: type
        });

    } catch (err) {
        console.log(err);
        res.redirect("/");
    }
}


export async function getOrderPage(req, res) {
    try {
        const item = await Menu.findById(req.params.id);

        if (!item) return res.redirect("/");

        res.render("user/orderPage", { item });

    } catch (err) {
        console.log(err);
        res.redirect("/");
    }
}