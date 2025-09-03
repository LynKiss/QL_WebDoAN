const express = require("express");
const router = express.Router();
const tai_khoanController = require("../controllers/tai_khoan.controller");

// Các route khác
router.get("/", tai_khoanController.getAll);
router.get("/:id", tai_khoanController.getById);
router.post("/register", tai_khoanController.register);
router.put("/:id", tai_khoanController.update);
router.delete("/:id", tai_khoanController.delete);
router.post("/login", tai_khoanController.login);

// Route mới để đổi mật khẩu
router.put("/change-password/:id", tai_khoanController.changePassword);

module.exports = router;
