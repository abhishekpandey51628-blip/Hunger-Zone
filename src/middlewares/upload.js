import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // FIX: path resolves to public/uploads/ from project root
        cb(null, "public/uploads/");
    },
    filename: function (req, file, cb) {
        // FIX: unique filename to avoid collisions
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// FIX: filter only image files, but allow empty/no file upload
const fileFilter = (req, file, cb) => {
    // If no file or empty file, skip validation (image is optional)
    if (!file || file.size === 0) {
        return cb(null, false);
    }
    const allowed = /jpeg|jpg|png|gif|webp|svg|bmp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = /(image\/(jpeg|jpg|png|gif|webp|svg\+xml|bmp))/i.test(file.mimetype);
    if (ext && mime) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed (jpeg, jpg, png, gif, webp, svg, bmp)."));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

export default upload;
export { upload };
