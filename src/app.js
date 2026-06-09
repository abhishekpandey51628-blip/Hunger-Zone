import {connectDB} from "./config/database.js";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import session from "express-session";
import expressLayouts from "express-ejs-layouts";
import dotenv from "dotenv";

import pageRoutes from "./routes/pageRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import ownerRoutes from "./routes/ownerRoutes.js";
import custRoutes from "./routes/custRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

connectDB();

app.use(session({
    secret: process.env.KEY,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

app.use(expressLayouts);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// FIX: serve both public/ AND public/uploads/ for uploaded images
app.use(express.static(path.join(__dirname, "../public")));
app.use("/uploads", express.static(path.join(__dirname, "../public/uploads")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));
app.set("layout", false);

app.use("/", pageRoutes);
app.use("/auth", authRoutes);
app.use("/owner", ownerRoutes);
app.use("/user", custRoutes);
app.use("/cart", cartRoutes);
app.use("/delivery", deliveryRoutes);

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render("error", {
        message: err.message || "Something went wrong",
        user: req.session.user || null
    });
});

app.get("/test-error", (req, res) => {
    res.render("error", {
        message: "This is a test error page",
        user: req.session.user || null
    });
});

export default app;
