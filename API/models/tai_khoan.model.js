const db = require("../common/db");

module.exports = {
  // Lấy tất cả tài khoản
  getAll: (callback) => {
    const query = "SELECT * FROM tai_khoan";
    db.query(query, (err, result) => {
      if (err) {
        console.error("Error fetching all accounts:", err);
        throw err;
      }
      callback(result);
    });
  },

  // Lấy tài khoản theo id
  getById: (id, callback) => {
    const query = "SELECT * FROM tai_khoan WHERE id = ?";
    db.query(query, [id], (err, result) => {
      if (err) {
        console.error("Error fetching account by ID:", err);
        throw err;
      }
      callback(result);
    });
  },

  // Tìm tài khoản theo username
  findOne: async (username) => {
    return new Promise((resolve, reject) => {
      const query = "SELECT * FROM tai_khoan WHERE username = ?";
      db.query(query, [username], (err, result) => {
        if (err) {
          return reject(err); // Nếu có lỗi, trả lại lỗi cho phía gọi
        }

        // Kiểm tra nếu không tìm thấy tài khoản
        if (result.length === 0) {
          return reject(new Error("Tài khoản không tồn tại"));
        }

        // Trả về tài khoản nếu tìm thấy
        resolve(result[0]);
      });
    });
  },

  // Thêm tài khoản mới
  insert: (tai_khoan) => {
    return new Promise((resolve, reject) => {
      const query =
        "INSERT INTO tai_khoan (username, email, password, role_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)";
      db.query(
        query,
        [
          tai_khoan.username,
          tai_khoan.email,
          tai_khoan.password, // Lưu mật khẩu nguyên vẹn (không mã hóa)
          tai_khoan.role_id,
          tai_khoan.created_at,
          tai_khoan.updated_at,
        ],
        (err, result) => {
          if (err) {
            console.error("Error inserting account:", err);
            reject(err);
          }
          resolve(result);
        }
      );
    });
  },

  // Cập nhật tài khoản
  update: (tai_khoan, id) => {
    return new Promise((resolve, reject) => {
      const query =
        "UPDATE tai_khoan SET username = ?, email = ?, password = ?, updated_at = ? WHERE id = ?";
      db.query(
        query,
        [
          tai_khoan.username,
          tai_khoan.email,
          tai_khoan.password, // Cập nhật mật khẩu nguyên vẹn (không mã hóa)
          new Date(),
          id,
        ],
        (err, result) => {
          if (err) {
            console.error("Error updating account:", err);
            reject(err);
          }
          resolve(result);
        }
      );
    });
  },

  // Xóa tài khoản
  delete: (id) => {
    return new Promise((resolve, reject) => {
      const query = "DELETE FROM tai_khoan WHERE id = ?";
      db.query(query, [id], (err, result) => {
        if (err) {
          console.error("Error deleting account:", err);
          reject(err);
        }
        resolve(result);
      });
    });
  },
  changePassword: async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const userId = req.params.id;

    if (!oldPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin!" });
    }

    try {
      // Lấy thông tin tài khoản từ cơ sở dữ liệu
      const query = "SELECT * FROM tai_khoan WHERE id = ?";
      db.query(query, [userId], (err, result) => {
        if (err) {
          console.error("Error fetching account by ID:", err);
          return res
            .status(500)
            .json({ message: "Lỗi server khi lấy tài khoản!" });
        }

        if (result.length === 0) {
          return res.status(404).json({ message: "Tài khoản không tồn tại!" });
        }

        const user = result[0];

        // Kiểm tra mật khẩu cũ
        if (oldPassword !== user.password) {
          return res.status(401).json({ message: "Mật khẩu cũ không đúng!" });
        }

        // Cập nhật mật khẩu mới
        const updateQuery =
          "UPDATE tai_khoan SET password = ?, updated_at = ? WHERE id = ?";
        db.query(
          updateQuery,
          [newPassword, new Date(), userId],
          (err, result) => {
            if (err) {
              console.error("Error updating password:", err);
              return res
                .status(500)
                .json({ message: "Lỗi server khi cập nhật mật khẩu!" });
            }
            res.status(200).json({ message: "Đổi mật khẩu thành công!" });
          }
        );
      });
    } catch (err) {
      console.error("Error during password change:", err);
      res.status(500).json({ message: "Đã xảy ra lỗi khi đổi mật khẩu!" });
    }
  },
};
