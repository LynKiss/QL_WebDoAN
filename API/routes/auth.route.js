const express = require("express");
const {
  login,
  register,
  changePassword,
} = require("../controllers/auth.controller");
const router = express.Router();

// Route POST đăng nhập
router.post("/login", login);

// Route POST đăng ký
router.post("/register", register);

// Route POST đổi mật khẩu
router.post("/change-password", changePassword);

module.exports = router;
