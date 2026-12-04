import jwt from "jsonwebtoken";
import User from "../moddels/user.js";

export const authenticateSocket = async (socket, next) => {
    try {
        const token = socket.handshake.auth?.token;
        if (!token) {
            return next(new Error("Unauthorized"));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userData = await User.findById(decoded.userId).select("-password");
        if (!userData) {
            return next(new Error("Unauthorized"));
        }

        socket.data.userId = userData._id.toString();
        return next();
    } catch {
        return next(new Error("Unauthorized"));
    }
};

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