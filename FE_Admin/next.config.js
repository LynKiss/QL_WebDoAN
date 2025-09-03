module.exports = {
    reactStrictMode: true, // Bật chế độ nghiêm ngặt trong React
    swcMinify: true, // Sử dụng SWC để tối ưu hóa mã
    images: {
        domains: ['example.com'] // Cho phép tải ảnh từ một domain cụ thể
    },
    async redirects() {
        return [
            {
                source: '/old-page',
                destination: '/new-page',
                permanent: true
            }
        ];
    }
};
