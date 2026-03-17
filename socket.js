// import { disconnect } from "mongoose"
import { Server as SocketIOServer } from "socket.io"
import Message from "./models/MessagesModel.js"
import Channel from "./models/ChannelModel.js"


const setUpSocket = (server) => {
   const io = new SocketIOServer(server, {
      cors: {
         origin: process.env.ORIGIN ,
         methods: ["GET", "POST"],
         credentials: true,
           allowEIO3: true
      }
   })
   
   const userSocketMap = new Map()

   const disconnect = (socket) => {
      console.log(`Client Disconnect:${socket.id}`)
      for (const [userId, socketId] of userSocketMap.entries()) {

         if (socketId === socket.id) {
            userSocketMap.delete(userId)
            break
         }
      }
   }

   const sendMessage = async(message)=>{
         
      // console.log(message)
      const senderSocketId = userSocketMap.get(message.sender)
      const recipientSocketId = userSocketMap.get(message.recipient)   

      const createdMessage = await Message.create(message) 

      const messageData = await Message.findById(createdMessage._id)
      .populate("sender","id email firstName lastName image color")
      .populate("recipient","id email firstName lastName image color")
      
      console.log(`messageDate:-${messageData}`)
      if(recipientSocketId){  
      console.log(message)
         io.to(recipientSocketId).emit("recieveMessage",messageData)
      }
      if(senderSocketId){
         io.to(senderSocketId).emit("recieveMessage",messageData)
      }
   }

   const sendChannelMessage = async(message)=>{
      const {channelId, sender, content, messageType, fileUrl} = message

      const createdMessage = await Message.create({
         sender,
         recipient:null,
         content,
         messageType,
         timestamp: new Date(),
         fileUrl
      })
      console.log("createdMessage:", createdMessage)

      const messageData = await Message.findById(createdMessage._id)
            .populate("sender","id email firstName lastName image color")
            .exec()
         await Channel.findByIdAndUpdate(channelId,{
            $push:{messages:createdMessage._id}
         })

         const channel = await Channel.findById(channelId).populate("members")

         const finalData = {...messageData._doc ,channelId:channel._id}

         if(channel && channel.members){
            channel.members.forEach((member)=>{
               const memberSocketId = userSocketMap.get(member._id.toString())
               if(memberSocketId){

                  io.to(memberSocketId).emit("recieve-channel-message",finalData)
               }
              
            })
             const adminSocketId = userSocketMap.get(channel.admin._id.toString())
               if(adminSocketId){

                  io.to(adminSocketId).emit("recieve-channel-message",finalData)
               }
              
         }
   }

   io.on("connection", (socket) => {

      // console.log("socket.conn:", socket.conn);
      // if (!socket.conn) {
      //    console.warn("No conn object — protocol undefined!");
      // } else {
      //    console.log("Transport:", socket.conn.transport.name);
      // }

      const userId = socket.handshake.auth.userId

      if (userId) {
         userSocketMap.set(userId, socket.id)
         console.log(`User connected:${userId} with socket Id:${socket.id}`)
      }
      else {
         console.log("User id not provided during connection.")

      } 
      // console.log(massage)
      socket.on("sendMessage", (message)=>sendMessage(message))
      socket.on("send-channel-message",(message)=>sendChannelMessage(message))

      socket.on("disconnect", () => disconnect(socket))
   })
}

export default setUpSocket