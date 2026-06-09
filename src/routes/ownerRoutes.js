import express from "express"; 
import { showDashboard,
         showAddRestaurant,
         addRestaurant,
        showAddMenu,
        addMenu,
        showMenu,
        showOrders,   
        showProfile,  
        updateMenuItem,
        deleteMenuItem,
        updateProfile,
        editProfile,
        updateOrderStatus

 } from "../controllers/ownerController.js";

import { upload } from "../middlewares/upload.js";

import { isAuthenticated, authorize } from "../middlewares/auth.js";

const ownerRoutes=express.Router();

ownerRoutes.use(isAuthenticated,authorize("owner"));

ownerRoutes.get("/dashboard",showDashboard);

ownerRoutes.get("/restaurant/add",showAddRestaurant);
ownerRoutes.post("/restaurant/add",addRestaurant);

ownerRoutes.get("/menu/add",showAddMenu);
ownerRoutes.post("/menu/add", (req, res, next) => {
    upload.single("image")(req, res, (err) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        next();
    });
}, addMenu);


ownerRoutes.get("/menu/manage",showMenu);



ownerRoutes.post("/menu/edit/:id",updateMenuItem);

ownerRoutes.post("/menu/delete/:id",deleteMenuItem);


ownerRoutes.get("/orders",showOrders);


ownerRoutes.get("/profile",showProfile);

// ownerRoutes.get("/restaurant/:id", showRestaurantMenu);
ownerRoutes.get("/edit-profile", editProfile);
ownerRoutes.post("/edit-profile", (req, res, next) => {
    upload.single("image")(req, res, (err) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        next();
    });
}, updateProfile);


ownerRoutes.post("/order/:id/status", updateOrderStatus);

// for authentication 



export default ownerRoutes;