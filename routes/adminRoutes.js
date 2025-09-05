const adminController = require('../controllers/adminController');
const { validationError, validators } = require('../utils/helper');
const { hasRoleCheck, isAuthenticated } = require('../utils/middlewares');

const Router = require('express').Router;
const router = Router();

router.use(isAuthenticated)
router.use(hasRoleCheck(["admin"]))
router.post("/create-user",validators.createUser,validationError ,adminController.createUser)

router.get("/users",  adminController.getUsers)
router.get("/users/:id", adminController.getUser)
router.put("/users/:id", adminController.updateUser)
router.delete("/users/:id", adminController.deleteUser)

router.post("/bulk-upload", validators.bulkUploadValid, validationError, adminController.bulkUpload)


module.exports = router;