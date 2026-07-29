import mongoose from "mongoose";
const messageSchema= new mongoose.Schema({
   senderID:{type:mongoose.Schema.Types.ObjectId,ref:"user", required:true},
   recieverId:{type:mongoose.Schema.Types.ObjectId,ref:"user",required:true},
   text:{type:String},
   image:{type:String},
   seen:{type:Boolean,default:false}
},
{timeStamps:true});
const Message=mongoose.model("Message",messageSchema);
export default Message;