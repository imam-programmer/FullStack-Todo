const User=require("../models/usersModels")
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const registrationController=async (req,res)=>{
    const {fullname,email,password,confirmPassword,terms}=req.body
    let emailTest=emailRegex.test(email)
    let existing_email= await User.findOne({email:email})
    const errors={}
    if(!fullname || !email || !password || !confirmPassword || !terms){
        if(!fullname)errors.fullname="name is required"
        if(!email)errors.email="email is required"
        if(!password)errors.password="password is required"
        if(!confirmPassword)errors.confirmPassword="confirmPassword is required"
        if(!terms)errors.terms="terms is required"
      return res.status(400).json({
        success:false,
        message:{errors}
      })
    }
    if(!emailTest){
        return res.status(400).json({
            success:false,
            message:"please enter a valid email"
        })
    }
    if(password !== confirmPassword){
        return res.status(400).json({
            success:false,
            message:"confirmpassword should be match with password"
        })
    }
    if(existing_email){
          return res.status(400).json({
            success:false,
            message:"This email is exist"
        })
    }

    res.status(200).json({
        success:true,
        message:"Ragistration successfully done"
    })

    const dataStored= new User({
        fullname:fullname,
        email:email,
        password:password,
        terms:terms
    }).save()
    

}

const loginController=async (req,res)=>{
    const {email,password}=req.body
   let existing_Info= await User.findOne({email:email})
   if(!email || !password){
    return res.status(400).json({
        success:false,
        message:"email and password is required"
    })

}
if(!existing_Info){
    return res.status(400).json({
        success:false,
        message:"This email is not exist"
    })
}

   if(existing_Info.password !== password){
    return res.status(400).json({
        success:false,
        message:"password is not match"
    })
   }
}
module.exports={registrationController,loginController}