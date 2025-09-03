import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StatisticalPage = () => {
    const [orders, setOrders] = useState([]);
    const [totalSold, setTotalSold] = useState(0);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [categoryFilter, setCategoryFilter] = useState('Tất cả');
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [sortOrder, setSortOrder] = useState(0);
    const [initialOrders, setInitialOrders] = useState([]);
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get('http://localhost:3000/api/don_hang/with-details');
                console.log('API Response:', response.data);
                const ordersData = response.data;
                const filteredOrders = ordersData.filter((order) => order.order_status === 'Đã xử lý');
                setOrders(filteredOrders);
                setInitialOrders(filteredOrders); // Lưu danh sách đơn hàng ban đầu
                setTotalSold(filteredOrders.reduce((acc, order) => acc + (order.quantity || 0), 0));
                setTotalRevenue(filteredOrders.reduce((acc, order) => acc + parseFloat(order.total_price || 0), 0));
            } catch (error) {
                console.error('Lỗi khi tải dữ liệu:', error);
            }
        };
        fetchData();
    }, []);

    const handleSearch = () => {
        const filtered = orders.filter((order) => order.product_name?.toLowerCase().includes(searchTerm.toLowerCase()) || order.order_id.toString().includes(searchTerm));
        setOrders(filtered);
    };

    const handleCategoryFilter = (e) => {
        setCategoryFilter(e.target.value);
        const filtered = orders.filter((order) => e.target.value === 'Tất cả' || order.category === e.target.value);
        setOrders(filtered);
    };

    const handleDateFilter = () => {
        const filtered = orders.filter((order) => {
            const orderDate = new Date(order.order_created_at); // Chuyển đổi chuỗi ngày thành đối tượng Date
            const start = startDate ? new Date(startDate) : null; // Nếu có ngày bắt đầu, chuyển thành đối tượng Date
            const end = endDate ? new Date(endDate) : null; // Nếu có ngày kết thúc, chuyển thành đối tượng Date
            return (!start || orderDate >= start) && (!end || orderDate <= end); // Kiểm tra nếu ngày đơn hàng nằm trong phạm vi
        });
        setOrders(filtered); // Cập nhật lại dữ liệu đơn hàng đã lọc
    };

    const handleSort = (order) => {
        if (order === 0) {
            // Nếu là nút reset, khôi phục lại danh sách đơn hàng ban đầu
            setOrders(initialOrders);
            return;
        }

        setSortOrder(order);
        const sorted = [...orders].sort((a, b) => {
            const revenueA = parseFloat(a.total_price) || 0;
            const revenueB = parseFloat(b.total_price) || 0;
            if (order === 1) return revenueA - revenueB;
            if (order === 2) return revenueB - revenueA;
            return 0;
        });
        setOrders(sorted);
    };

    useEffect(() => {
        const filtered = orders.filter((order) => order.order_status === 'Đã xử lý');
        setTotalSold(filtered.reduce((acc, order) => acc + (order.quantity || 0), 0));
        setTotalRevenue(filtered.reduce((acc, order) => acc + parseFloat(order.total_price || 0), 0));
    }, [orders]);

    return (
        <div className="section active">
            <div className="admin-control">
                <div className="admin-control-left"></div>
                <div className="admin-control-center">
                    <form
                        className="form-search"
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSearch();
                        }}
                    >
                        <span className="search-btn">
                            <i className="fa-solid fa-magnifying-glass"></i>
                        </span>
                        <input
                            id="form-search-tk"
                            type="text"
                            className="form-search-input"
                            placeholder="Tìm kiếm theo tên món ..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                handleSearch(); // Gọi hàm tìm kiếm mỗi khi giá trị thay đổi
                            }}
                        />
                    </form>
                </div>
                <div className="admin-control-right">
                    <form className="fillter-date">
                        <div>
                            <label htmlFor="time-start">Từ</label>
                            <input
                                type="date"
                                className="form-control-date"
                                id="time-start-tk"
                                onChange={(e) => {
                                    setStartDate(e.target.value);
                                    handleDateFilter(); // Gọi hàm lọc lại khi ngày bắt đầu thay đổi
                                }}
                                value={startDate} // Đảm bảo ngày bắt đầu luôn đồng bộ với state
                            />
                        </div>
                        <div>
                            <label htmlFor="time-end">Đến</label>
                            <input
                                type="date"
                                className="form-control-date"
                                id="time-end-tk"
                                onChange={(e) => {
                                    setEndDate(e.target.value);
                                    handleDateFilter(); // Gọi hàm lọc lại khi ngày kết thúc thay đổi
                                }}
                                value={endDate} // Đảm bảo ngày kết thúc luôn đồng bộ với state
                            />
                        </div>
                    </form>

                    <button className="btn-reset-order" onClick={() => handleSort(1)}>
                        <i className="fa-solid fa-arrow-up-short-wide"></i>
                    </button>
                    <button className="btn-reset-order" onClick={() => handleSort(2)}>
                        <i className="fa-solid fa-arrow-down-wide-short"></i>
                    </button>
                    <button className="btn-reset-order" onClick={() => handleSort(0)}>
                        <i className="fa-solid fa-arrow-rotate-right"></i>
                    </button>
                </div>
            </div>

            <div className="order-statistical" id="order-statistical">
                <div className="order-statistical-item">
                    <div className="order-statistical-item-content">
                        <p className="order-statistical-item-content-desc">Số đơn hàng</p>
                        <h4 className="order-statistical-item-content-h" id="quantity-product">
                            {orders.length}
                            <i className="fa-solid fa-salad"></i>
                        </h4>
                    </div>
                </div>
                <div className="order-statistical-item">
                    <div className="order-statistical-item-content">
                        <p className="order-statistical-item-content-desc">Số lượng bán ra</p>
                        <h4 className="order-statistical-item-content-h" id="quantity-order">
                            {totalSold}
                        </h4>
                    </div>
                </div>
                <div className="order-statistical-item">
                    <div className="order-statistical-item-content">
                        <p className="order-statistical-item-content-desc">Doanh thu</p>
                        <h4 className="order-statistical-item-content-h" id="quantity-sale">
                            {totalRevenue.toLocaleString()}₫
                        </h4>
                    </div>
                </div>
            </div>

            <div className="table">
                <table width="100%">
                    <thead>
                        <tr>
                            <td>STT</td>

                            <td>Tên món</td>
                            <td>Số lượng bán</td>
                            <td>Doanh thu</td>
                        </tr>
                    </thead>
                    <tbody id="showTk">
                        {orders.map((order, index) => (
                            <tr key={`${order.order_id}-${index}`}>
                                <td>{index + 1}</td>

                                <td>{order.product_name || 'N/A'}</td>
                                <td>{order.quantity || 0}</td>
                                <td>{parseFloat(order.total_price).toLocaleString()}₫</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StatisticalPage;
