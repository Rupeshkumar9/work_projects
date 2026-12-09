import "dotenv/config"
const Config = {
    PORT: Number(process.env.PORT) || 3000,
    NodeEnv: process.env.NODE_ENV || "development",
    MongoUri: process.env.MONGO_URI,
    IsProduction: process.env.NODE_ENV === "production",
    CookieSecure: process.env.COOKIE_SECURE === "true" && process.env.NODE_ENV === "production",
    JWTSecret: process.env.JWT_SECRET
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





