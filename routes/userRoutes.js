const Router = require("express").Router
const router = Router();
const userController = require("../controllers/userController.js");
const { validators, validationError } = require("../utils/helper.js");
const { isAuthenticated } = require("../utils/middlewares.js");

router.post("/signup", validators.signUpValidate, validationError ,userController.signUpUser)
router.post("/signin", validators.signUpValidate, validationError, userController.signInUser)
router.get("/profile", isAuthenticated, userController.getUserProfile)
router.put("/update-profile-pic", isAuthenticated, validators.  updateProfilePicValid, validationError, userController.updateProfilePic)
router.put("/update-profile", isAuthenticated,validators.updateProfileValid ,validationError ,userController.updateProfile)

router.put("/change-password", isAuthenticated, userController.changePassword)

router.post("/forgot-password", validators.forgotOtpValid, validationError, userController.forgotOtp)
router.post("/verify-otp", validators.verifyOtpValid, validationError, userController.verifyOtp)
router.post("/reset-password", validators.signUpValidate, validationError, userController.ResetPassword)

module.exports = router;