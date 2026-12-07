const express=require("express")
require('dotenv').config()
const app=express()
var cors = require('cors')
const mongodbconnection=require("./config/databaseConfiguration")
const {registrationController,loginController, emailVerificationController, forgotPasswordController, resetPasswordController}=require("./controllers/authenticationControllers")
app.use(express.json())
app.use(cors())
mongodbconnection()

let port=process.env.PORT || 5000

app.post("/registration",registrationController)
app.post("/login",loginController)
app.post("/verify-email/:token",emailVerificationController)
app.post("/forgot-password",forgotPasswordController)
app.post("/reset-password/:token",resetPasswordController)
  
app.listen(port,()=>{
    console.log("server is running")
})

