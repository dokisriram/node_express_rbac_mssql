const bcrypt = require("bcryptjs");
const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");
const { sequelize } = require("../db/models");
const { saveUserImage, generateOTP, mailSender } = require("../utils/helper");
const User = sequelize.models["User"];

const userController = {
  signUpUser: asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const prevUser = await User.findOne({ where: { email } });
    if (prevUser) {
      throw new Error("User is already exists with this email, try Login");
    }
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = await User.create({
      email,
      password: hashedPassword,
      role: "user",
    });
    res.status(201).json({ success: true, message: "Sign up Successfully" });
  }),

  signInUser: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const userInstance = await User.findOne({ where: { email } });
      if (!userInstance) {
        throw new Error("User Not Found");
      }
      const user = userInstance.toJSON();
      const isSamePwd = await bcrypt.compare(password, user.password);
      if (!isSamePwd) {
        throw new Error("Password Not Matching");
      }
      const refreshToken = await jwt.sign(user, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });
      res.status(200).json({
        success: true,
        message: "Signin Successfully",
        token: refreshToken,
      });
    } catch (error) {
      next(error);
    }
  },

  updateProfilePic: asyncHandler(async (req, res) => {
    const file = req?.files?.image;
    let uploadPath = "";
    const uploadedImage = await saveUserImage(file);
    uploadPath = uploadedImage.fileName;
    await User.update(
      {
        profileImg: uploadPath,
      },
      {
        where: {
          id: req.user.id,
        },
      }
    );

    res.status(200).json({
      success: true,
      message: "User Updated Successfully",
    });
  }),
  updateProfile: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    // const { fullName, phone } = req.body;
    await User.update(req.body, {
      where: {
        id: req.user.id,
      },
    });
    res.status(200).json({
      success:true,
      message:'Profile Updated'
    })
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { id: userId, email } = req.user;
    const user = await User.findOne({ where: { id: userId } });
    const otp = generateOTP();
    await mailSender(
      email,
      "OTP For Reset Password",
      `Your Reset Password OTP is ${otp}`
    );
    const now = new Date();
    const otpExpiry = new Date(now.getTime() + 10 * 60 * 1000);
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();
    res.status(200).json({
      success: true,
      message: "OTP Sent Successfully",
    });
  }),

  getUserProfile: asyncHandler(async (req, res) => {
    // const userDetails = req.user.id
    const userId = req.user.id;
    const userInstance = await User.findByPk(userId, {
      attributes: {
        exclude: ["password", "otp", "otpExpiry", "otpVerified"],
      },
    });
    if (!userInstance) {
      throw new Error("User Not Found");
    }
    const user = userInstance.toJSON();

    res.status(200).json({
      success: true,
      message: "User profile",
      user,
    });
  }),

  forgotOtp: asyncHandler(async (req, res) => {
    const { email } = req.body;
    const otp = generateOTP();

    const now = new Date();
    const otpExpiry = new Date(now.getTime() + 10 * 60 * 1000);

    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error("User Not Found");
    }
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();
    await mailSender(
      email,
      "OTP For Reset Password",
      `Your Reset Password OTP is ${otp}`
    );
    res.status(200).json({
      success: true,
      message: "Otp Sent Successfully",
    });
  }),

  verifyOtp: asyncHandler(async (req, res) => {
    let { email, otp } = req.body;
    const userInstance = await User.findOne({
      where: { email },
      attributes: {
        include: ["otp", "otpExpiry"],
      },
    });
    if (!userInstance) {
      throw new Error("User Not Found");
    }
    const user = userInstance.toJSON();
    if (user.otp != otp) {
      throw new Error("OTP Not matching");
    }

    const storedDate = new Date(user.otpExpiry);
    const now = new Date();
    if (now > storedDate) {
      throw new Error("OTP Expired");
    }

    userInstance.otp = null;
    userInstance.otpExpiry = null;
    userInstance.otpVerified = true;
    await userInstance.save();

    res.status(200).json({
      success: true,
      message: "OTP Verified Successfully",
    });
  }),

  ResetPassword: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error("User Not Found");
    }
    const userJson = user.toJSON();
    if (userJson.otpVerified != true) {
      throw new Error("OTP Not Verified");
    }
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);
    user.password = hashedPassword;
    user.otpVerified = null;
    await user.save();
    res.status(200).json({
      success: true,
      message: "Password Updated Successfully",
    });
  }),
};

module.exports = userController;
