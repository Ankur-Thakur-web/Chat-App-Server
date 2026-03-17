import { Router } from "express";
import { verifyToken } from "../middlewares/AuthMiddleware.js";
import { addProfileImage, 
    getUserInfo,
     login,
      logOut,
      removeProfileImage,
      signup 
      ,updateProfile
    } from "../controllers/AuthController.js";

import multer from "multer"

const authRoutes =Router()

const upload = multer({dest:"uploads/profiles/"})

authRoutes.post("/signup",signup)
authRoutes.post("/login",login)
authRoutes.get("/user-info",verifyToken, getUserInfo)
authRoutes.post("/update_profile", verifyToken, updateProfile)
 
authRoutes.post("/add-profile-image",
     verifyToken,
     upload.single("profile-image"), 
     addProfileImage)

authRoutes.delete("/remove-profile-image" ,verifyToken, removeProfileImage)
authRoutes.post("/logout",logOut)

export default authRoutes