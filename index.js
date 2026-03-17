import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import cookie_parser from "cookie-parser"
import mongoose from "mongoose"
import authRoutes from "./routes/AuthRoutes.js"
import contactsRoutes from "./routes/ContactRoutes.js"
import setUpSocket from "./socket.js"
import messagesRoutes from "./routes/MessagesRoutes.js"
import channelRoutes from "./routes/ChannelRoutes.js"
 
dotenv.config()

const app =express()
const port =process.env.PORT ||3001
const databaseURL =process.env.DATABASE_URL

app.use(
    cors({
    origin:[process.env.ORIGIN],
    methods:["GET","POST","PUT","PATCH","DELETE"],
    credentials:true // needed for cookies
}))


app.use("/uploads/profiles",express.static("uploads/profiles"))
app.use("/uploads/files",express.static("uploads/files"))

app.use(cookie_parser())
app.use(express.json())
 
app.use("/api/auth",authRoutes)
app.use("/api/contact",contactsRoutes)
app.use("/api/messages",messagesRoutes)
app.use("/api/channel",channelRoutes)

const server =app.listen(port,()=>{
    console.log(`Server is running at http://localhost:${port}`)  
})

setUpSocket(server)

mongoose.connect(databaseURL)
.then(()=>console.log("database connection Successfull"))
.catch(err=>console.log(err.message)) 