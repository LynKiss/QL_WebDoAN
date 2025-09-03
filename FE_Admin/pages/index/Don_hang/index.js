import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import OrderDetailModal from '../Chi_tiet_DH/index.js';

export default function OrderPage() {
    const [orders, setOrders] = useState([]);
    const [orderData, setOrderData] = useState({
        id: null,
        orderId: '',
        customerName: '',
        productName: '',
        quantity: 0,
        totalPrice: 0,
        status: ''
    });
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/don_hang/with-details'); // Đảm bảo URL này đúng
            setOrders(response.data);
            console.log('Dữ liệu đơn hàng:', response.data); // Kiểm tra dữ liệu
        } catch (error) {
            console.error('Lỗi khi tải dữ liệu:', error);
        }
    };

    const handleAddOrUpdateOrder = async () => {
        if (!orderData.orderId || !orderData.customerName || !orderData.productName || !orderData.quantity || !orderData.totalPrice || !orderData.status) {
            alert('Vui lòng điền đầy đủ thông tin');
            return;
        }

        setLoading(true);
        try {
            if (isEditing) {
                await axios.put(`http://localhost:3000/api/don_hang/${orderData.id}`, orderData);
                setOrders(orders.map((order) => (order.id === orderData.id ? orderData : order)));
            } else {
                const response = await axios.post('http://localhost:3000/api/don_hang', orderData);
                setOrders([...orders, response.data]);
            }
            resetForm();
        } catch (error) {
            console.error('Lỗi khi thêm/cập nhật đơn hàng:', error);
        } finally {
            setLoading(false);
        }
    };
    const openOrderDetail = (orderGroup) => {
        console.log(orderGroup); // Kiểm tra cấu trúc của orderGroup

        // Kiểm tra nếu orderGroup có dữ liệu
        if (orderGroup && orderGroup.length > 0) {
            const {
                order_id,
                client_name,
                client_phone,
                client_address,
                note,
                total_price,
                delivery_type,
                delivery_time,
                order_created_at,
                order_status // Đảm bảo lấy order_status từ orderGroup[0]
            } = orderGroup[0]; // Truy cập phần tử đầu tiên trong mảng orderGroup

            // Lấy danh sách sản phẩm trong đơn hàng từ mảng orderGroup
            const items = orderGroup.map((row) => ({
                name: row.product_name,
                quantity: row.quantity,
                price: row.product_price,
                image: row.product_image_url,
                note: row.note
            }));

            // Cập nhật lại state với các dữ liệu đã lấy được
            setSelectedOrder({
                id: order_id,
                client_name,
                client_phone,
                client_address,
                note,
                total_price,
                delivery_type,
                delivery_time,
                order_created_at,
                order_status, // Đảm bảo rằng order_status được gán đúng
                items
            });
        } else {
            console.error('Không có đơn hàng nào trong orderGroup');
        }
    };

    const resetForm = () => {
        setOrderData({
            id: null,
            orderId: '',
            customerName: '',
            productName: '',
            quantity: 0,
            totalPrice: 0,
            status: ''
        });
        setIsEditing(false);
        setShowModal(false);
        setSelectedOrder(null);
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(orders);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'DonHang');
        XLSX.writeFile(workbook, 'DanhSachDonHang.xlsx');
    };

    // Tìm kiếm
    const filteredOrders = orders.filter(
        (order) =>
            (order.orderId?.toLowerCase() ?? '').includes(searchTerm.toLowerCase()) ||
            (order.customerName?.toLowerCase() ?? '').includes(searchTerm.toLowerCase()) ||
            (order.productName?.toLowerCase() ?? '').includes(searchTerm.toLowerCase()) ||
            (order.status?.toLowerCase() ?? '').includes(searchTerm.toLowerCase())
    );
    const uniqueOrders = Object.values(
        filteredOrders.reduce((acc, order) => {
            if (!acc[order.order_id]) {
                acc[order.order_id] = order;
            }
            return acc;
        }, {})
    );

    // Phân trang
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOrders = uniqueOrders.slice(indexOfFirstItem, indexOfLastItem);

    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

    const handleDetailOrder = (orderId) => {
        const parsedId = Number(orderId); // Đảm bảo kiểu số
        console.log('orderId:', orderId, 'Kiểu:', typeof orderId);

        // Gọi API từ backend để lấy chi tiết đơn hàng
        axios
            .get(`http://localhost:3000/api/don_hang/${parsedId}/with-details`)
            .then((response) => {
                const orderGroup = response.data; // Dữ liệu trả về từ API
                if (orderGroup.length > 0) {
                    openOrderDetail(orderGroup);
                    setShowModal(true);
                } else {
                    console.warn('Không tìm thấy đơn hàng có ID:', parsedId);
                }
            })
            .catch((error) => {
                console.error('Lỗi khi lấy chi tiết đơn hàng:', error);
            });
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedOrder(null);
        window.location.reload(); // Reload lại toàn bộ trang
    };

    const handleStatusChange = (orderId) => {
        // Implement status change logic here if needed
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Quản lý Đơn hàng</h1>

            <div style={{ marginBottom: 16 }}>
                <input type="text" placeholder="Tìm kiếm đơn hàng..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={styles.inputField} />
                <button onClick={exportToExcel} style={styles.exportButton}>
                    Xuất Excel
                </button>
                <button onClick={() => setShowModal(true)} style={styles.addButton}>
                    Thêm Đơn Hàng
                </button>
            </div>

            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>Mã đơn hàng</th>
                        <th style={styles.th}>Khách hàng</th>
                        <th style={styles.th}>Ngày đặt</th>

                        <th style={styles.th}>Tổng giá</th>
                        <th style={styles.th}>Trạng thái</th>
                        <th style={styles.th}>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {currentOrders.map((order, index) => {
                        // Chuyển đổi chuỗi ISO thành đối tượng Date
                        const orderDate = new Date(order.order_created_at);

                        // Định dạng ngày và giờ theo kiểu DD/MM/YYYY HH:mm
                        const formattedDate = orderDate.toLocaleString('vi-VN', {
                            weekday: 'short', // Tùy chọn ngày trong tuần
                            year: 'numeric', // Năm đầy đủ
                            month: 'numeric', // Tháng
                            day: 'numeric', // Ngày
                            hour: '2-digit', // Giờ
                            minute: '2-digit', // Phút
                            second: '2-digit' // Giây (nếu cần)
                        });

                        return (
                            <tr key={`${order.order_id}-${index}`}>
                                <td style={styles.td}>{order.order_id}</td>
                                <td style={styles.td}>{order.client_phone}</td>
                                <td style={styles.td}>{formattedDate}</td>

                                <td style={styles.td}>{order.total_price}</td>
                                <td style={styles.td}>{order.order_status}</td>
                                <td style={styles.td}>
                                    <button className="btn-detail" onClick={() => handleDetailOrder(order.order_id)}>
                                        Chi tiết
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            {/* Phân trang */}
            <div style={{ marginTop: 16, textAlign: 'center' }}>
                {Array.from({ length: totalPages }, (_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        style={{
                            margin: '0 5px',
                            padding: '6px 12px',
                            borderRadius: '4px',
                            border: '1px solid #ccc',
                            backgroundColor: currentPage === i + 1 ? '#4CAF50' : '#fff',
                            color: currentPage === i + 1 ? '#fff' : '#333',
                            cursor: 'pointer'
                        }}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>

            {showModal && selectedOrder && <OrderDetailModal order={selectedOrder} onClose={handleCloseModal} onStatusChange={handleStatusChange} />}
        </div>
    );
}

const styles = {
    container: { padding: '20px', backgroundColor: '#f9f9f9' },
    title: { fontSize: '24px', marginBottom: '16px', color: '#333' },
    inputField: {
        padding: '10px',
        borderRadius: '4px',
        border: '1px solid #ccc',
        marginRight: '10px'
    },
    addButton: {
        padding: '10px 20px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
    },
    exportButton: {
        padding: '10px 20px',
        backgroundColor: '#2196F3',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '10px'
    },
    modal: {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        width: '400px',
        zIndex: 10
    },
    modalTitle: { fontSize: '20px', marginBottom: '10px', color: '#333' },
    submitButton: {
        padding: '10px 20px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '10px'
    },
    cancelButton: {
        padding: '10px 20px',
        backgroundColor: '#f44336',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
    },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: '20px' },
    th: {
        padding: '12px',
        textAlign: 'center',
        backgroundColor: '#f4f4f4',
        border: '1px solid #ddd'
    },
    td: {
        padding: '12px',
        textAlign: 'center',
        border: '1px solid #ddd'
    },
    editButton: {
        backgroundColor: '#ffc107',
        color: 'white',
        padding: '6px 12px',
        borderRadius: '4px',
        cursor: 'pointer'
    },
    deleteButton: {
        backgroundColor: '#f44336',
        color: 'white',
        padding: '6px 12px',
        borderRadius: '4px',
        marginLeft: '5px',
        cursor: 'pointer'
    }
};
