const express = require("express");
require("dotenv/config");
const { errorHandler } = require("./utils/helper.js");
const PORT = process.env.PORT || 3000;
const path = require("path");
const fileUpload = require('express-fileupload')

const { sequelize } = require("./db/models/index.js");
const userRoutes = require("./routes/userRoutes.js");
const adminRoutes = require("./routes/adminRoutes.js")

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(fileUpload())

app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

sequelize
  .authenticate()
  .then(() => console.log("db connected"))
  .catch((err) => console.log("err in db connection", err));

// routes
app.use("/user", userRoutes);
app.use("/admin", adminRoutes);

app.use(errorHandler);
app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
