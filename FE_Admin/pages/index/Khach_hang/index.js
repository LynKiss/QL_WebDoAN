import React, { useEffect, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const CustomerPage = () => {
    const [customers, setCustomers] = useState([]);
    const [newCustomer, setNewCustomer] = useState({
        name: '',
        email: '',
        phone: '',
        address: ''
    });
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState('asc');

    // Phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/khach_hang');
            setCustomers(res.data);
        } catch (err) {
            console.error('Lỗi khi lấy danh sách khách hàng:', err);
        }
    };

    const handleChange = (e) => {
        setNewCustomer({ ...newCustomer, [e.target.name]: e.target.value });
    };

    const handleSubmit = async () => {
        try {
            if (editingCustomer) {
                await axios.put(`http://localhost:3000/api/khach_hang/${editingCustomer.id}`, newCustomer);
            } else {
                await axios.post('http://localhost:3000/api/khach_hang', newCustomer);
            }
            fetchCustomers();
            setModalOpen(false);
            setNewCustomer({ name: '', email: '', phone: '', address: '' });
            setEditingCustomer(null);
        } catch (err) {
            console.error('Lỗi khi lưu khách hàng:', err);
        }
    };

    const handleEdit = (customer) => {
        setEditingCustomer(customer);
        setNewCustomer({
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            address: customer.address
        });
        setModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Bạn có chắc muốn xoá khách hàng này?')) {
            try {
                await axios.delete(`http://localhost:3000/api/khach_hang/${id}`);
                fetchCustomers();
            } catch (err) {
                console.error('Lỗi khi xoá khách hàng:', err);
            }
        }
    };

    const exportToExcel = () => {
        const dataToExport = customers.map((c) => ({
            Tên: c.name,
            Email: c.email,
            SĐT: c.phone,
            'Địa chỉ': c.address,
            'Ngày tạo': new Date(c.created_at).toLocaleDateString()
        }));
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'KhachHang');
        const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(data, 'DanhSachKhachHang.xlsx');
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const filteredCustomers = customers.filter((customer) => {
        return (
            (customer.name && customer.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (customer.email && customer.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (customer.phone && customer.phone.includes(searchQuery)) ||
            (customer.address && customer.address.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    });

    const sortedCustomers = filteredCustomers.sort((a, b) => {
        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    const totalPages = Math.ceil(sortedCustomers.length / itemsPerPage);
    const currentCustomers = sortedCustomers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Quản lý khách hàng</h1>

            <div style={styles.topBar}>
                <div style={styles.searchBar}>
                    <input type="text" placeholder="Tìm kiếm khách hàng" value={searchQuery} onChange={handleSearchChange} style={styles.searchInput} />
                </div>
                <button onClick={exportToExcel} style={{ ...styles.addButton, backgroundColor: '#2196F3' }}>
                    Xuất Excel
                </button>
                <button
                    onClick={() => {
                        setModalOpen(true);
                        setEditingCustomer(null);
                    }}
                    style={styles.addButton}
                >
                    Thêm khách hàng
                </button>
            </div>

            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.tableCella}>ID</th>
                        <th style={styles.tableCella}>Tên</th>
                        <th style={styles.tableCella}>Email</th>
                        <th style={styles.tableCella}>SĐT</th>
                        <th style={styles.tableCella}>Địa chỉ</th>
                        <th style={styles.tableCella}>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {currentCustomers.map((c) => (
                        <tr key={c.id} style={{ backgroundColor: 'rgb(249, 249, 249);' }}>
                            <td style={styles.tableCell}>{c.id}</td>
                            <td style={styles.tableCell}>{c.name}</td>
                            <td style={styles.tableCell}>{c.email}</td>
                            <td style={styles.tableCell}>{c.phone}</td>
                            <td style={styles.tableCell}>{c.address}</td>
                            <td style={styles.tableCell}>
                                <button onClick={() => handleDelete(c.id)} style={styles.deleteButton}>
                                    Xoá
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Phân trang */}
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
                {Array.from({ length: totalPages }, (_, i) => (
                    <button
                        key={i + 1}
                        onClick={() => handlePageChange(i + 1)}
                        style={{
                            margin: '0 4px',
                            padding: '6px 12px',
                            backgroundColor: currentPage === i + 1 ? '#4CAF50' : '#e0e0e0',
                            color: currentPage === i + 1 ? 'white' : 'black',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>

            {modalOpen && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modal}>
                        <h2>{editingCustomer ? 'Chỉnh sửa khách hàng' : 'Thêm khách hàng'}</h2>
                        <input name="name" value={newCustomer.name} onChange={handleChange} placeholder="Tên" style={styles.input} />
                        <input name="email" value={newCustomer.email} onChange={handleChange} placeholder="Email" style={styles.input} />
                        <input name="phone" value={newCustomer.phone} onChange={handleChange} placeholder="SĐT" style={styles.input} />
                        <textarea name="address" value={newCustomer.address} onChange={handleChange} placeholder="Địa chỉ" style={styles.textarea} />
                        <div style={styles.modalActions}>
                            <button onClick={handleSubmit} style={styles.saveButton}>
                                Lưu
                            </button>
                            <button onClick={() => setModalOpen(false)} style={styles.cancelButton}>
                                Huỷ
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        padding: '20px',
        backgroundColor: 'rgb(249, 249, 249)',
        margin: 'auto',
        boxShadow: 'rgba(0, 0, 0, 0.1) 0px 4px 6px'
    },
    title: {
        marginBottom: '20px',
        fontSize: '24px'
    },
    topBar: {
        display: 'flex',
        marginBottom: '10px',
        gap: '10px'
    },
    addButton: {
        padding: '8px 16px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
    },
    searchBar: {},
    searchInput: {
        padding: '8px',

        width: '100%',
        borderRadius: '4px',
        border: '1px solid #ccc'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',

        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        border: '1px solid #ccc'
    },
    tableCell: {
        border: '1px solid #ccc',
        padding: '12px',
        textAlign: 'center'
    },
    tableCella: {
        border: '1px solid #ccc',
        padding: '8px',
        textAlign: 'center',
        backgroundColor: 'rgb(244, 244, 244)'
    },
    editButton: {
        backgroundColor: '#FFC107',
        padding: '5px 10px',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '10px',
        border: 'none',
        color: 'white'
    },
    deleteButton: {
        backgroundColor: '#F44336',
        padding: '5px 10px',
        borderRadius: '4px',
        cursor: 'pointer',
        border: 'none',
        color: 'white'
    },
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
    },
    modal: {
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        width: '400px'
    },
    input: {
        width: '100%',
        padding: '8px',
        margin: '10px 0',
        borderRadius: '4px',
        border: '1px solid #ccc'
    },
    textarea: {
        width: '100%',
        padding: '8px',
        height: '80px',
        margin: '10px 0',
        borderRadius: '4px',
        border: '1px solid #ccc'
    },
    modalActions: {
        display: 'flex',
        justifyContent: 'space-between'
    },
    saveButton: {
        backgroundColor: '#4CAF50',
        padding: '8px 16px',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
    },
    cancelButton: {
        backgroundColor: '#F44336',
        padding: '8px 16px',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
    }
};

export default CustomerPage;
