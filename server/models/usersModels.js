const mongoose=require("mongoose");
const {Schema}=mongoose
const userSchema=new Schema({
    fullname:{
        type:String,
        required:true
    },
    email:{
        type:String,
        unique:true,
        required:true
    },
    password:{
        type:String,
        required:true
    },
  terms:{
    type:Boolean,
    required:true
  },
  verify:{
    type:Boolean,
    default:false
  },
  otp:{
    type:String,
    default:""
  }
})
module.exports=mongoose.model("User",userSchema)