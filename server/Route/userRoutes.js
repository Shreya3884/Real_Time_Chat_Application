import express from "express";
import { signup, login, updateProfile, checkAuth } from "../Controllers/usercontroller.js";
import { protectRoute } from "../Middleware/auth.js";
const userRouter=express.Router();
userRouter.post("/signup",signup);
userRouter.post("/login",login);
userRouter.put("/update-profile",protectRoute,updateProfile);
userRouter.get("/check",protectRoute,checkAuth);
export default userRouter;

