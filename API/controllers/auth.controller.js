const db = require("../common/db");
const jwt = require("jsonwebtoken");

const login = async (req, res) => {
  const { username, password } = req.body;

  // Kiểm tra input
  if (!username || !password) {
    return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin." });
  }

  try {
    const query = "SELECT * FROM tai_khoan WHERE username = ?";
    db.query(query, [username], (err, result) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        return res.status(500).json({ message: "Lỗi server." });
      }

      if (result.length === 0) {
        return res.status(400).json({ message: "Tài khoản không tồn tại." });
      }

      const user = result[0];

      // So sánh mật khẩu nhập vào với mật khẩu lưu trong cơ sở dữ liệu
      if (password !== user.password) {
        return res.status(400).json({ message: "Mật khẩu không đúng." });
      }

      const payload = {
        id: user.id,
        username: user.username,
        role_id: user.role_id,
      };

      // Tạo JWT token
      const token = jwt.sign(
        payload,
        process.env.JWT_SECRET || "your_jwt_secret",
        { expiresIn: "1h" }
      );

      // Trả về token + user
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
  } catch (error) {
    console.error("Lỗi không xác định:", error);
    res.status(500).json({ message: "Lỗi server không xác định." });
  }
};

const register = async (req, res) => {
  const { username, email, password } = req.body;

  // Kiểm tra input
  if (!username || !email || !password) {
    return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin." });
  }

  try {
    // Kiểm tra xem email đã tồn tại chưa
    const checkEmailQuery = "SELECT * FROM tai_khoan WHERE email = ?";
    db.query(checkEmailQuery, [email], (err, result) => {
      if (err) {
        console.error("Lỗi kiểm tra email:", err);
        return res.status(500).json({ message: "Lỗi server." });
      }

      if (result.length > 0) {
        return res.status(400).json({ message: "Email đã tồn tại." });
      }

      // Kiểm tra xem tài khoản đã tồn tại chưa
      const checkUsernameQuery = "SELECT * FROM tai_khoan WHERE username = ?";
      db.query(checkUsernameQuery, [username], (err, result) => {
        if (err) {
          console.error("Lỗi kiểm tra tài khoản:", err);
          return res.status(500).json({ message: "Lỗi server." });
        }

        if (result.length > 0) {
          return res.status(400).json({ message: "Tài khoản đã tồn tại." });
        }

        // Thêm tài khoản mới vào cơ sở dữ liệu mà không mã hóa mật khẩu
        const query =
          "INSERT INTO tai_khoan (username, email, password, role_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)";
        const currentTime = new Date();

        db.query(
          query,
          [
            username,
            email,
            password, // Lưu mật khẩu dưới dạng plain text
            2, // role_id = 2 (user bình thường, có thể thay đổi theo yêu cầu)
            currentTime,
            currentTime,
          ],
          (err, result) => {
            if (err) {
              console.error("Lỗi thêm tài khoản:", err);
              return res
                .status(500)
                .json({ message: "Lỗi server khi thêm tài khoản." });
            }

            // Lấy tai_khoan_id của tài khoản mới
            const newTaiKhoanId = result.insertId;

            // Thêm thông tin khách hàng vào bảng khach_hang
            const khachHangQuery = `
              INSERT INTO khach_hang (tai_khoan_id, name, email, created_at)
              VALUES (?, ?, ?, ?)
            `;

            db.query(
              khachHangQuery,
              [newTaiKhoanId, username, email, currentTime],
              (err2) => {
                if (err2) {
                  console.error("Lỗi thêm khách hàng:", err2);
                  return res
                    .status(500)
                    .json({ message: "Lỗi server khi thêm khách hàng." });
                }

                res.status(201).json({ message: "Đăng ký thành công!" });
              }
            );
          }
        );
      });
    });
  } catch (error) {
    console.error("Lỗi không xác định:", error);
    res.status(500).json({ message: "Lỗi server không xác định." });
  }
};

const changePassword = (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  const { currentPassword, newPassword } = req.body;

  if (!token) {
    return res.status(401).json({ message: "Không có token xác thực." });
  }

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin." });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your_jwt_secret"
    );
    const userId = decoded.id;

    const query = "SELECT * FROM tai_khoan WHERE id = ?";
    db.query(query, [userId], (err, result) => {
      if (err) {
        console.error("Lỗi truy vấn:", err);
        return res.status(500).json({ message: "Lỗi server." });
      }

      if (result.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy tài khoản." });
      }

      const user = result[0];

      if (user.password !== currentPassword) {
        return res
          .status(400)
          .json({ message: "Mật khẩu hiện tại không đúng." });
      }

      const updateQuery =
        "UPDATE tai_khoan SET password = ?, updated_at = ? WHERE id = ?";
      db.query(updateQuery, [newPassword, new Date(), userId], (err) => {
        if (err) {
          console.error("Lỗi cập nhật mật khẩu:", err);
          return res
            .status(500)
            .json({ message: "Lỗi khi cập nhật mật khẩu." });
        }

        res.json({ message: "Đổi mật khẩu thành công." });
      });
    });
  } catch (err) {
    console.error("Lỗi xác thực token:", err);
    res.status(401).json({ message: "Token không hợp lệ." });
  }
};

module.exports = { login, register, changePassword };
