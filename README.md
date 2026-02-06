# PTIT Edu - Hệ thống Quản lý Đào tạo

Dự án Fullstack quản lý sinh viên và tín chỉ, bao gồm Frontend (ReactJS) và Backend (Node.js/Express).

## Cấu trúc Dự án

Dự án được chia thành 2 phần chính:
- **`client/`**: Mã nguồn Frontend (Giao diện người dùng).
- **`server/`**: Mã nguồn Backend (API và Cơ sở dữ liệu).

## Yêu cầu Hệ thống

- [Node.js](https://nodejs.org/) (Khuyên dùng bản LTS mới nhất).

## Cài đặt

Trước khi chạy dự án, bạn cần cài đặt các thư viện cần thiết. Tại thư mục gốc của dự án, chạy lệnh:

```bash
npm run install:all
```

*(Lệnh này sẽ tự động cài đặt `node_modules` cho cả thư mục gốc, thư mục `client` và `server`)*

## Hướng dẫn Chạy

Để khởi động toàn bộ hệ thống (cả Client và Server cùng lúc), tại thư mục gốc chạy lệnh:

```bash
npm start
```

Sau khi khởi động thành công:
- **Frontend** sẽ chạy tại: [http://localhost:5173](http://localhost:5173)
- **Backend API** sẽ chạy tại: [http://localhost:3000](http://localhost:3000)

## Hướng dẫn Phát triển

Nếu bạn muốn chạy riêng lẻ từng phần:

- **Chỉ chạy Backend**:
  ```bash
  npm run server
  ```
- **Chỉ chạy Frontend**:
  ```bash
  npm run client
  ```

## Thông tin thêm

- **Cơ sở dữ liệu**: SQLite (nằm tại `server/database/csdl.db`).
- **Tài khoản mặc định**: (Nếu có)
