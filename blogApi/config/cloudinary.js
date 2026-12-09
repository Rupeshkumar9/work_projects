import { v2 as cloudinary } from "cloudinary";
import Config from "./env.js";

// Verify environment variables in production
const requiredEnv = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
const missing = requiredEnv.filter((key) => !process.env[key]);
if (missing.length > 0) {
    console.error(`[Cloudinary Config Error] Missing variables: ${missing.join(", ")}`);
}

cloudinary.config({
    cloud_name: Config.CloudinaryCloudName,
    api_key: Config.CloudinaryApiKey,
    api_secret: Config.CloudinaryApiSecret,
    secure: true, // Always use HTTPS URLs
});



export default cloudinary;