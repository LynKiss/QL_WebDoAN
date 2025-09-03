const db = require("../common/db");

const khach_hang = function (data) {
  this.id = data.id;
  this.name = data.name;
  this.email = data.email;
  this.phone = data.phone;
  this.address = data.address;
  this.created_at = data.created_at;
  this.tai_khoan_id = data.tai_khoan_id;
};

// 📌 Lấy tất cả khách hàng
khach_hang.getAll = (callback) => {
  const sqlString = "SELECT * FROM khach_hang";
  db.query(sqlString, (err, result) => {
    callback(err, result);
  });
};

// 📌 Lấy khách hàng theo ID
khach_hang.getById = (id, callback) => {
  const sqlString = "SELECT * FROM khach_hang WHERE id = ?";
  db.query(sqlString, [id], (err, result) => {
    if (err) {
      return callback(err, null);
    }
    if (result.length === 0) {
      return callback(new Error("Không tìm thấy khách hàng với ID này"), null);
    }
    callback(null, result);
  });
};

// 📌 Lấy khách hàng theo tài khoản ID
khach_hang.getByTaiKhoanId = (tai_khoan_id, callback) => {
  const sql = "SELECT * FROM khach_hang WHERE tai_khoan_id = ?";

  console.log("Executing SQL:", sql, "with tai_khoan_id:", tai_khoan_id); // Log câu truy vấn và tham số

  db.query(sql, [tai_khoan_id], (err, result) => {
    if (err) {
      console.error("Database query error:", err); // Log lỗi truy vấn CSDL
      return callback(err, null);
    }
    if (result.length === 0) {
      return callback(
        new Error("Không tìm thấy khách hàng với tài khoản này"),
        null
      );
    }
    callback(null, result);
  });
};

// 📌 Thêm khách hàng
khach_hang.insert = (data, callback) => {
  console.log("Dữ liệu khách hàng:", data); // Log đầu vào
  const sqlString = "INSERT INTO khach_hang SET ?";
  db.query(sqlString, data, (err, res) => {
    if (err) {
      return callback(err, null);
    }
    callback(null, res);
  });
};

// 📌 Cập nhật khách hàng
khach_hang.update = (data, id, callback) => {
  if (!id) return callback("Thiếu ID", null);

  const sqlString = "UPDATE khach_hang SET ? WHERE id = ?";
  db.query(sqlString, [data, id], (err, res) => {
    if (err) {
      return callback(err, null);
    }
    if (res.affectedRows === 0) {
      return callback(new Error("Không tìm thấy khách hàng để cập nhật"), null);
    }
    callback(null, res);
  });
};
// 📌 Cập nhật thông tin khách hàng theo tài khoản ID
khach_hang.updateByTaiKhoanId = (data, tai_khoan_id, callback) => {
  if (!tai_khoan_id) return callback("Thiếu tài khoản ID", null);

  const sqlString = "UPDATE khach_hang SET ? WHERE tai_khoan_id = ?";
  db.query(sqlString, [data, tai_khoan_id], (err, res) => {
    if (err) {
      return callback(err, null);
    }
    if (res.affectedRows === 0) {
      return callback(
        new Error("Không tìm thấy khách hàng để cập nhật theo tài khoản"),
        null
      );
    }
    callback(null, res);
  });
};
// 📌 Xoá khách hàng và các dữ liệu liên quan
khach_hang.delete = (id, callback) => {
  if (!id) return callback(new Error("Thiếu ID khách hàng"), null);

  // Lấy danh sách đơn hàng của khách hàng
  db.query(
    "SELECT id FROM don_hang WHERE client_id = ?",
    [id],
    (err, results) => {
      if (err) return callback(new Error("Lỗi khi truy vấn đơn hàng"), null);

      const orderIds = results.map((row) => row.id);

      // Nếu có đơn hàng, xóa chi tiết đơn hàng trước
      if (orderIds.length > 0) {
        db.query(
          "DELETE FROM chi_tiet_don_hang WHERE order_id IN (?)",
          [orderIds],
          (err) => {
            if (err)
              return callback(new Error("Lỗi khi xoá chi tiết đơn hàng"), null);

            // Sau đó xoá hóa đơn
            db.query("DELETE FROM hoa_don WHERE client_id = ?", [id], (err) => {
              if (err) return callback(new Error("Lỗi khi xoá hóa đơn"), null);

              // Rồi xoá đơn hàng
              db.query(
                "DELETE FROM don_hang WHERE client_id = ?",
                [id],
                (err) => {
                  if (err)
                    return callback(new Error("Lỗi khi xoá đơn hàng"), null);

                  // Cuối cùng xoá khách hàng
                  db.query(
                    "DELETE FROM khach_hang WHERE id = ?",
                    [id],
                    (err, res) => {
                      if (err)
                        return callback(
                          new Error("Lỗi khi xoá khách hàng"),
                          null
                        );
                      callback(null, res);
                    }
                  );
                }
              );
            });
          }
        );
      } else {
        // Nếu không có đơn hàng thì chỉ xoá hóa đơn rồi khách hàng
        db.query("DELETE FROM hoa_don WHERE client_id = ?", [id], (err) => {
          if (err) return callback(new Error("Lỗi khi xoá hóa đơn"), null);

          db.query("DELETE FROM khach_hang WHERE id = ?", [id], (err, res) => {
            if (err) return callback(new Error("Lỗi khi xoá khách hàng"), null);
            callback(null, res);
          });
        });
      }
    }
  );
};

module.exports = khach_hang;
