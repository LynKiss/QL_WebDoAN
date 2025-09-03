const db = require("../common/db");

function DonHang(data) {
  this.id = data.id;
  this.client_id = data.client_id;
  this.employee_id = data.employee_id;
  this.total_price = data.total_price;
  this.status = data.status;
  this.created_at = data.created_at;
  this.delivery_type = data.delivery_type;
  this.delivery_time = data.delivery_time;
  this.delivery_date = data.delivery_date;
  this.note = data.note;
}

// Lấy đơn hàng theo ID
DonHang.getById = (id, callback) => {
  const sqlString = "SELECT * FROM don_hang WHERE id = ?";
  db.query(sqlString, [id], (err, result) => {
    callback(err, result);
  });
};
DonHang.getByIdWithDetails = (id, callback) => {
  const sqlString = `
    SELECT 
      don_hang.id AS order_id, 
      don_hang.client_id, 
      don_hang.employee_id, 
      don_hang.total_price, 
      don_hang.status AS order_status, 
      don_hang.created_at AS order_created_at, 
      don_hang.delivery_type, 
      don_hang.delivery_time, 
      don_hang.delivery_date, 
      don_hang.note, 
      khach_hang.name AS client_name, 
      khach_hang.email AS client_email, 
      khach_hang.phone AS client_phone, 
      khach_hang.address AS client_address, 
      chi_tiet_don_hang.product_id, 
      chi_tiet_don_hang.quantity, 
      chi_tiet_don_hang.price AS product_price, 
      san_pham.name AS product_name, 
      san_pham.price AS product_unit_price, 
      san_pham.image_url AS product_image_url,
      san_pham.description AS product_description
    FROM don_hang
    JOIN khach_hang ON don_hang.client_id = khach_hang.id
    LEFT JOIN chi_tiet_don_hang ON don_hang.id = chi_tiet_don_hang.order_id
    LEFT JOIN san_pham ON chi_tiet_don_hang.product_id = san_pham.id
    WHERE don_hang.id = ?
  `;

  db.query(sqlString, [id], (err, result) => {
    callback(err, result);
  });
};

// Tra cứu đơn hàng theo số điện thoại khách hàng
DonHang.getByPhone = (phone, callback) => {
  const sqlString = `
 SELECT don_hang.*, 
       khach_hang.id AS client_id, 
       khach_hang.name AS client_name, 
       khach_hang.email AS client_email, 
       khach_hang.phone AS client_phone,
       khach_hang.address AS client_address, 
       chi_tiet_don_hang.product_id, 
       chi_tiet_don_hang.quantity, 
       chi_tiet_don_hang.price AS product_price,
       san_pham.name AS product_name,
       san_pham.price AS product_unit_price,
       san_pham.image_url AS product_image_url 
FROM don_hang
JOIN khach_hang ON don_hang.client_id = khach_hang.id
LEFT JOIN chi_tiet_don_hang ON don_hang.id = chi_tiet_don_hang.order_id
LEFT JOIN san_pham ON chi_tiet_don_hang.product_id = san_pham.id
WHERE khach_hang.phone = ?

  `;
  db.query(sqlString, [phone], (err, result) => {
    callback(err, result);
  });
};

// Lấy đơn hàng theo tai_khoan_id (sử dụng client_id) và bao gồm chi tiết đơn hàng kèm theo tên và giá sản phẩm
DonHang.getByTaiKhoanId = (taiKhoanId, callback) => {
  const sqlString = `
   SELECT don_hang.*, 
           khach_hang.id AS client_id, 
           khach_hang.name AS client_name, 
           khach_hang.email AS client_email, 
           khach_hang.phone AS client_phone,
           khach_hang.address AS client_address, 
           chi_tiet_don_hang.product_id, 
           chi_tiet_don_hang.quantity, 
           chi_tiet_don_hang.price AS product_price,
           san_pham.name AS product_name,
           san_pham.price AS product_unit_price,
           san_pham.image_url AS product_image_url  
    FROM don_hang
    JOIN khach_hang ON don_hang.client_id = khach_hang.id
    LEFT JOIN chi_tiet_don_hang ON don_hang.id = chi_tiet_don_hang.order_id
    LEFT JOIN san_pham ON chi_tiet_don_hang.product_id = san_pham.id
    WHERE khach_hang.tai_khoan_id = ?

  `;

  // Chạy câu truy vấn SQL
  db.query(sqlString, [taiKhoanId], (err, result) => {
    if (err) {
      console.error("Lỗi khi lấy đơn hàng:", err);
      return callback(err, null); // Gọi lại callback với lỗi
    }
    callback(null, result); // Trả kết quả cho callback
  });
};

