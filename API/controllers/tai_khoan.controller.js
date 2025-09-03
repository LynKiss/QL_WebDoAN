const Tai_khoan = require("../models/tai_khoan.model");
const jwt = require("jsonwebtoken");
const db = require("../common/db");

module.exports = {
  getAll: (req, res) => {
    Tai_khoan.getAll((result) => {
      res.send(result);
    });
  },

  getById: (req, res) => {
    const id = req.params.id;
    Tai_khoan.getById(id, (result) => {
      res.send(result);
    });
  },

  register: async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin!" });
    }

    try {
      const tai_khoan = {
        username,
        email,
        password, // Không mã hóa mật khẩu nữa
        role_id: 2, // Có thể thay đổi theo yêu cầu
        created_at: new Date(),
        updated_at: new Date(),
      };

      await Tai_khoan.insert(tai_khoan);
      res.status(200).json({ message: "Đăng ký thành công!" });
    } catch (error) {
      console.error("Error during registration:", error);
      res.status(500).json({ message: "Có lỗi xảy ra!" });
    }
  },

  update: (req, res) => {
    const tai_khoan = req.body;
    const id = req.params.id;
    Tai_khoan.update(tai_khoan, id, (result) => {
      res.send(result);
    });
  },

  delete: (req, res) => {
    const id = req.params.id;
    Tai_khoan.delete(id, (result) => {
      res.send(result);
    });
  },

  login: async (req, res) => {
    const { username, password } = req.body;
    console.log("Received data:", { username, password }); // Log dữ liệu nhận được từ client

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin!" });
    }

    try {
      const query = "SELECT * FROM tai_khoan WHERE username = ?";
      db.query(query, [username], async (err, result) => {
        if (err) {
          console.error("Error in DB query:", err);
          return res
            .status(500)
            .json({ message: "Lỗi server, vui lòng thử lại sau." });
        }

        if (result.length === 0) {
          return res.status(401).json({ message: "Tài khoản không tồn tại" });
        }

        const user = result[0];
        // So sánh mật khẩu nhập vào với mật khẩu lưu trong cơ sở dữ liệu
        if (password !== user.password) {
          return res.status(401).json({ message: "Mật khẩu không đúng." });
        }

        const token = jwt.sign(
          { id: user.id, username: user.username },
          process.env.JWT_SECRET || "your_jwt_secret",
          { expiresIn: "1h" }
        );

        res.json({
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role_id: user.role_id,
          },
        });
      });
    } catch (err) {
      console.error("Error during login:", err);
      res.status(500).json({ message: "Đã xảy ra lỗi khi đăng nhập" });
    }
  },
  changePassword: (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.params.id; // Lấy id người dùng từ params

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin!" });
    }

    // Truy vấn lấy thông tin người dùng
    const query = "SELECT * FROM tai_khoan WHERE id = ?";
    db.query(query, [userId], (err, result) => {
      if (err) {
        console.error("Error in DB query:", err);
        return res
          .status(500)
          .json({ message: "Lỗi server, vui lòng thử lại sau." });
      }

      if (result.length === 0) {
        return res.status(404).json({ message: "Tài khoản không tồn tại" });
      }

      const user = result[0];

      // Kiểm tra mật khẩu hiện tại
      if (currentPassword !== user.password) {
        return res
          .status(401)
          .json({ message: "Mật khẩu hiện tại không đúng" });
      }

      // Cập nhật mật khẩu mới
      const updateQuery = "UPDATE tai_khoan SET password = ? WHERE id = ?";
      db.query(updateQuery, [newPassword, userId], (err, updateResult) => {
        if (err) {
          console.error("Error updating password:", err);
          return res
            .status(500)
            .json({ message: "Có lỗi xảy ra khi thay đổi mật khẩu" });
        }

        return res.status(200).json({ message: "Đổi mật khẩu thành công" });
      });
    });
  },
};
