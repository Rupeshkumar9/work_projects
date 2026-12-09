import mongoose from "mongoose";
import Config  from "./env.js";

const connectDB = async () => {
        const uri = Config.MongoUri
        const connection = await mongoose.connect(uri);
        console.log(`MongoDB Connected: ${connection.connection.host}`);

};

export default connectDB;

