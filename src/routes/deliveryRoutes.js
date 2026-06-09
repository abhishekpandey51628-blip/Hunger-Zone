import express from "express";
import { getDeliveryOrders,
     toggleDeliveryStatus, 
     updateOrderStatus} from "../controllers/deliveryController.js";
import { authorize, isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.use(isAuthenticated,authorize("delivery"));

router.get("/dashboard", getDeliveryOrders);

router.post("/toggle-status", toggleDeliveryStatus);
router.post("/update-status/:id",updateOrderStatus);

export default router;