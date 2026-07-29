import Message from "../moddels/Message.js";
import User from "../moddels/user.js";
import cloudinary from "../lib/cloudianry.js";
import {io,userSocketMap } from "../server.js";  
//  get all the users except the logged in user
export const getUserForSidebar=async(req,res)=>{
    try{
        const userId=req.user._id;
        const filteredUser=await User.find({_id:{$ne:userId}}).select("-password");
        // Count number of the messages not seen
        const unseenMessages={}
        const promises=filteredUser.map(async(u)=>{
            const messages =await Message.find({senderId:u._id,receiverId:userId,seen:false})
            if(messages.length>0){
                unseenMessages[u._id]=messages.length;
            }
        })
        await Promise.all(promises);
        res.json({success:true,users:filteredUser,unseenMessages})

    }catch(error){
        console.log(error.message);
        res.json({success:false,message:error.message})
    }
}

//  get all the messages for selected user
export const getMessages=async(req,res)=>{
    try{
        const {id:selectedUserId}=req.params;
        const myId=req.user._id;
        const messages=await Message.find({
            $or:[
                {senderId:myId,receiverId:selectedUserId},
                {senderId:selectedUserId,receiverId:myId},
            ]
        })
        await Message.updateMany({senderId:selectedUserId,receiverId:myId},
            {seen:true});
            res.json({success:true,messages})
}catch(error){
    console.log(error.message);
    res.json({success:false,message:error.message})
}
}
//  api to mark message as seen using the message id
export const markMessageAsSeen=async(req,res)=>{
    try{
        const{id}=req.params;
        await Message.findByIdAndUpdate(id,{seen:true})
        res.json({success:true})

    }catch(error){
        console.log(error.message);
        res.json({success:false,message:error.message})

    }
}

//  send message to selcted user
export const sendMessage=async(req,res)=>{
    try{
        const{text,image}=req.body;
        const receiverId=req.params.id;
        const senderId=req.user._id;
        let imageUrl;
        if(image){
            const uploadResponse=await cloudinary.uploader.upload(image);
            imageUrl=uploadResponse.secure_url;

        }
        const newMessage=await Message.create({
            senderId,
            receiverId,
            text,
            image:imageUrl
        })
        //  emit the new messge to the receivers socket
        const receiverSocketId=userSocketMap[receiverId];
        if(receiverSocketId){
            io.to(receiverSocketId).emit("newMessage",newMessage)
        }
        res.json({success:true,newMessage});

    }catch(error){
        console.log(error.message);
        res.json({success:false,message:error.message})
    }
}