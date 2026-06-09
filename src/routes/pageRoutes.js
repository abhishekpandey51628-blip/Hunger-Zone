import express from "express";
import {
    showRegister,
    showLogin,
    showUserHome,
    showCategory,
    searchItems,
    getCategoryItems,
    getOrderPage
} from "../controllers/pageControllers.js";

const router = express.Router();

router.get("/register", showRegister);
router.get("/login", showLogin);

// FIX: /home route added — customerNav links non-customers to /home which was missing
router.get("/home", (req, res) => res.redirect("/login"));

router.get("/user/home", showUserHome);

// Category chips now use /search?search=<term> (fixed in home.ejs),
// but keeping /category/:category for backward compatibility (showCategory → categoryResults)
router.get("/category/:category", showCategory);

// /filter/:type serves getCategoryItems (home page filtered by category)
router.get("/filter/:type", getCategoryItems);

router.get("/search", searchItems);

router.get("/user/order/:id", getOrderPage);

router.get("/", (req, res) => {
    res.redirect("/login");
});

export default router;
