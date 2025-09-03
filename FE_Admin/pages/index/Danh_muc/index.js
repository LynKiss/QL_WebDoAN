import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx'; // Thêm thư viện xlsx

export default function CategoryPage() {
    const [categories, setCategories] = useState([]);
    const [categoryData, setCategoryData] = useState({ id: null, name: '', description: '' });
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Phân trang
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/danh_muc');
            setCategories(response.data);
        } catch (error) {
            console.error('Lỗi khi tải dữ liệu:', error);
        }
    };

    const handleAddOrUpdateCategory = async () => {
        if (!categoryData.name || !categoryData.description) {
            alert('Vui lòng điền đầy đủ thông tin');
            return;
        }

        setLoading(true);
        try {
            if (isEditing) {
                await axios.put(`http://localhost:3000/api/danh_muc/${categoryData.id}`, categoryData);
                setCategories(categories.map((cat) => (cat.id === categoryData.id ? categoryData : cat)));
            } else {
                const response = await axios.post('http://localhost:3000/api/danh_muc', categoryData);
                setCategories([...categories, response.data]);
            }
            resetForm();
        } catch (error) {
            console.error('Lỗi khi thêm/cập nhật danh mục:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditCategory = (cat) => {
        setCategoryData(cat);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDeleteCategory = async (id) => {
        if (!confirm('Bạn có chắc chắn muốn xóa danh mục này không?')) return;

        try {
            await axios.delete(`http://localhost:3000/api/danh_muc/${id}`);
            setCategories(categories.filter((cat) => cat.id !== id));
        } catch (error) {
            console.error('Lỗi khi xóa danh mục:', error);
        }
    };
    const handleExportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(
            filteredProducts.map((product) => ({
                ID: product.id,
                Tên: product.name,
                DanhMuc: categories.find((cat) => cat.id === product.category_id)?.name || 'Chưa có',
                Giá: product.price,
                TồnKho: product.stock,
                TrạngThái: statuses.find((status) => status.id === product.status_id)?.status_name || 'Chưa có'
            }))
        );
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sản phẩm');
        XLSX.writeFile(workbook, 'DanhSachSanPham.xlsx');
    };
    const resetForm = () => {
        setCategoryData({ id: null, name: '', description: '' });
        setIsEditing(false);
        setShowModal(false);
    };

    // Tìm kiếm
    const filteredCategories = categories.filter((cat) => cat.name.toLowerCase().includes(searchTerm.toLowerCase()) || cat.description.toLowerCase().includes(searchTerm.toLowerCase()));

    // Phân trang
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentCategories = filteredCategories.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Quản lý Danh mục</h1>

            <div style={{ marginBottom: 16 }}>
                <input type="text" placeholder="Tìm kiếm danh mục..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={styles.inputField} />
                <button onClick={() => setShowModal(true)} style={styles.addButton}>
                    Thêm Danh mục
                </button>
            </div>

            {/* Modal Thêm / Sửa */}
            {showModal && (
                <div style={styles.modal}>
                    <h2 style={styles.modalTitle}>{isEditing ? 'Cập nhật danh mục' : 'Thêm danh mục'}</h2>
                    <input style={styles.inputField} type="text" placeholder="Tên danh mục" value={categoryData.name} onChange={(e) => setCategoryData({ ...categoryData, name: e.target.value })} />
                    <textarea style={styles.inputField} placeholder="Mô tả" value={categoryData.description} onChange={(e) => setCategoryData({ ...categoryData, description: e.target.value })} />
                    <button onClick={handleAddOrUpdateCategory} disabled={loading} style={styles.submitButton}>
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
                        <th style={styles.th}>Tên danh mục</th>
                        <th style={styles.th}>Mô tả</th>
                        <th style={styles.th}>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {currentCategories.map((cat) => (
                        <tr key={cat.id}>
                            <td style={styles.td}>{cat.id}</td>
                            <td style={styles.td}>{cat.name}</td>
                            <td style={styles.td}>{cat.description}</td>
                            <td style={styles.td}>
                                <button onClick={() => handleEditCategory(cat)} style={styles.editButton}>
                                    Sửa
                                </button>
                                <button onClick={() => handleDeleteCategory(cat.id)} style={styles.deleteButton}>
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
        width: '300px',
        marginBottom: '10px'
    },
    addButton: {
        padding: '10px 20px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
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
