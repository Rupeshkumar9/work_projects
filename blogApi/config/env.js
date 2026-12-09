import "dotenv/config"
const Config = {
    PORT: Number(process.env.PORT) || 3000,
    NODE_ENV: process.env.NODE_ENV || "development",
    IsProduction: process.env.NODE_ENV === "production",
    MongoUri: process.env.MONGO_URI,
    CookieSecure: process.env.COOKIE_SECURE === "true" && process.env.NODE_ENV === "production",
    CookieSecret: process.env.COOKIE_SECRET,
    EmailUser: process.env.EMAIL_USER,
    EmailPass: process.env.EMAIL_PASS,
    CloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
    CloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
    CloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET
}


// Validation at statup
const missingKeys = [];
// [key, value] destructuring from Object.entries()
for (const [key, value] of Object.entries(Config)) {
    // Check if the value is undefined, null, or an empty string
    if (value === undefined || value === null || value === "") {
        missingKeys.push(key);
    }
}
if (missingKeys.length > 0) {
    console.error("❌ CRITICAL: Missing required environment variables in .env:");
    missingKeys.forEach((key) => console.error(` - ${key}`));
    process.exit(1); // Stop server immediately!
}
export default Config;




