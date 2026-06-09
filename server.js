import app from "./src/app.js";
import dotenv from "dotenv";
dotenv.config();

const port = process.env.PORT || 3000;

// FIX: added missing semicolon after app.listen()
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
