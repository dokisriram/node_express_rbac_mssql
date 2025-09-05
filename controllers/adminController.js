const asyncHandler = require("express-async-handler");
const { sequelize } = require("../db/models");
const { Op, where } = require("sequelize");
const User = sequelize.models["User"];

const adminController = {
  createUser: asyncHandler(async (req, res) => {
    const { email } = req.body;
    const prevUser = await User.findOne({ where: { email } });
    if (prevUser) {
      throw new Error("User is already exists with this email");
    }
    const newUser = await User.create({
      email,
      otpVerified: true,
      role: "user",
    });

    // after that user will redirect to reset password screen

    res
      .status(201)
      .json({ success: true, message: "User Created Successfully" });
  }),

  getUsers: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const allUsers = await User.findAll({
      where: {
        id: {
          [Op.ne]: userId,
        },
      },
      attributes: {
        exclude: ["password", "otp", "otpExpiry", "otpVerified"],
      },
    });
    res.status(200).json({
      success: true,
      users: allUsers,
    });
  }),

  getUser: asyncHandler(async (req, res) => {
    const userId = req.params.id;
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
      user,
    });
  }),

  updateUser: asyncHandler(async (req, res) => {
    const userId = req.params.id;
    await User.update(req.body, {
      where: {
        id: userId,
      },
    });

    res.status(200).json({
      success: true,
      message: "User Updated Successfully",
    });
  }),

  deleteUser: asyncHandler(async (req, res) => {
    const userId = req.params.id;
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error("User Not Found");
    }
    const deletedUser = await User.destroy({
      where: {
        id: userId,
      },
    });
    res.status(200).json({
      success: true,
      message: "User Deteted Successfully",
    });
  }),

  bulkUpload: asyncHandler(async (req, res) => {
    const file = req.files.file;
    const jsonString = file.data.toString("utf8");
    const users = JSON.parse(jsonString);
    if (!Array.isArray(users)) {
      throw new Error("JSON Must be Array of Users");
    }

    await User.bulkCreate(users);

    res.status(201).json({
        success:true,
        message: 'Users created Successfully',
        count: users.length
    })
  }),
};

module.exports = adminController;
