const express = require("express");
const router = express.Router();
const Don_hangController = require("../controllers/don_hang.controller");

// Lấy tất cả đơn hàng
router.get("/", Don_hangController.getAll);
router.put("/update-status", Don_hangController.updateStatusAndReduceStock);

// Tra cứu đơn hàng theo số điện thoại khách hàng
router.get("/by-phone", Don_hangController.getByPhone);

// Lấy đơn hàng theo tai_khoan_id (client_id)
router.get("/by-tai-khoan", Don_hangController.getByTaiKhoanId);

// Lấy tất cả đơn hàng với chi tiết khách hàng và sản phẩm
router.get("/with-details", Don_hangController.getAllWithDetails);

// Lấy đơn hàng theo ID với chi tiết khách hàng và sản phẩm
router.get("/:id/with-details", Don_hangController.getByIdWithDetails); // Thêm route mới

// Lấy đơn hàng theo ID
router.get("/:id", Don_hangController.getById);

// Thêm đơn hàng mới
router.post("/", Don_hangController.insert);

// Cập nhật đơn hàng
router.put("/:id", Don_hangController.update);

// Xóa đơn hàng
router.delete("/:id", Don_hangController.delete);

module.exports = router;
