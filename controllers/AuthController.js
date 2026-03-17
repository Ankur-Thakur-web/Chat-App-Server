import { compare } from "bcrypt"
import User from "../models/UserModel.js"
import jwt from "jsonwebtoken"
import {renameSync,unlinkSync} from "fs"

const maxAge = 3*24*60*60*1000

const createToken =(email,userId)=>{
    return jwt.sign({email,userId},process.env.JWT_KEY,{
        expiresIn:maxAge
    })
}

// SignUp function
export const signup = async (request,response,next)=>{
      try{
        const {email,password} =request.body

        if(!email || !password)
        {
            return response.status(400).send("Email and Password is required.")
        }
       console.log(email,password)
        const user =await User.create({email,password})
        console.log(user)

        response.cookie("jwt",createToken(email,user.id),{
            maxAge,
            secure:true,
            sameSite:"Lax" //None if using https and change it None when deploy
        })

        return response.status(201).json({user:{
            id:user.id,
            email:user.email,
            profileSetup:user.profileSetup
        }})


      }catch(error){
        console.log({error})
        return response.status(500).send("Internal Server Error")

      }
}

export const login =async (request,response,next)=>{
      try{
        const {email,password} =request.body
        if(!email || !password)
        {
            return response.status(400).send("Email and Password is required.")
        }
       console.log(email,password)
        const user =await User.findOne({email})
        if(!user){
            return response.status(404).send("user is not Found")
        }

        const auth =await compare(password,user.password)

        if(!auth){
            return response.status(404).send("Password is Incorrect")

        }


        response.cookie("jwt",createToken(email,user.id),{
            maxAge,
            secure:true,   
            sameSite:"None"
        })

        return response.status(200).json({user:{
            id:user.id,
            email:user.email,
            profileSetup:user.profileSetup,
            firstName:user.firstName,
            lastName:user.lastName,
            image:user.image,
            color:user.color,
        }})


      }catch(error){
        console.log({error})
        return response.status(500).send("Internal Server Error")

      }
   }


export  const getUserInfo =async (request,response,next)=>{
      try{

        console.log("controller is called")
        console.log(request.userId)

        const userData = await User.findById(request.userId)

        if(!userData){
          return response.status(404).send("User with the given id not found!")
        }

        return response.status(200).json(
         {
            id:userData.id,
            email:userData.email,
            profileSetup:userData.profileSetup,
            firstName:userData.firstName,
            lastName:userData.lastName,
            image:userData.image,
            color:userData.color,
        })


      }catch(error){
        console.log({error})
        return response.status(500).send("Internal Server Error")

      }
   }
export  const updateProfile =async (request,response,next)=>{
      try{
        console.log("inside updateProfile controller")
        const {userId} = request
        const {firstName,lastName,color} = request.body
        console.log(firstName,lastName)

        if(!firstName || !lastName){
          return response
          .status(400)
          .send("FirstName ,LastName and Color is required.")
        }

        const userData = await User.findByIdAndUpdate(
          userId,
          {
            firstName,
            lastName,
            color,
            profileSetup:true
          },
          {new:true,runValidators:true}
        )

          return response.status(200).json(
         {
            id:userData.id,
            email:userData.email,
            profileSetup:userData.profileSetup,
            firstName:userData.firstName,
            lastName:userData.lastName,
            image:userData.image,
            color:userData.color,
        })

        

      }catch(error){
        console.log({error})
        return response.status(500).send("Internal Server Error")

      }
   }
export  const addProfileImage =async (request,response,next)=>{
      try{
        if(!request.file){
          return response.status(400).send("File is required.")
        }

        const date =Date.now()
        let fileName = `uploads/profiles/${date}-${request.file.originalname}`;
        renameSync(request.file.path, fileName)

        const updatedUser =await 
        User.findByIdAndUpdate(
          request.userId,
          {image:  `profiles/${date}-${request.file.originalname}` }, //also can write fileName
          {new:true,runValidators:true},)

          return response.status(200).json(
         {
          image:updatedUser.image
        })

        

      }catch(error){
        console.log({error})
        return response.status(500).send("Internal Server Error")

      }
   }


export  const removeProfileImage =async (request,response,next)=>{
      try{
        const { userId } = request
        const user = await User.findById(userId)

        if(!user){
          return response.status(404).send("User not found.")
        }
        if(user.image){
          unlinkSync(`uploads/${user.image}`)

        }

        user.image =null
        await user.save()


          return response.status(200).send("Profile image removed successfully.")
        

      }catch(error){
        console.log({error})
        return response.status(500).send("Internal Server Error")

      }
   }


   export  const logOut = async (request,response,next)=>{
      try{

        response.cookie("jwt","",{maxAge:1,secure:true, sameSite:"None"})

        return response.status(200).send("Logout successfull.")

      }catch(error){
        console.log({error})
        return response.status(500).send("Internal Server Error")

      }
   }
