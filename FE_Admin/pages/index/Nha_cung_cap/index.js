import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

export default function SupplierPage() {
    const [suppliers, setSuppliers] = useState([]);
    const [supplierData, setSupplierData] = useState({ id: null, name: '', contact_person: '', phone: '', address: '' });
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/nha_cung_cap');
            setSuppliers(response.data);
        } catch (error) {
            console.error('Lỗi khi tải dữ liệu:', error);
        }
    };

    const handleAddOrUpdateSupplier = async () => {
        if (!supplierData.name || !supplierData.contact_person || !supplierData.phone || !supplierData.address) {
            alert('Vui lòng điền đầy đủ thông tin');
            return;
        }

        setLoading(true);
        try {
            if (isEditing) {
                await axios.put(`http://localhost:3000/api/nha_cung_cap/${supplierData.id}`, supplierData);
                setSuppliers(suppliers.map((sup) => (sup.id === supplierData.id ? supplierData : sup)));
            } else {
                const response = await axios.post('http://localhost:3000/api/nha_cung_cap', supplierData);
                setSuppliers([...suppliers, response.data]);
            }
            resetForm();
        } catch (error) {
            console.error('Lỗi khi thêm/cập nhật nhà cung cấp:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditSupplier = (sup) => {
        setSupplierData(sup);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDeleteSupplier = async (id) => {
        if (!confirm('Bạn có chắc chắn muốn xóa nhà cung cấp này không?')) return;

        try {
            await axios.delete(`http://localhost:3000/api/nha_cung_cap/${id}`);
            setSuppliers(suppliers.filter((sup) => sup.id !== id));
        } catch (error) {
            console.error('Lỗi khi xóa nhà cung cấp:', error);
        }
    };

    const resetForm = () => {
        setSupplierData({ id: null, name: '', contact_person: '', phone: '', address: '' });
        setIsEditing(false);
        setShowModal(false);
    };

    // Tìm kiếm
    const filteredSuppliers = suppliers.filter(
        (sup) =>
            sup.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            sup.contact_person.toLowerCase().includes(searchTerm.toLowerCase()) ||
            sup.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
            sup.address.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Phân trang
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentSuppliers = filteredSuppliers.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(suppliers);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'NhaCungCap');
        XLSX.writeFile(workbook, 'DanhSachNhaCungCap.xlsx');
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Quản lý Nhà cung cấp</h1>

            <div style={{ marginBottom: 16 }}>
                <input type="text" placeholder="Tìm kiếm nhà cung cấp..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={styles.inputField} />
                <button onClick={() => setShowModal(true)} style={styles.addButton}>
                    Thêm Nhà cung cấp
                </button>
                <button onClick={exportToExcel} style={styles.exportButton}>
                    Xuất Excel
                </button>
            </div>

            {/* Modal Thêm / Sửa */}
            {showModal && (
                <div style={styles.modal}>
                    <h2 style={styles.modalTitle}>{isEditing ? 'Cập nhật nhà cung cấp' : 'Thêm nhà cung cấp'}</h2>
                    <input style={styles.inputField} type="text" placeholder="Tên nhà cung cấp" value={supplierData.name} onChange={(e) => setSupplierData({ ...supplierData, name: e.target.value })} />
                    <input style={styles.inputField} type="text" placeholder="Người liên hệ" value={supplierData.contact_person} onChange={(e) => setSupplierData({ ...supplierData, contact_person: e.target.value })} />
                    <input style={styles.inputField} type="text" placeholder="Số điện thoại" value={supplierData.phone} onChange={(e) => setSupplierData({ ...supplierData, phone: e.target.value })} />
                    <textarea style={styles.inputField} placeholder="Địa chỉ" value={supplierData.address} onChange={(e) => setSupplierData({ ...supplierData, address: e.target.value })} />
                    <button onClick={handleAddOrUpdateSupplier} disabled={loading} style={styles.submitButton}>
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
                        <th style={styles.th}>Tên nhà cung cấp</th>
                        <th style={styles.th}>Người liên hệ</th>
                        <th style={styles.th}>Điện thoại</th>
                        <th style={styles.th}>Địa chỉ</th>
                        <th style={styles.th}>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {currentSuppliers.map((sup) => (
                        <tr key={sup.id}>
                            <td style={styles.td}>{sup.id}</td>
                            <td style={styles.td}>{sup.name}</td>
                            <td style={styles.td}>{sup.contact_person}</td>
                            <td style={styles.td}>{sup.phone}</td>
                            <td style={styles.td}>{sup.address}</td>
                            <td style={styles.td}>
                                <button onClick={() => handleEditSupplier(sup)} style={styles.editButton}>
                                    Sửa
                                </button>
                                <button onClick={() => handleDeleteSupplier(sup.id)} style={styles.deleteButton}>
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
        marginRight: '10px',
        width: '300px'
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
        marginLeft: '10px'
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
