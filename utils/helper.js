const { body, validationResult } = require("express-validator");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs/promises");
const nodemailer = require("nodemailer");

const errorHandler = (err, req, res, next) => {
  console.log(err);
  res
    .status(500)
    .json({ success: false, message: err.message || "internal server error" });
};

const validators = {
  signUpValidate: [
    body("email").toLowerCase().isEmail().withMessage("Invalid Email"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters long")
      .matches(/[A-Z]/)
      .withMessage("Password must contain at least one uppercase letter")
      .matches(/[a-z]/)
      .withMessage("Password must contain at least one lowercase letter")
      .matches(/\d/)
      .withMessage("Password must contain at least one number")
      .matches(/[@$!%*?&]/)
      .withMessage("Password must contain at least one special character"),
  ],
  loginValidate: [
    body("email").isEmail().withMessage("Invalid Email"),
    body("password").notEmpty().withMessage("Invalid Password"),
  ],
  updateProfilePicValid: [
    body("image").custom((value, { req }) => {
      if (!req.files || !req.files.image) {
        throw new Error("Image Not Found");
      }
      if (req.files) {
        const file = req.files.image;
        console.log(file);
        const extName = path.extname(file.name);
        if (![".jpg", ".jpeg", ".png"].includes(extName)) {
          throw new Error("Unsupported Format");
        }

        if (file.size > 10 * 1024 * 1024) {
          throw new Error("File size must be smaller than 10  MB");
        }
      }
      return true;
    }),
  ],
  updateProfileValid: [
    body("phone")
      .optional()
      .custom((value) => {
        if (isNaN(Number(value))) {
          throw new Error("Phone Number Invalid");
        }

        if (String(value).length != 10) {
          throw new Error("Phone Number Must be 10 Digits");
        }
        return true;
      }),
    body("fullName").optional().isString().withMessage("Invalid Full Name"),
  ],

  forgotOtpValid: body("email")
    .isEmail()
    .toLowerCase()
    .withMessage("Invalid Email"),
  verifyOtpValid: [
    body("email").isEmail().toLowerCase().withMessage("Invalid Email"),
    body("otp").custom((value) => {
      if (isNaN(Number(value))) {
        throw new Error("Invalid OTP");
      }
      if (value.length !== 4) {
        throw new Error("Invalid OTP");
      }
      return true;
    }),
  ],

  // admin routes
  createUser: body("email")
    .isEmail()
    .toLowerCase()
    .withMessage("Invalid Email"),
  bulkUploadValid: body("file").custom((value, { req }) => {
    if (!req.files || !req.files.file) {
      throw new Error("File Not Found");
    }
    const file = req.files.file;
    if (path.extname(file.name) != ".json") {
      throw new Error("File Must be JSON Format");
    }
    return true;
  }),
};

const validationError = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const message = result.array()[0].msg;
    return res.status(400).json({
      success: false,
      message,
    });
  }
  next();
};

const saveUserImage = async (file, folderName = "public") => {
  const uniQ_id = crypto.randomUUID();
  const newFileName = uniQ_id + "_" + file.name;

  const uploadDir = path.join(__dirname, "../", folderName);
  await fs.mkdir(uploadDir, { recursive: true });

  const uploadPath = path.join(uploadDir, newFileName);
  const newFile = await fs.writeFile(uploadPath, file.data);
  console.log(newFile);
  return {
    fileName: newFileName,
  };
};

const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

const mailSender = async (to, subject, body) => {
  let transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL,
      pass: process.env.MAIL_PASS,
    },
  });

  let info = await transporter.sendMail({
    from: process.env.EMAIL,
    to: to,
    subject: subject,
    text: body,
  });

  console.log(info);
};
module.exports = {
  errorHandler,
  validators,
  validationError,
  saveUserImage,
  generateOTP,
  mailSender,
};
