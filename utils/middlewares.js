const jwt = require("jsonwebtoken");

const isAuthenticated = async (req, res, next) => {
  try {
    const bearer = req.headers.authorization;
    if (!bearer) {
      return res.status(400).json({ success: false, message: "Token missing" });
    }
    const token = bearer.split(" ")[1];
    if (!token) {
      return res.status(400).json({ success: false, message: "Token missing" });
    }
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(500).json({
        success: false,
        message: "Token Expired",
      });
    }
    next(error);
  }
};


const hasRoleCheck = (roles) => {
    return (req, res, next) => {
        const user = req.user;
        if(!roles.includes(user.role)){
            return res.status(403).json({
                success:false,
                message:"Forbidden"
            })
        }
        next()
    }
}

module.exports = {
  hasRoleCheck,
  isAuthenticated
}