import express from "express";

import { showRestaurantMenu,    
 } from "../controllers/user/userControllers.js";

import { isAuthenticated, authorize } from "../middlewares/auth.js";

const custRoutes=express.Router();

custRoutes.use(isAuthenticated,authorize("customer"));

custRoutes.get("/restaurant/:id", showRestaurantMenu);


export default custRoutes;