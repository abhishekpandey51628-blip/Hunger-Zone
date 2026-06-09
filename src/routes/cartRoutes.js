import express from "express";
import {
    getCart,
    increaseQty,
    decreaseQty,
    removeItem,
    placeOrder,
    addToCart,
    getCartData,
    getUserOrders,
    clearCart,
    getUserOrderPage
} from "../controllers/user/cartControllers.js";

import {
    createRazorpayOrder,
    verifyAndPlaceOrder,
    paymentFailed
} from "../controllers/user/paymentController.js";

const router = express.Router();

router.get("/", getCart);

router.post("/add", addToCart);
router.get("/data", getCartData);

router.post("/increase/:itemId", increaseQty);
router.post("/decrease/:itemId", decreaseQty);
router.post("/remove/:itemId", removeItem);

router.post("/order/place", placeOrder);

router.post("/payment/create-order",createRazorpayOrder);
router.post("/payment/verify", verifyAndPlaceOrder);
router.post("/payment/failed",paymentFailed);


router.get("/orders/status", getUserOrders);

// for clearing whole cart
router.post("/clear",clearCart);

// for myorderpage
router.get("/orders",getUserOrderPage);
export default router;