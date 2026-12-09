import mongoose from "mongoose";
import Config from "./env.js";

export default async function connectDB() {

    await mongoose.connect(Config.MongoUri)
    console.log("MoongoDB Connected Sucessfully")
}


