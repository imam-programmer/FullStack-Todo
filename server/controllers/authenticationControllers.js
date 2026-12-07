const User = require("../models/usersModels");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const otpGenerator = require("otp-generator");
const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 587,
  secure: false,
  auth: {
    user: "imamprogrammer09@gmail.com",
    pass: "jszdrywfvqjsiixb",
  },
});

const registrationController = async (req, res) => {
  const { fullname, email, password, confirmPassword, terms } = req.body;
  let emailTest = emailRegex.test(email);
  let existing_email = await User.findOne({ email: email });
  const errors = {};
  if (!fullname || !email || !password || !confirmPassword || !terms) {
    if (!fullname) errors.fullname = "name is required";
    if (!email) errors.email = "email is required";
    if (!password) errors.password = "password is required";
    if (!confirmPassword)
      errors.confirmPassword = "confirmPassword is required";
    if (!terms) errors.terms = "terms is required";
    return res.status(400).json({
      success: false,
      message: { errors },
    });
  }
  if (!emailTest) {
    return res.status(400).json({
      success: false,
      message: "please enter a valid email",
    });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "confirmpassword should be match with password",
    });
  }
  if (existing_email) {
    return res.status(400).json({
      success: false,
      message: "This email is exist",
    });
  }
  const hash = bcrypt.hashSync(password, 10);

  let otp = otpGenerator.generate(6, {
    upperCaseAlphabets: false,
    specialChars: false,
    lowerCaseAlphabets: false,
  });

  const dataStored = new User({
    fullname: fullname,
    email: email,
    password: hash,
    terms: terms,
    otp: otp,
  });
  await dataStored.save();

  res.status(200).json({
    success: true,
    message: "Ragistration successfully done",
  });

  const token = jwt.sign(
    { fullname: dataStored.fullname, email: dataStored.email },
    "imam1233211",
    { expiresIn: "1d" },
  );

  // this is for sending email to user after registration
  try {
    const info = await transporter.sendMail({
      from: "Md.Imam",
      to: email,
      subject: "verify your email",
      html: `<p>Please verify your email by clicking the link below:</p><a href='http://localhost:3000/email-verify/${token}'>Verify Email</a>`,
    });
  } catch (err) {
    console.error("Error while sending mail:", err);
  }
};

const loginController = async (req, res) => {
  const { email, password } = req.body;
  let existing_Info = await User.findOne({ email: email });

  const isMatch = bcrypt.compareSync(password, existing_Info.password);
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "all fields are required",
    });
  }
  if (existing_Info) {
    if (isMatch) {
      return res.status(200).json({
        success: true,
        message: "login successfully done",
        data: {
          fullname: existing_Info.fullname,
          email: existing_Info.email,
          verify: existing_Info.verify,
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "invalid information",
      });
    }
  } else {
    return res.status(400).json({
      success: false,
      message: "invalid information",
    });
  }
};

const emailVerificationController = async (req, res) => {
  const { otp } = req.body;
  const { token } = req.params;
  if (!token) {
    return res.status(400).json({
      success: false,
      message: "invalid token",
    });
  }
  const decoded = jwt.verify(token, "imam1233211");
  const data = await User.findOne({ email: decoded.email });

  if (data) {
    if (data.otp == otp) {
      await User.findOneAndUpdate(
        { email: data.email },
        { otp: "", verify: true },
      );
      return res.status(200).json({
        success: true,
        message: "email verification successfully done",
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "invalid otp",
      });
    }
  }
};
const forgotPasswordController = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({
      success: false,
      message: "email is required",
    });
  }

  let existing_Info = await User.findOne({ email: email });
  if (!existing_Info) {
    return res.status(400).json({
      success: false,
      message: "email not found",
    });
  }
  const token = jwt.sign({ email: email }, "123456789", { expiresIn: "1d" });
  try {
    const info = await transporter.sendMail({
      from: "Md.Imam Hassan",
      to: email,
      subject: "Reset Password",

      html: `<a href='http://localhost:3000/reset-password/${token}'>Click here to reset your password</a>`, // HTML body
    });
    return res.status(202).json({
      success: true,
      message: "Reset password email sent successfully",
    });
  } catch (err) {
    console.error("Error while sending mail:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to send reset password email",
    });
  }
};
const resetPasswordController=async (req,res)=>{
  const { token } = req.params;
  const { password, confirmPassword } = req.body;
  if (!password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "password and confirmPassword are required",
    });
  }
  if(password !== confirmPassword){
    return res.status(400).json({
      success: false,
      message: "password and confirmPassword should match",
    });
  }


  const decoded=jwt.verify(token,"123456789")
  const hash=bcrypt.hashSync(password,10)
  

  
};
module.exports = {
  registrationController,
  loginController,
  emailVerificationController,
  forgotPasswordController,
  resetPasswordController,
};
