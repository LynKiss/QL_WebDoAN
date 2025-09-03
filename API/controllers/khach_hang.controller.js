const KhachHang = require("../models/khach_hang");

module.exports = {
  // 📌 Lấy tất cả khách hàng
  getAll: (req, res) => {
    KhachHang.getAll((err, result) => {
      if (err) {
        return res.status(500).json({ error: "Lỗi truy vấn CSDL" });
      }
      res.json(result);
    });
  },

  // 📌 Lấy khách hàng theo ID
  getById: (req, res) => {
    const id = req.params.id;
    KhachHang.getById(id, (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Lỗi truy vấn CSDL" });
      }
      if (!result || result.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy khách hàng" });
      }
      res.json(result[0]); // Chỉ lấy bản ghi đầu tiên
    });
  },

  // 📌 Cập nhật khách hàng theo tài khoản ID
  updateByTaiKhoanId: (req, res) => {
    const tai_khoan_id = req.params.tai_khoan_id;
    const data = req.body;

    if (!tai_khoan_id) {
      return res.status(400).json({ error: "Thiếu tài khoản ID" });
    }

    KhachHang.updateByTaiKhoanId(data, tai_khoan_id, (err, result) => {
      if (err) {
        console.error("Lỗi khi cập nhật theo tài khoản ID:", err);
        return res.status(500).json({ error: "Lỗi khi cập nhật khách hàng" });
      }
      res.json({ message: "Cập nhật thông tin khách hàng thành công", result });
    });
  },

  // 📌 Lấy khách hàng theo tài khoản ID
  getByTaiKhoanId: (req, res) => {
    const tai_khoan_id = req.params.tai_khoan_id;

    console.log(`Request received for tai_khoan_id: ${tai_khoan_id}`); // Log thêm ID

    KhachHang.getByTaiKhoanId(tai_khoan_id, (err, result) => {
      if (err) {
        console.error("Lỗi truy vấn CSDL:", err); // Log lỗi CSDL
        return res.status(500).json({ error: "Lỗi truy vấn CSDL" });
      }

      if (!result || result.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy khách hàng" });
      }

      res.json(result[0]); // Trả về khách hàng đầu tiên
    });
  },

  // 📌 Thêm khách hàng
  insert: (req, res) => {
    const data = req.body;
    KhachHang.insert(data, (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Lỗi khi thêm khách hàng" });
      }
      res
        .status(201)
        .json({ message: "Khách hàng đã được thêm thành công", result });
    });
  },

  // 📌 Cập nhật khách hàng
  update: (req, res) => {
    const id = req.params.id;
    const data = req.body;
    KhachHang.update(data, id, (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Lỗi khi cập nhật khách hàng" });
      }
      res.json({ message: "Khách hàng đã được cập nhật thành công", result });
    });
  },

  // 📌 Xoá khách hàng
  delete: (req, res) => {
    const id = req.params.id;
    KhachHang.delete(id, (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Lỗi khi xóa khách hàng" });
      }
      res.json({ message: "Khách hàng đã được xoá thành công", result });
    });
  },
};
