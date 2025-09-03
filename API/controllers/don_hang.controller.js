const DonHang = require("../models/don_hang");
const db = require("../common/db");

module.exports = {
  // Lấy tất cả đơn hàng
  getAll: (req, res) => {
    DonHang.getAll((err, result) => {
      if (err) {
        console.error("Lỗi khi lấy tất cả đơn hàng:", err);
        return res.status(500).send("Lỗi khi lấy tất cả đơn hàng");
      }
      res.json(result);
    });
  },
  // Cập nhật trạng thái và giảm kho
  updateStatusAndReduceStock: async (req, res) => {
    const { orderId, newStatus } = req.body; // Lấy từ body
    console.log(req.body); // Log để kiểm tra dữ liệu nhận được

    // Thêm log để kiểm tra dữ liệu nhận được
    console.log("Thông tin gửi lên:", req.body);

    // Kiểm tra nếu orderId hoặc newStatus bị thiếu hoặc sai
    if (!orderId || !newStatus || isNaN(orderId)) {
      return res
        .status(400)
        .send("Thiếu hoặc sai thông tin orderId / newStatus");
    }

    try {
      const result = await DonHang.updateStatusAndReduceStock(
        orderId,
        newStatus
      );
      res.json(result);
    } catch (err) {
      console.error("Lỗi khi cập nhật trạng thái và giảm kho:", err);
      res.status(500).send("Lỗi khi cập nhật trạng thái và giảm kho");
    }
  },

  // Lấy đơn hàng theo tai_khoan_id (client_id)
  getByTaiKhoanId: (req, res) => {
    const taiKhoanId = req.query.tai_khoan_id;

    if (!taiKhoanId || isNaN(taiKhoanId)) {
      return res.status(400).send("ID tài khoản không hợp lệ");
    }

    console.log("Tai Khoan ID:", taiKhoanId); // Log giá trị tai_khoan_id để kiểm tra

    DonHang.getByTaiKhoanId(taiKhoanId, (err, result) => {
      if (err) {
        console.error("Lỗi khi tra cứu đơn hàng theo tai_khoan_id:", err);
        return res.status(500).send("Lỗi khi tra cứu đơn hàng");
      }
      if (result.length === 0) {
        return res.status(404).send("Không có đơn hàng nào với tài khoản này");
      }
      res.json(result);
    });
  },
  // Lấy đơn hàng theo ID
  getById: (req, res) => {
    const id = req.params.id;
    if (!id) {
      return res.status(400).send("Thiếu ID đơn hàng");
    }

    // Kiểm tra ID hợp lệ
    if (isNaN(id)) {
      return res.status(400).send("ID đơn hàng aakhông hợp lệ");
    }

    DonHang.getById(id, (err, result) => {
      if (err) {
        console.error("Lỗi khi lấy đơn hàng theo ID:", err);
        return res.status(500).send("Lỗi khi lấy đơn hàng");
      }
      if (result.length === 0) {
        return res.status(404).send("Đơn hàng không tồn tại");
      }
      res.json(result[0]);
    });
  },

  // Lấy đơn hàng theo ID với chi tiết khách hàng và sản phẩm
  getByIdWithDetails: (req, res) => {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).send("ID đơn hàng không hợp lệ (không phải số)");
    }

    DonHang.getByIdWithDetails(id, (err, result) => {
      if (err) {
        console.error("Lỗi khi lấy chi tiết đơn hàng:", err);
        return res.status(500).send("Lỗi khi lấy chi tiết đơn hàng");
      }
      if (!result || result.length === 0) {
        return res.status(404).send("Không tìm thấy đơn hàng");
      }

      // Trả về toàn bộ kết quả nếu có nhiều sản phẩm
      res.json(result);
    });
  },

  // Tra cứu đơn hàng theo số điện thoại khách hàng
  getByPhone: (req, res) => {
    const phone = req.query.phone;
    if (!phone) {
      return res.status(400).send("Thiếu số điện thoại khách hàng");
    }

    DonHang.getByPhone(phone, (err, result) => {
      if (err) {
        console.error("Lỗi khi tra cứu đơn hàng theo số điện thoại:", err);
        return res.status(500).send("Lỗi khi tra cứu đơn hàng");
      }
      if (result.length === 0) {
        return res
          .status(404)
          .send("Không có đơn hàng nào với số điện thoại này");
      }
      res.json(result);
    });
  },

  // Thêm đơn hàng mới
  insert: (req, res) => {
    const data = req.body;
    const {
      user_id,
      total_price,
      delivery_type,
      delivery_time,
      delivery_date,
      note,
      items,
      status = "pending",
    } = data;

    // Truy vấn lấy client_id từ bảng khach_hang
    db.query(
      "SELECT id FROM khach_hang ORDER BY id DESC LIMIT 1",
      (err, result) => {
        if (err) {
          console.error("Lỗi khi lấy client_id:", err);
          return res.status(500).send("Lỗi khi lấy client_id");
        }

        // Kiểm tra nếu không có khách hàng nào trong bảng
        if (result.length === 0) {
          return res.status(404).send("Không có khách hàng nào");
        }

        const client_id = result[0].id; // Lấy client_id từ kết quả truy vấn

        const employee_id = 1; // Đặt mặc định là 1, có thể thay đổi nếu cần

        if (!items || items.length === 0) {
          return res.status(400).send("Không có sản phẩm nào trong đơn hàng");
        }

        // 👉 Xử lý delivery_date nếu là "Hôm nay"
        let deliveryDateFormatted = delivery_date;
        if (delivery_date === "Hôm nay") {
          const today = new Date();
          const yyyy = today.getFullYear();
          const mm = String(today.getMonth() + 1).padStart(2, "0");
          const dd = String(today.getDate()).padStart(2, "0");
          deliveryDateFormatted = `${yyyy}-${mm}-${dd}`;
        }

        const donHangData = {
          client_id, // Sử dụng client_id vừa lấy
          employee_id,
          total_price,
          delivery_type,
          delivery_time,
          delivery_date: deliveryDateFormatted,
          note,
          status,
        };

        DonHang.insert(donHangData, (err, result) => {
          if (err) {
            console.error("Lỗi tạo đơn hàng:", err);
            return res.status(500).send("Lỗi khi tạo đơn hàng");
          }

          const orderId = result.insertId;

          const promises = items.map((item) => {
            return new Promise((resolve, reject) => {
              DonHang.insertDetail(
                {
                  order_id: orderId,
                  product_id: item.product_id,
                  quantity: item.quantity,
                  price: item.price,
                },
                (err, result) => {
                  if (err) {
                    reject(err);
                  } else {
                    resolve(result);
                  }
                }
              );
            });
          });

          Promise.all(promises)
            .then(() => {
              // XÓA GIỎ HÀNG CỦA TÀI KHOẢN SAU KHI ĐẶT HÀNG
              db.query(
                "DELETE FROM gio_hang WHERE tai_khoan_id = ?",
                [user_id],
                (err, result) => {
                  if (err) {
                    console.error("Lỗi khi xóa giỏ hàng:", err);
                    return res
                      .status(500)
                      .send("Lỗi khi xóa giỏ hàng sau khi đặt hàng");
                  }
                  res.send({ success: true, order_id: orderId });
                }
              );
            })
            .catch((err) => {
              console.error("Lỗi thêm chi tiết:", err);
              res.status(500).send("Lỗi khi thêm chi tiết đơn hàng");
            });
        });
      }
    );
  },

  // Cập nhật đơn hàng
  update: (req, res) => {
    const data = req.body;
    const id = req.params.id;
    if (!id) {
      return res.status(400).send("Thiếu ID đơn hàng");
    }

    DonHang.update(data, id, (err, result) => {
      if (err) {
        console.error("Lỗi khi cập nhật đơn hàng:", err);
        return res.status(500).send("Lỗi khi cập nhật đơn hàng");
      }
      res.json(result);
    });
  },

  // Thêm phương thức mới vào controller
  getAllWithDetails: (req, res) => {
    // Lấy tất cả đơn hàng, thông tin khách hàng và chi tiết sản phẩm
    DonHang.getAllWithDetails((err, result) => {
      if (err) {
        console.error(
          "Lỗi khi lấy tất cả dữ liệu đơn hàng, khách hàng và chi tiết sản phẩm:",
          err
        );
        return res.status(500).send("Lỗi khi lấy dữ liệu");
      }
      res.json(result);
    });
  },

  // Xoá đơn hàng
  delete: (req, res) => {
    const id = req.params.id;
    if (!id) {
      return res.status(400).send("Thiếu ID đơn hàng");
    }

    DonHang.delete(id, (err, result) => {
      if (err) {
        console.error("Lỗi khi xóa đơn hàng:", err);
        return res.status(500).send("Lỗi khi xóa đơn hàng");
      }
      res.send({ success: true, message: "Đơn hàng đã được xóa" });
    });
  },
};
