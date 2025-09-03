import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

export default function EmployeePage() {
    const [employees, setEmployees] = useState([]);
    const [employeeData, setEmployeeData] = useState({ id: null, name: '', email: '', phone: '', position: '' });
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/nhan_vien');
            setEmployees(response.data);
        } catch (error) {
            console.error('Lỗi khi tải dữ liệu:', error);
        }
    };

    const handleAddOrUpdateEmployee = async () => {
        if (!employeeData.name || !employeeData.email || !employeeData.phone || !employeeData.position) {
            alert('Vui lòng điền đầy đủ thông tin');
            return;
        }

        setLoading(true);
        try {
            if (isEditing) {
                await axios.put(`http://localhost:3000/api/nhan_vien/${employeeData.id}`, employeeData);
                setEmployees(employees.map((emp) => (emp.id === employeeData.id ? employeeData : emp)));
            } else {
                const response = await axios.post('http://localhost:3000/api/nhan_vien', employeeData);
                setEmployees([...employees, response.data]);
            }
            resetForm();
        } catch (error) {
            console.error('Lỗi khi thêm/cập nhật nhân viên:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditEmployee = (emp) => {
        setEmployeeData(emp);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDeleteEmployee = async (id) => {
        if (!confirm('Bạn có chắc chắn muốn xóa nhân viên này không?')) return;

        try {
            await axios.delete(`http://localhost:3000/api/nhan_vien/${id}`);
            setEmployees(employees.filter((emp) => emp.id !== id));
        } catch (error) {
            console.error('Lỗi khi xóa nhân viên:', error);
        }
    };

    const resetForm = () => {
        setEmployeeData({ id: null, name: '', email: '', phone: '', position: '' });
        setIsEditing(false);
        setShowModal(false);
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(employees);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'NhanVien');
        XLSX.writeFile(workbook, 'DanhSachNhanVien.xlsx');
    };

    // Tìm kiếm
    const filteredEmployees = employees.filter(
        (emp) =>
            emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.position.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Phân trang
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentEmployees = filteredEmployees.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Quản lý Nhân viên</h1>

            <div style={{ marginBottom: 16 }}>
                <input type="text" placeholder="Tìm kiếm nhân viên..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={styles.inputField} />
                <button onClick={exportToExcel} style={styles.exportButton}>
                    Xuất Excel
                </button>
                <button onClick={() => setShowModal(true)} style={styles.addButton}>
                    Thêm Nhân Viên
                </button>
            </div>

            {/* Modal Thêm / Sửa */}
            {showModal && (
                <div style={styles.modal}>
                    <h2 style={styles.modalTitle}>{isEditing ? 'Cập nhật nhân viên' : 'Thêm nhân viên'}</h2>
                    <input style={styles.inputField} type="text" placeholder="Tên" value={employeeData.name} onChange={(e) => setEmployeeData({ ...employeeData, name: e.target.value })} />
                    <input style={styles.inputField} type="email" placeholder="Email" value={employeeData.email} onChange={(e) => setEmployeeData({ ...employeeData, email: e.target.value })} />
                    <input style={styles.inputField} type="text" placeholder="Số điện thoại" value={employeeData.phone} onChange={(e) => setEmployeeData({ ...employeeData, phone: e.target.value })} />
                    <input style={styles.inputField} type="text" placeholder="Chức vụ" value={employeeData.position} onChange={(e) => setEmployeeData({ ...employeeData, position: e.target.value })} />

                    <button onClick={handleAddOrUpdateEmployee} disabled={loading} style={styles.submitButton}>
                        {loading ? 'Đang xử lý...' : isEditing ? 'Cập nhật' : 'Thêm'}
                    </button>
                    <button onClick={resetForm} style={styles.cancelButton}>
                        Hủy
                    </button>
                </div>
            )}

            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>ID</th>
                        <th style={styles.th}>Tên</th>
                        <th style={styles.th}>Email</th>
                        <th style={styles.th}>Điện thoại</th>
                        <th style={styles.th}>Chức vụ</th>
                        <th style={styles.th}>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {currentEmployees.map((emp) => (
                        <tr key={emp.id}>
                            <td style={styles.td}>{emp.id}</td>
                            <td style={styles.td}>{emp.name}</td>
                            <td style={styles.td}>{emp.email}</td>
                            <td style={styles.td}>{emp.phone}</td>
                            <td style={styles.td}>{emp.position}</td>
                            <td style={styles.td}>
                                <button onClick={() => handleEditEmployee(emp)} style={styles.editButton}>
                                    Sửa
                                </button>
                                <button onClick={() => handleDeleteEmployee(emp.id)} style={styles.deleteButton}>
                                    Xóa
                                </button>
                            </td>
                        </tr>
                    ))}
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
