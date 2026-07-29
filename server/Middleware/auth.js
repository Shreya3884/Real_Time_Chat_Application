import jwt from "jsonwebtoken";
import User from "../moddels/user.js";

//  Middleware to protect route
export const protectRoute=async(req,res,next)=>{
    try{
        const token=req.headers.token;
        if(!token) return res.json({success:false,message:"No token provided"});
        
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        const userData=await User.findById(decoded.userId).select("-password");
        if(!userData) return res.json({success:false,message:"User not found"});
        req.user=userData;
        next();
    }catch(error){
        console.log(error.message);
        res.json({success:false,message:error.message});
    }
}