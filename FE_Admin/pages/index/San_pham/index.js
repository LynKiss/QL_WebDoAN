import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx'; // Thêm thư viện xlsx

export default function ProductPage() {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [paginatedProducts, setPaginatedProducts] = useState([]);
    const [categories, setCategories] = useState([]); // Lưu danh sách danh mục
    const [statuses, setStatuses] = useState([]); // Lưu danh sách trạng thái
    const [productForm, setProductForm] = useState({
        id: null,
        name: '',
        category_id: '',
        price: '',
        stock: '',
        status_id: '',
        description: '',
        image_url: null,
        previewImage: ''
    });
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
    // Thêm các trạng thái phân trang
    const [currentPage, setCurrentPage] = useState(1); // Trang hiện tại
    const [productsPerPage, setProductsPerPage] = useState(8); // Số sản phẩm mỗi trang

    useEffect(() => {
        fetchProducts();
        fetchCategories();
        fetchStatuses();
    }, []);
    useEffect(() => {
        paginateProducts(); // Gọi hàm phân trang khi filteredProducts hoặc currentPage thay đổi
    }, [filteredProducts, currentPage]);

    useEffect(() => {
        setFilteredProducts(products.filter((product) => product.name && product.name.toLowerCase().includes(searchQuery.toLowerCase())));
    }, [searchQuery, products]);

    const fetchProducts = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/san_pham');
            if (response.status === 200) {
                setProducts(response.data);
                setFilteredProducts(response.data);
                paginateProducts(response.data, currentPage); // Phân trang ngay khi lấy dữ liệu
            }
        } catch (error) {
            alert(`Lỗi khi tải dữ liệu: ${error.message}`);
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
    // Hàm phân trang
    const paginateProducts = (data = filteredProducts, page = currentPage) => {
        const startIndex = (page - 1) * productsPerPage;
        const endIndex = startIndex + productsPerPage;
        setPaginatedProducts(data.slice(startIndex, endIndex));
    };

    // Hàm xử lý chuyển trang
    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        paginateProducts(filteredProducts, pageNumber);
    };
    const fetchCategories = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/danh_muc'); // Thay API cho danh mục
            if (response.status === 200) {
                setCategories(response.data);
            }
        } catch (error) {
            alert(`Lỗi khi tải danh mục: ${error.message}`);
        }
    };

    const fetchStatuses = async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/trang_thai_san_pham'); // Thay API cho trạng thái
            if (response.status === 200) {
                setStatuses(response.data);
            }
        } catch (error) {
            alert(`Lỗi khi tải trạng thái: ${error.message}`);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProductForm({
            ...productForm,
            [name]: value
        });
    };
    const handleImageChange = (e) => {
        const file = e.target.files[0]; // Lấy file từ input
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setProductForm((prevState) => ({
                ...prevState,
                imageFile: file, // Lưu file thực sự vào imageFile
                previewImage: reader.result // Để xem trước ảnh
            }));
        };
        reader.readAsDataURL(file); // Đọc tệp dưới dạng base64
    };

    const handleImageUpload = async () => {
        const selectedImage = productForm.imageFile;
        if (!selectedImage) {
            console.error('Chưa chọn ảnh');
            return null;
        }

        const formData = new FormData();
        formData.append('image', selectedImage);

        try {
            const response = await axios.post('http://localhost:3000/api/san_pham/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.status === 200 && response.data.imageUrl) {
                console.log('Image uploaded successfully:', response.data.imageUrl);
                return response.data.imageUrl;
            }

            return null;
        } catch (error) {
            console.error('Error uploading image:', error);
            return null;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (!productForm.name || !productForm.category_id || !productForm.price || !productForm.stock || !productForm.status_id) {
            alert('Vui lòng điền đầy đủ thông tin');
            setLoading(false);
            return;
        }

        try {
            let imageUrl = productForm.image_url; // Lấy URL ảnh hiện tại

            // Nếu có ảnh mới và chưa có URL, tiến hành upload ảnh trước
            if (productForm.imageFile && productForm.imageFile instanceof File) {
                imageUrl = await handleImageUpload();
                if (!imageUrl) {
                    alert('Lỗi khi upload ảnh!');
                    setLoading(false);
                    return;
                }
            }

            // Chuẩn bị dữ liệu gửi lên API
            const formattedData = {
                ...productForm,
                category_id: Number(productForm.category_id),
                price: parseFloat(productForm.price),
                stock: Number(productForm.stock),
                status_id: Number(productForm.status_id),
                image_url: imageUrl // Chắc chắn image_url không rỗng
            };

            console.log('Dữ liệu gửi lên API:', formattedData);

            let response;
            if (formattedData.id) {
                response = await axios.put(`http://localhost:3000/api/san_pham/${formattedData.id}`, formattedData);
            } else {
                response = await axios.post('http://localhost:3000/api/san_pham', formattedData);
            }

            if (response.status === 200) {
                console.log('Sản phẩm đã được lưu:', response.data);
            }

            setLoading(false);
            closeModal();
        } catch (error) {
            setLoading(false);
            console.error('Lỗi khi thêm sản phẩm:', error);
            alert(`Lỗi khi thêm sản phẩm: ${error.message}`);
        }
    };

    const handleEdit = (product) => {
        setProductForm({ ...product, image_url: null, previewImage: product.image });
        setIsModalOpen(true);
    };

    const handleViewDescription = (product) => {
        setProductForm({ ...product });
        setIsDescriptionModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Bạn có chắc chắn muốn xóa sản phẩm này không?')) return;
        try {
            const response = await axios.delete(`http://localhost:3000/api/san_pham/${id}`);
            if (response.status === 200) {
                setProducts(products.filter((p) => p.id !== id));
                setFilteredProducts(filteredProducts.filter((p) => p.id !== id));
            }
        } catch (error) {
            console.error('Error details:', error.response || error);
            alert(`Lỗi khi xóa: ${error.message}`);
        }
    };

    const openModal = () => {
        setProductForm({
            id: null,
            name: '',
            category_id: '',
            price: '',
            stock: '',
            status_id: '',
            description: '',
            image_url: null,
            previewImage: ''
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsDescriptionModalOpen(false);
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const handleSortChange = (e) => {
        const [key, direction] = e.target.value.split('-');
        setSortConfig({ key, direction });

        const sortedProducts = [...filteredProducts].sort((a, b) => {
            if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
            if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
            return 0;
        });

        setFilteredProducts(sortedProducts);
    };
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage); // Tính số trang
    return (
        <div style={styles.container}>
            <h1 style={styles.title}>Quản lý Sản phẩm</h1>

            <div style={styles.buttonsContainer}>
                <div style={styles.sortContainer}>
                    <select value={`${sortConfig.key}-${sortConfig.direction}`} onChange={handleSortChange} style={styles.sortSelect}>
                        <option value="name-asc">Tên (A-Z)</option>
                        <option value="name-desc">Tên (Z-A)</option>
                        <option value="price-asc">Giá (Tăng dần)</option>
                        <option value="price-desc">Giá (Giảm dần)</option>
                        <option value="stock-asc">Tồn kho (Tăng dần)</option>
                        <option value="stock-desc">Tồn kho (Giảm dần)</option>
                    </select>
                </div>

                <div style={styles.searchContainer}>
                    <input type="text" placeholder="Tìm kiếm sản phẩm..." value={searchQuery} onChange={handleSearchChange} style={styles.searchInput} />
                </div>

                <button onClick={openModal} style={styles.addButton}>
                    Thêm sản phẩm
                </button>
                <button onClick={handleExportExcel} style={{ ...styles.addButton, backgroundColor: '#2196F3', marginLeft: '22px' }}>
                    Xuất Excel
                </button>
            </div>

            <table style={styles.table}>
                <thead>
                    <tr>
                        <th style={styles.th}>ID</th>
                        <th style={styles.th}>Tên</th>
                        <th style={styles.th}>Danh mục</th>
                        <th style={styles.th}>Giá</th>
                        <th style={styles.th}>Tồn kho</th>
                        <th style={styles.th}>Trạng thái</th>
                        <th style={styles.th}>Ảnh</th>
                        <th style={styles.th}>Mô tả</th>
                        <th style={styles.th}>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedProducts.map((product) => (
                        <tr key={product.id}>
                            <td style={styles.td}>{product.id}</td>
                            <td style={styles.td}>{product.name}</td>
                            <td style={styles.td}>{categories.find((cat) => cat.id === product.category_id)?.name || 'Chưa có'}</td>
                            <td style={styles.td}>{product.price}</td>
                            <td style={styles.td}>{product.stock}</td>
                            <td style={styles.td}>{statuses.find((status) => status.id === product.status_id)?.status_name || 'Chưa có'}</td>
                            <td style={styles.td}>
                                <img src={'http://localhost:3000' + product.image_url} alt={product.name} style={styles.productImage} />
                            </td>
                            <td style={styles.td}>
                                <button onClick={() => handleViewDescription(product)} style={styles.viewDescriptionButton}>
                                    Xem mô tả
                                </button>
                            </td>
                            <td style={styles.td}>
                                <button onClick={() => handleEdit(product)} style={styles.editButton}>
                                    Sửa
                                </button>
                                <button onClick={() => handleDelete(product.id)} style={styles.deleteButton}>
                                    Xóa
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div style={styles.pagination}>
                {Array.from({ length: totalPages }, (_, index) => {
                    const pageNum = index + 1;
                    const isActive = pageNum === currentPage;
                    return (
                        <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            style={{
                                ...styles.pageButton,
                                backgroundColor: isActive ? '#4CAF50' : '#fff',
                                color: isActive ? 'white' : 'black',
                                fontWeight: isActive ? 'bold' : 'normal'
                            }}
                        >
                            {pageNum}
                        </button>
                    );
                })}
            </div>
            {isModalOpen && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modal}>
                        <span onClick={closeModal} style={styles.closeButtonX}>
                            X
                        </span>
                        <h2>{productForm.id ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm'}</h2>
                        <form onSubmit={handleSubmit} style={styles.form}>
                            <input type="text" name="name" value={productForm.name} onChange={handleInputChange} placeholder="Tên sản phẩm" required style={styles.input} />
                            <select name="category_id" value={productForm.category_id} onChange={handleInputChange} required style={styles.input}>
                                <option value="">Chọn danh mục</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            <input type="number" name="price" value={productForm.price} onChange={handleInputChange} placeholder="Giá sản phẩm" required style={styles.input} />
                            <input type="number" name="stock" value={productForm.stock} onChange={handleInputChange} placeholder="Số lượng sản phẩm" required style={styles.input} />
                            <select name="status_id" value={productForm.status_id} onChange={handleInputChange} required style={styles.input}>
                                <option value="">Chọn trạng thái</option>
                                {statuses.map((status) => (
                                    <option key={status.id} value={status.id}>
                                        {status.status_name}
                                    </option>
                                ))}
                            </select>
                            <textarea name="description" value={productForm.description} onChange={handleInputChange} placeholder="Mô tả" required style={styles.input}></textarea>
                            <input type="file" name="image_url" onChange={handleImageChange} style={styles.input} />
                            {productForm.previewImagea && (
                                <div style={styles.previewImagea}>
                                    <img src={productForm.previewImagea} alt="Preview" style={styles.previewImageContent} />
                                </div>
                            )}
                            <button type="submit" disabled={loading} style={styles.submitButton}>
                                {loading ? 'Đang lưu...' : 'Lưu'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {isDescriptionModalOpen && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modal}>
                        <span onClick={closeModal} style={styles.closeButtonX}>
                            X
                        </span>
                        <h2 style={{ margin: '4px 1px' }}>{productForm.name}</h2>
                        <p>{productForm.description}</p>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    pageButton: {
        margin: '0 5px',
        padding: '5px 10px',
        border: '1px solid #ccc',
        borderRadius: '4px',
        cursor: 'pointer',
        backgroundColor: '#fff',
        fontSize: '14px'
    },
    pagination: {
        display: 'flex',
        justifyContent: 'center',
        marginTop: '20px'
    },
    closeButtonX: {
        display: 'flex',
        justifyContent: 'end',
        cursor: 'pointer'
    },
    viewDescriptionButton: {
        backgroundColor: 'orange',
        color: 'white',
        border: 'none',
        padding: '5px 10px',
        borderRadius: '5px',
        cursor: 'pointer'
    },
    container: {
        padding: '20px',
        backgroundColor: '#f9f9f9',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)' // giữ bóng cho container
    },
    title: {
        fontSize: '24px',
        marginBottom: '16px',
        color: '#333'
    },
    buttonsContainer: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '20px', // Tăng khoảng cách giữa các nút
        marginBottom: '20px',
        alignItems: 'center'
    },
    sortContainer: {
        width: '100%',
        maxWidth: '110px'
    },
    sortSelect: {
        padding: '8px 16px',
        fontSize: '16px',
        borderRadius: '4px',
        border: '1px solid #ddd',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' // hiệu ứng bóng nhẹ cho dropdown
    },
    searchContainer: {
        width: '100%',
        maxWidth: '300px'
    },
    searchInput: {
        padding: '8px 16px',
        fontSize: '16px',
        width: '100%',
        borderRadius: '4px',
        border: '1px solid #ddd',
        marginLeft: '140px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' // bóng nhẹ cho input tìm kiếm
    },
    addButton: {
        padding: '8px 16px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '10px', // Giảm bớt khoảng cách margin phải cho nút thêm
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', // bóng cho nút thêm sản phẩm
        transition: 'background-color 0.3s, transform 0.3s' // hiệu ứng hover
    },
    addButtonHover: {
        backgroundColor: '#45a049',
        transform: 'scale(1.05)' // phóng to khi hover
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        border: '1px solid #ddd'
    },
    th: {
        border: '1px solid #ddd',
        padding: '12px',
        textAlign: 'center',
        backgroundColor: '#f4f4f4',
        fontWeight: 'bold',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' // bóng cho tiêu đề bảng
    },
    td: {
        border: '1px solid #ddd',
        padding: '12px',
        textAlign: 'center',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)' // bóng nhẹ cho dữ liệu bảng
    },
    productImage: {
        width: '50px',
        height: '50px',
        objectFit: 'cover',
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' // bóng cho ảnh sản phẩm
    },
    editButton: {
        backgroundColor: '#ffc107',
        color: 'white',
        padding: '6px 12px',
        borderRadius: '4px',
        marginRight: '10px', // Tăng khoảng cách giữa các nút
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        transition: 'background-color 0.3s, transform 0.3s' // hiệu ứng hover
    },
    editButtonHover: {
        backgroundColor: '#e0a800',
        transform: 'scale(1.05)' // phóng to khi hover
    },
    deleteButton: {
        backgroundColor: '#f44336',
        color: 'white',
        padding: '6px 12px',
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', // bóng cho nút xóa
        transition: 'background-color 0.3s, transform 0.3s' // hiệu ứng hover
    },
    deleteButtonHover: {
        backgroundColor: '#e53935',
        transform: 'scale(1.05)' // phóng to khi hover
    },
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },
    modal: {
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '8px',
        width: '500px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        position: 'relative' // Thêm vị trí để căn chỉnh nút "X"
    },
    closeButton: {
        position: 'absolute',
        top: '10px',
        right: '10px',
        padding: '10px 20px',
        backgroundColor: '#f44336',
        color: 'white',
        border: 'none',
        borderRadius: '50%',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        fontSize: '18px',
        width: '30px',
        height: '30px',
        textAlign: 'center',
        lineHeight: '30px',
        borderRadius: '50%',
        transition: 'background-color 0.3s' // hiệu ứng hover
    },
    closeButtonHover: {
        backgroundColor: '#e53935' // đổi màu khi hover
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    },
    input: {
        padding: '10px',
        borderRadius: '4px',
        border: '1px solid #ddd',
        fontSize: '16px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' // bóng cho input trong modal
    },
    previewImagea: {
        display: 'block',
        width: '150px',
        height: '150px',
        objectFit: 'cover',
        marginTop: '12px',
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' // bóng cho ảnh preview
    },
    previewImageContent: {
        width: '150px', // Đặt kích thước cố định cho ảnh xem trước
        height: '150px', // Đặt kích thước cố định cho ảnh xem trước
        objectFit: 'cover', // Đảm bảo ảnh không bị méo và lấp đầy kích thước đã cho
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
    },
    buttons: {
        display: 'flex',
        gap: '10px'
    },
    submitButton: {
        padding: '10px 20px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        transition: 'background-color 0.3s, transform 0.3s'
    },
    submitButtonHover: {
        backgroundColor: '#45a049',
        transform: 'scale(1.05)' // phóng to khi hover
    }
};
