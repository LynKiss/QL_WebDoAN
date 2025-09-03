import { useState, useEffect } from 'react';
import axios from 'axios';

export default function EmployeePage() {
    const [employees, setEmployees] = useState([]);
    const [employeeData, setEmployeeData] = useState({ id: null, name: '', email: '', phone: '', position: '' });
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [showModal, setShowModal] = useState(false);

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
                // Cập nhật nhân viên
                await axios.put(`http://localhost:3000/api/nhan_vien/${employeeData.id}`, employeeData);
                setEmployees(employees.map((emp) => (emp.id === employeeData.id ? employeeData : emp)));
            } else {
                // Thêm nhân viên mới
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

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Quản lý Nhân viên</h1>
            <button className="bg-green-500 text-white p-2 rounded mb-4" onClick={() => setShowModal(true)}>
                Thêm Nhân Viên
            </button>

            {/* Form thêm/sửa nhân viên */}
            {showModal && (
                <div className="mb-4 p-4 border rounded">
                    <h2 className="text-xl font-semibold">{isEditing ? 'Cập nhật nhân viên' : 'Thêm nhân viên'}</h2>
                    <input className="border p-2 m-2 w-full" type="text" placeholder="Tên" value={employeeData.name} onChange={(e) => setEmployeeData({ ...employeeData, name: e.target.value })} />
                    <input className="border p-2 m-2 w-full" type="email" placeholder="Email" value={employeeData.email} onChange={(e) => setEmployeeData({ ...employeeData, email: e.target.value })} />
                    <input className="border p-2 m-2 w-full" type="text" placeholder="Số điện thoại" value={employeeData.phone} onChange={(e) => setEmployeeData({ ...employeeData, phone: e.target.value })} />
                    <input className="border p-2 m-2 w-full" type="text" placeholder="Chức vụ" value={employeeData.position} onChange={(e) => setEmployeeData({ ...employeeData, position: e.target.value })} />

                    <button className={`bg-blue-500 text-white p-2 rounded mr-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`} onClick={handleAddOrUpdateEmployee} disabled={loading}>
                        {loading ? 'Đang xử lý...' : isEditing ? 'Cập nhật' : 'Thêm'}
                    </button>

                    <button className="bg-gray-500 text-white p-2 rounded" onClick={resetForm}>
                        Hủy
                    </button>
                </div>
            )}

            {/* Danh sách nhân viên */}
            <table className="w-full border-collapse border border-gray-300">
                <thead>
                    <tr className="bg-gray-100">
                        <th className="border p-2">ID</th>
                        <th className="border p-2">Tên</th>
                        <th className="border p-2">Email</th>
                        <th className="border p-2">Điện thoại</th>
                        <th className="border p-2">Chức vụ</th>
                        <th className="border p-2">Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {employees.map((emp, index) => (
                        <tr key={`${emp.id}-${index}`} className="border">
                            <td className="border p-2">{emp.id}</td>
                            <td className="border p-2">{emp.name}</td>
                            <td className="border p-2">{emp.email}</td>
                            <td className="border p-2">{emp.phone}</td>
                            <td className="border p-2">{emp.position}</td>
                            <td className="border p-2">
                                <button className="bg-yellow-500 text-white p-1 rounded mr-2 hover:bg-yellow-700 transition" onClick={() => handleEditEmployee(emp)}>
                                    Sửa
                                </button>
                                <button className="bg-red-500 text-white p-1 rounded hover:bg-red-700 transition" onClick={() => handleDeleteEmployee(emp.id)}>
                                    Xóa
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
