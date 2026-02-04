import { createContext,useContext,useEffect,useState } from "react";

import { AuthContext } from "./AuthContext.jsx";
import toast from "react-hot-toast";
export const ChatContext= createContext();

export const ChatProvider=({children})=>{

    const [messages,setMessages]=useState([]);
    const [users,setUsers]=useState([]); // list of users on the leftside bar
    const [selectedUser,setSelectedUser]=useState(null); // currently selected user to chat with
    const [unseenMessages,setUnseenMessages]=useState({}); // to keep track of unseen messages from different users

    const {socket,axios}=useContext(AuthContext);
    
    //function to get all users for side bar
const getUsers = async () => {
  try {
    const { data } = await axios.get("/api/messages/users"); // 👈 FIX HERE

    if (data.success) {
      setUsers(data.users || []);
      setUnseenMessages(data.unseenMessages || {});
    } else {
      toast.error(data.message || "Failed to load users");
    }
  } catch (error) {
    toast.error(error.message);
  }
};

//function to get messages for selected user
    const getMessages=async(userId)=>{
        try{
            const {data}=await axios.get(`/api/messages/${userId}`);
            if(data.success){
                setMessages(data.messages);
            }
        }catch(error){
            toast.error(error.message);
        }
    }
    // function to send message to selected user
    const sendMessage=async(messageData)=>{
        try {
            const {data}=await axios.post(`/api/messages/send/${selectedUser._id}`,messageData);
            if(data.success){
                setMessages((prevMessages)=>[...prevMessages, data.newMessage]);
            }else{
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

//function to subscribe to messages for selected user

    const subscribeToMessages=(userId)=>{
        if(!socket) return;
        socket.on("newMessage",(newMessage)=>{
            if(selectedUser && newMessage.senderId=== selectedUser._id){
                newMessage.seen=true;
                setMessages((prevMessages)=>[...prevMessages,newMessage]);
                axios.put(`/api/messages/mark/${newMessage._id}`);
            }else{
                setUnseenMessages((prevUnseenMessages)=>({
                    ...prevUnseenMessages,[newMessage.senderId]: 
                     prevUnseenMessages[newMessage.senderId]?
                     prevUnseenMessages[newMessage.senderId] + 1 : 1
                }))
            }
        })
    }

// function to unsubscribe from messages
const unsubscribeFromMessages =()=>{
    if(socket) socket.off("newMessage");
}


useEffect(()=>{
    subscribeToMessages();
    return ()=>unsubscribeFromMessages();

},[socket,selectedUser])

    const value={
        messages,users,selectedUser,getUsers,getMessages,sendMessage,setSelectedUser
        ,unseenMessages,setUnseenMessages
    }
    return (
    <ChatContext.Provider value={value}>
        {children}
    </ChatContext.Provider>
    )
}