const db = require("../common/db");

const gio_hang = function (data) {
  this.id = data.id;
  this.tai_khoan_id = data.tai_khoan_id;
  this.product_id = data.product_id;
  this.quantity = data.quantity;
  this.note = data.note;
  this.created_at = data.created_at;
};

// Lấy tất cả giỏ hàng
gio_hang.getAll = (callback) => {
  const sqlString = "SELECT * FROM gio_hang";
  db.query(sqlString, (err, result) => {
    callback(err, result);
  });
};
gio_hang.getByUserId = (userId, callback) => {
  const sql = `
     SELECT gh.id, gh.product_id, gh.quantity, gh.note, sp.name, sp.price
    FROM gio_hang gh
    JOIN san_pham sp ON gh.product_id = sp.id
    WHERE gh.tai_khoan_id = ?
  `;
  db.query(sql, [userId], (err, result) => callback(err, result));
};
gio_hang.getCartQuantityByUserId = (userId, callback) => {
  const sql = `
    SELECT SUM(gh.quantity) AS total_quantity
    FROM gio_hang gh
    WHERE gh.tai_khoan_id = ?
  `;
  db.query(sql, [userId], (err, result) => {
    if (err) {
      callback(err, null);
    } else {
      callback(null, result[0]?.total_quantity || 0); // Nếu không có sản phẩm thì trả về 0
    }
  });
};

// Lấy giỏ hàng theo ID
gio_hang.getById = (id, callback) => {
  const sqlString = "SELECT * FROM gio_hang WHERE id = ?";
  db.query(sqlString, [id], (err, result) => {
    callback(err, result);
  });
};

// Thêm sản phẩm vào giỏ hàng (nếu sản phẩm đã có thì chỉ cập nhật số lượng)
gio_hang.insert = (data, callback) => {
  // Kiểm tra sản phẩm đã có trong giỏ hàng của người dùng chưa
  const checkSql = `
    SELECT id, quantity FROM gio_hang 
    WHERE tai_khoan_id = ? AND product_id = ?
  `;

  db.query(checkSql, [data.user_id, data.product_id], (err, result) => {
    if (err) {
      return callback(err, null);
    }

    if (result.length > 0) {
      // Nếu sản phẩm đã có, chỉ cần cập nhật số lượng
      const newQuantity = result[0].quantity + data.quantity;
      const updateData = {
        quantity: newQuantity,
        note: data.note || result[0].note, // Giữ lại note cũ nếu không có note mới
      };

      const updateSql = "UPDATE gio_hang SET ? WHERE id = ?";
      db.query(
        updateSql,
        [updateData, result[0].id],
        (updateErr, updateRes) => {
          callback(updateErr, updateRes);
        }
      );
    } else {
      // Nếu sản phẩm chưa có, thêm mới vào giỏ hàng
      const insertData = {
        tai_khoan_id: data.user_id,
        product_id: data.product_id,
        quantity: data.quantity || 1,
        note: data.note || null,
        created_at: new Date(), // Tạo thời gian hiện tại cho created_at
      };

      const insertSql = "INSERT INTO gio_hang SET ?";
      db.query(insertSql, insertData, (insertErr, insertRes) => {
        callback(insertErr, insertRes);
      });
    }
  });
};

// Cập nhật giỏ hàng
gio_hang.update = (data, id, callback) => {
  if (!id) return callback("Thiếu ID");

  const updateData = {
    product_id: data.product_id,
    quantity: data.quantity,
    note: data.note,
  };

  const sqlString = "UPDATE gio_hang SET ? WHERE id = ?";
  db.query(sqlString, [updateData, id], (err, res) => {
    callback(err, res);
  });
};

// Xoá sản phẩm khỏi giỏ hàng
gio_hang.delete = (id, callback) => {
  db.query("DELETE FROM gio_hang WHERE id = ?", [id], (err, res) => {
    callback(err, res);
  });
};

module.exports = gio_hang;
