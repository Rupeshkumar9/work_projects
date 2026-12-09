import bcrypt from "bcrypt"
import AppError from "../utils/AppError.js";
import User from "../models/users.js";
import {generateToken } from "../utils/generateTokens.js";

export async function register(req, res) {
  const {name, username, email, password} = req.body;
  if(!name || !username || !email || !password) {
      throw new AppError("All fields are required");
  }
  const user = await User.findOne({ username, email })
  if (user) {
   throw new AppError("user already exists", 401);
  }
  const hashPassword = await bcrypt.hash(password, 12);
  await User.create({name, username, email, hashPassword})
    res.status(201).json({messsage: "user registered successfully"})

}

export async function login(req, res) {
    const {email, password} = req.body;
    if(!email || !password) {
        throw new AppError("email or password is required");
    }
    const user = await User.findOne({ email }).select("+hashPassword");
    if (!user) {
        throw new AppError("User not found - Invalid Email", 402);
    }
  
    const isValidPassword = await bcrypt.compare(password, user.hashPassword);
    if(!isValidPassword) {
        throw new AppError("Invalid Password!", 402);
    }

    const payload = { id: user._id, email: user.email }
    const token = generateToken(payload);

    res.status(200).json({message: "User LoggedIn Sucessfully", token,  userId: user._id, name: user.name,
         username: user.username , email: user.email})

}


export function getMe(req, res) {
    const user = req.user;
    res.status(200).json({messsage: "User logged in" , user })
}

export default { register, login, getMe }

