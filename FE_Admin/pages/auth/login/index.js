import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Cookies from 'js-cookie';

const Login = () => {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const callbackUrl = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('callbackUrl') || '/' : '/';

    // 🔹 Kiểm tra nếu đã có token trong cookies thì tự động chuyển hướng
    useEffect(() => {
        const token = Cookies.get('token');
        console.log('🔹 Kiểm tra token trong Cookies:', token);

        if (token) {
            console.log('✅ Token hợp lệ, chuyển hướng về:', callbackUrl);
            router.replace(callbackUrl);
        }
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!username || !password) {
            setError('Vui lòng nhập đầy đủ thông tin');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await axios.post('http://localhost:3000/api/auth/login', { username, password });

            if (response.status === 200) {
                const { token } = response.data;
                if (!token) throw new Error('Token không hợp lệ');

                // 🔹 Lưu token vào Cookies thay vì localStorage
                Cookies.set('token', token, { expires: 1, path: '/' });

                console.log('🔹 Token đã lưu vào Cookies:', Cookies.get('token'));

                // ✅ Chuyển hướng về trang chính hoặc `callbackUrl`
                router.replace(callbackUrl);

                // 🔄 Reload lại trang để Middleware nhận diện token mới
                setTimeout(() => {
                    window.location.reload();
                }, 500);
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Đăng nhập thất bại');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-4">
            <h2 className="text-2xl font-semibold mb-4">Đăng Nhập</h2>
            <form onSubmit={handleLogin} className="max-w-md mx-auto p-4 border rounded shadow-md">
                <div className="mb-4">
                    <label className="block font-semibold mb-1">Tên người dùng:</label>
                    <input type="text" className="w-full p-2 border border-gray-300 rounded" value={username} onChange={(e) => setUsername(e.target.value)} required />
                </div>
                <div className="mb-4">
                    <label className="block font-semibold mb-1">Mật khẩu:</label>
                    <input type="password" className="w-full p-2 border border-gray-300 rounded" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                <button type="submit" className={`w-full p-2 bg-blue-500 text-white rounded ${loading ? 'opacity-50 cursor-not-allowed' : ''}`} disabled={loading}>
                    {loading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
                </button>
            </form>
        </div>
    );
};

export default Login;