// Lấy tất cả đơn hàng
DonHang.getAll = (callback) => {
  const sqlString = "SELECT * FROM don_hang";
  db.query(sqlString, (err, result) => {
    callback(err, result);
  });
};
// Cập nhật trạng thái đơn hàng và trừ số lượng sản phẩm trong kho
// Cập nhật trạng thái đơn hàng và trừ số lượng tồn kho
DonHang.updateStatusAndReduceStock = (orderId, newStatus) => {
  return new Promise((resolve, reject) => {
    db.beginTransaction((err) => {
      if (err) return reject(err);

      const getDetailsSql = `
        SELECT chi_tiet_don_hang.product_id, chi_tiet_don_hang.quantity
        FROM chi_tiet_don_hang
        WHERE chi_tiet_don_hang.order_id = ?
      `;
      db.query(getDetailsSql, [orderId], (err, details) => {
        if (err) return db.rollback(() => reject(err));

        if (!details || details.length === 0) {
          return db.rollback(() =>
            reject(new Error("Không có sản phẩm trong đơn hàng"))
          );
        }

        const updateStockPromises = details.map((item) => {
          const updateStockSql = `
            UPDATE san_pham
            SET stock = stock - ?
            WHERE id = ?
          `;
          return new Promise((resolve, reject) => {
            db.query(
              updateStockSql,
              [item.quantity, item.product_id],
              (err) => {
                if (err) return reject(err);
                resolve();
              }
            );
          });
        });

        Promise.all(updateStockPromises)
          .then(() => {
            const updateStatusSql = `
              UPDATE don_hang
              SET status = ?
              WHERE id = ?
            `;
            db.query(updateStatusSql, [newStatus, orderId], (err, result) => {
              if (err) return db.rollback(() => reject(err));

              db.commit((err) => {
                if (err) return db.rollback(() => reject(err));
                resolve(result);
              });
            });
          })
          .catch((err) => {
            db.rollback(() => reject(err));
          });
      });
    });
  });
};

// Thêm đơn hàng mới
DonHang.insert = (data, callback) => {
  const sqlString = "INSERT INTO don_hang SET ?";
  db.query(sqlString, data, (err, res) => {
    if (err) return callback(err, null);
    callback(null, res);
  });
};

// Cập nhật đơn hàng
DonHang.update = (data, id, callback) => {
  if (!id) return callback("Thiếu ID");
  const sqlString = "UPDATE don_hang SET ? WHERE id = ?";
  db.query(sqlString, [data, id], (err, res) => {
    callback(err, res);
  });
};

// Xoá đơn hàng
DonHang.delete = (id, callback) => {
  db.query("DELETE FROM don_hang WHERE id = ?", [id], (err, res) => {
    callback(err, res);
  });
};

// Thêm chi tiết đơn hàng
DonHang.insertDetail = (data, callback) => {
  const sqlString = "INSERT INTO chi_tiet_don_hang SET ?";
  db.query(sqlString, data, (err, res) => {
    callback(err, res);
  });
};
DonHang.getAllWithDetails = (callback) => {
  const sqlString = `
  SELECT 
    don_hang.id AS order_id, 
    don_hang.client_id, 
    don_hang.employee_id, 
    don_hang.total_price, 
    don_hang.status AS order_status, 
    don_hang.created_at AS order_created_at, 
    don_hang.delivery_type, 
    don_hang.delivery_time, 
    don_hang.delivery_date, 
    don_hang.note, 
    khach_hang.name AS client_name, 
    khach_hang.email AS client_email, 
    khach_hang.phone AS client_phone, 
    khach_hang.address AS client_address, 
    chi_tiet_don_hang.product_id, 
    chi_tiet_don_hang.quantity, 
    chi_tiet_don_hang.price AS product_price, 
    san_pham.name AS product_name, 
    san_pham.price AS product_unit_price, 
    san_pham.image_url AS product_image_url,
    san_pham.description AS product_description
FROM don_hang
JOIN khach_hang ON don_hang.client_id = khach_hang.id
LEFT JOIN chi_tiet_don_hang ON don_hang.id = chi_tiet_don_hang.order_id
LEFT JOIN san_pham ON chi_tiet_don_hang.product_id = san_pham.id
LIMIT 0, 1000;

  `;

  db.query(sqlString, (err, result) => {
    callback(err, result);
  });
};

module.exports = DonHang;
