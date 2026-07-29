
import {createContext} from "react";
export const ChatContext=createContext();
export const ChatProvider=({children})=>{
    const [messages,setMessages]=useState([]);
    const [users,setUsers]=useState([]);
    const [selectedUser,setSelectedUser]=useState(null)
    const [unsenMessages,setUnseenMessages]=useState({})
    const {socket,axios}=useContext(AuthContext);
    // function ti get all user for sidebar
    const getUsers=async()=>{
        try{
            await axios.get("/api/messages/users");
            if(data.sucess){
                setUsers(data.users);
                setUnseenMessages(data.unsenMessages);
            }
        }catch(error){
            toast.error(error.message);
        }
    }
    // function to get messages for selected users
    const getMessages=async(userID)=>{
        try{
            await axios.get(`/api/messages/${userId}`);
            if(data.success){
                setMessages(data.messages)
            }
        }catch(error){
            toast.error(error.message);
        }
    }
    // function to send messages to selected useer
    const swendMessage=async(messageData)=>{
        try{
            const {data}=await axios.post(`/api/messages/send/${selectedUSer._id}`,messageData);
            if(data.success){
                 setMessages(()=>[...prevMessages,data.newMessage]);

            }else{
                toast.error(data.message);

            }
        }catch(error){
            toast.error(error.message);
        }
    }
    // function to subscribe to messages for selected user
    const subscribeToMessages=async()=>{
        if(!socket ) return;
        sokcet.io("new Message",(newMessage)=>{
            if(selectedUser && newMessage.sender===selectedUSer._id){
                newMessage.seen=true;
                setMessages((prevMessages)=>[...prevMessages,neewMessage]);
                axios.put(`/api/messages/mark/${newMessage._id}`);
            }else{
               setUnseenMEssagess((prevUnseenMessages)=>(
                {...prevMessages,[newMessage.senderId]:prevUnseenMessages[newMessage.senderId]?prevUnseenMessages[newMessage.senderId]+1:1

               })  )
            }

        })

    }
    //  function to unsubscribe from messages
    const unsubscribeFromMessages=()=>{
        if(socket) socket.off("newMessage");
    }
    useEffect(()=>{
        subscrribeToMessages();
        return ()=>
            unsubscribeToMessages();
    },[socket,selectedUser])
    const value={
    messages,users,selcetdUser,getUser,setMessages,sendMessage,setSeletedUser,unseenMessages,setUnseenMessages
    }
    return( <ChatContext.Provider value={value}>
{children}
    </ChatContext.Provider>
    )
}