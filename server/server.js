const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'database', 'csdl.db');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database Setup
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        initializeDatabase();
    }
});

function initializeDatabase() {
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');


    db.exec(schema, (err) => {
        if (err) {
            console.error('Error initializing database:', err.message);
        } else {
            console.log('Database initialized successfully.');
            seedData();
        }
    });
}

function seedData() {
    db.get("SELECT count(*) as count FROM Khoa", (err, row) => {
        if (row && row.count === 0) {
            console.log('Seeding data...');
            const sqlKhoa = `INSERT INTO Khoa (MaKhoa, TenKhoa) VALUES 
                ('CNTT', 'Công nghệ thông tin'), 
                ('VT', 'Viễn thông'),
                ('KT', 'Kinh tế')`;

            const sqlNienKhoa = `INSERT INTO NienKhoa (MaNienKhoa, TenNienKhoa, NamBatDau, NamKetThuc) VALUES ('2023', 'Khóa 2023-2027', 2023, 2027)`;
            const sqlHocKy = `INSERT INTO HocKy (MaHocKy, TenHocKy, NgayBatDau, NgayKetThuc) VALUES ('HK1_2324', 'Học kỳ 1 năm 2023-2024', '2023-08-15', '2023-12-30')`;
            const sqlPhongHoc = `INSERT INTO PhongHoc (MaPhongHoc, TenPhongHoc, SucChua, LoaiPhong) VALUES ('A2-301', 'Phòng 301 nhà A2', 50, 'Lý thuyết'), ('A2-302', 'Phòng 302 nhà A2', 40, 'Thực hành')`;
            const sqlChuyenNganh = `INSERT INTO ChuyenNganh (MaChuyenNganh, TenChuyenNganh, MaKhoa) VALUES 
                ('CNPM', 'Công nghệ phần mềm', 'CNTT'),
                ('KHMT', 'Khoa học máy tính', 'CNTT'),
                ('DTVT', 'Điện tử viễn thông', 'VT')`;

            // Execute sequentially to avoid foreign key issues
            db.run(sqlKhoa, () => {
                db.run(sqlNienKhoa);
                db.run(sqlHocKy);
                db.run(sqlPhongHoc);
                db.run(sqlChuyenNganh, () => {
                    console.log("Basic seed data inserted.");
                });
            });
        }
    });
}

// API Routes

// 1. Students (SinhVien)
app.get('/api/students', (req, res) => {
    const sql = `
        SELECT sv.*, n.HoTen, n.NgaySinh, n.Email, n.SoDienThoai, n.GioiTinh,
               cn.TenChuyenNganh, nk.TenNienKhoa
        FROM SinhVien sv 
        JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
        LEFT JOIN ChuyenNganh cn ON sv.MaChuyenNganh = cn.MaChuyenNganh
        LEFT JOIN NienKhoa nk ON sv.MaNienKhoa = nk.MaNienKhoa
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/students', (req, res) => {
    const { MaSinhVien, HoTen, GioiTinh, NgaySinh, Email, SoDienThoai, HinhThucDaoTao, MaChuyenNganh, MaNienKhoa } = req.body;
    const MaDinhDanh = 'DD' + Date.now();

    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        const sqlNguoi = `INSERT INTO Nguoi (MaDinhDanh, HoTen, GioiTinh, NgaySinh, Email, SoDienThoai) VALUES (?, ?, ?, ?, ?, ?)`;
        db.run(sqlNguoi, [MaDinhDanh, HoTen, GioiTinh, NgaySinh, Email, SoDienThoai], function (err) {
            if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
            const sqlSV = `INSERT INTO SinhVien (MaSinhVien, MaDinhDanh, HinhThucDaoTao, MaChuyenNganh, MaNienKhoa) VALUES (?, ?, ?, ?, ?)`;
            db.run(sqlSV, [MaSinhVien, MaDinhDanh, HinhThucDaoTao, MaChuyenNganh, MaNienKhoa], function (err) {
                if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                db.run('COMMIT');
                res.json({ message: 'Student created', id: MaSinhVien });
            });
        });
    });
});
app.put('/api/students/:id', (req, res) => {
    const { id } = req.params;
    const { HoTen, GioiTinh, NgaySinh, Email, SoDienThoai, HinhThucDaoTao, MaChuyenNganh, MaNienKhoa } = req.body;
    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        // Get MaDinhDanh first
        db.get("SELECT MaDinhDanh FROM SinhVien WHERE MaSinhVien = ?", [id], (err, row) => {
            if (err || !row) { db.run('ROLLBACK'); return res.status(404).json({ error: 'Student not found' }); }
            const MaDinhDanh = row.MaDinhDanh;

            const sqlNguoi = `UPDATE Nguoi SET HoTen = ?, GioiTinh = ?, NgaySinh = ?, Email = ?, SoDienThoai = ? WHERE MaDinhDanh = ?`;
            db.run(sqlNguoi, [HoTen, GioiTinh, NgaySinh, Email, SoDienThoai, MaDinhDanh], function (err) {
                if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                const sqlSV = `UPDATE SinhVien SET HinhThucDaoTao = ?, MaChuyenNganh = ?, MaNienKhoa = ? WHERE MaSinhVien = ?`;
                db.run(sqlSV, [HinhThucDaoTao, MaChuyenNganh, MaNienKhoa, id], function (err) {
                    if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                    db.run('COMMIT');
                    res.json({ message: 'Student updated' });
                });
            });
        });
    });
});
app.delete('/api/students/:id', (req, res) => {
    const { id } = req.params;
    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        db.get("SELECT MaDinhDanh FROM SinhVien WHERE MaSinhVien = ?", [id], (err, row) => {
            if (err || !row) { db.run('ROLLBACK'); return res.status(404).json({ error: 'Student not found' }); }
            const MaDinhDanh = row.MaDinhDanh;
            db.run("DELETE FROM SinhVien WHERE MaSinhVien = ?", [id], (err) => {
                if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                db.run("DELETE FROM Nguoi WHERE MaDinhDanh = ?", [MaDinhDanh], (err) => {
                    if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                    db.run('COMMIT');
                    res.json({ message: 'Student deleted' });
                });
            });
        });
    });
});


// 2. Majors (ChuyenNganh)
app.get('/api/majors', (req, res) => {
    const sql = `
        SELECT cn.*, k.TenKhoa 
        FROM ChuyenNganh cn
        LEFT JOIN Khoa k ON cn.MaKhoa = k.MaKhoa
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/majors', (req, res) => {
    const { MaChuyenNganh, TenChuyenNganh, MaKhoa } = req.body;
    const sql = `INSERT INTO ChuyenNganh (MaChuyenNganh, TenChuyenNganh, MaKhoa) VALUES (?, ?, ?)`;
    db.run(sql, [MaChuyenNganh, TenChuyenNganh, MaKhoa], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Major created', id: MaChuyenNganh });
    });
});
app.put('/api/majors/:id', (req, res) => {
    const { TenChuyenNganh, MaKhoa } = req.body;
    const { id } = req.params;
    const sql = `UPDATE ChuyenNganh SET TenChuyenNganh = ?, MaKhoa = ? WHERE MaChuyenNganh = ?`;
    db.run(sql, [TenChuyenNganh, MaKhoa, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Major updated' });
    });
});
app.delete('/api/majors/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM ChuyenNganh WHERE MaChuyenNganh = ?`;
    db.run(sql, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Major deleted' });
    });
});

// 2.1 Departments (Khoa)
app.get('/api/departments', (req, res) => {
    const sql = `SELECT * FROM Khoa`;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/departments', (req, res) => {
    const { MaKhoa, TenKhoa } = req.body;
    const sql = `INSERT INTO Khoa (MaKhoa, TenKhoa) VALUES (?, ?)`;
    db.run(sql, [MaKhoa, TenKhoa], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Department created', id: MaKhoa });
    });
});
app.put('/api/departments/:id', (req, res) => {
    const { TenKhoa } = req.body;
    const { id } = req.params;
    const sql = `UPDATE Khoa SET TenKhoa = ? WHERE MaKhoa = ?`;
    db.run(sql, [TenKhoa, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Department updated' });
    });
});
app.delete('/api/departments/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM Khoa WHERE MaKhoa = ?`;
    db.run(sql, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Department deleted' });
    });
});

// 2.2 Lecturers (GiangVien)
app.get('/api/lecturers', (req, res) => {
    const sql = `
        SELECT gv.*, n.HoTen, n.Email, n.SoDienThoai, k.TenKhoa, n.GioiTinh, n.NgaySinh
        FROM GiangVien gv
        JOIN Nguoi n ON gv.MaDinhDanh = n.MaDinhDanh
        JOIN Khoa k ON gv.MaKhoa = k.MaKhoa
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/lecturers', (req, res) => {
    const { MaGiangVien, HoTen, MaKhoa, HocVi, HeSoLuong } = req.body;
    const MaDinhDanh = 'GV' + Date.now();
    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        const sqlNguoi = `INSERT INTO Nguoi (MaDinhDanh, HoTen) VALUES (?, ?)`;
        db.run(sqlNguoi, [MaDinhDanh, HoTen], function (err) {
            if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
            const sqlGV = `INSERT INTO GiangVien (MaGiangVien, MaDinhDanh, MaKhoa, HocVi, HeSoLuong) VALUES (?, ?, ?, ?, ?)`;
            db.run(sqlGV, [MaGiangVien, MaDinhDanh, MaKhoa, HocVi, HeSoLuong], function (err) {
                if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                db.run('COMMIT');
                res.json({ message: 'Lecturer created', id: MaGiangVien });
            });
        });
    });
});
app.put('/api/lecturers/:id', (req, res) => {
    const { id } = req.params;
    const { HoTen, MaKhoa, HocVi, HeSoLuong } = req.body;
    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        db.get("SELECT MaDinhDanh FROM GiangVien WHERE MaGiangVien = ?", [id], (err, row) => {
            if (err || !row) { db.run('ROLLBACK'); return res.status(404).json({ error: 'Lecturer not found' }); }
            const MaDinhDanh = row.MaDinhDanh;
            const sqlNguoi = `UPDATE Nguoi SET HoTen = ? WHERE MaDinhDanh = ?`;
            db.run(sqlNguoi, [HoTen, MaDinhDanh], function (err) {
                if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                const sqlGV = `UPDATE GiangVien SET MaKhoa = ?, HocVi = ?, HeSoLuong = ? WHERE MaGiangVien = ?`;
                db.run(sqlGV, [MaKhoa, HocVi, HeSoLuong, id], function (err) {
                    if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                    db.run('COMMIT');
                    res.json({ message: 'Lecturer updated' });
                });
            });
        });
    });
});
app.delete('/api/lecturers/:id', (req, res) => {
    const { id } = req.params;
    db.serialize(() => {
        db.run('BEGIN TRANSACTION');
        db.get("SELECT MaDinhDanh FROM GiangVien WHERE MaGiangVien = ?", [id], (err, row) => {
            if (err || !row) { db.run('ROLLBACK'); return res.status(404).json({ error: 'Lecturer not found' }); }
            const MaDinhDanh = row.MaDinhDanh;
            db.run("DELETE FROM GiangVien WHERE MaGiangVien = ?", [id], (err) => {
                if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                db.run("DELETE FROM Nguoi WHERE MaDinhDanh = ?", [MaDinhDanh], (err) => {
                    if (err) { db.run('ROLLBACK'); return res.status(500).json({ error: err.message }); }
                    db.run('COMMIT');
                    res.json({ message: 'Lecturer deleted' });
                });
            });
        });
    });
});

// 2.3 Rooms (PhongHoc)
app.get('/api/rooms', (req, res) => {
    const sql = `SELECT * FROM PhongHoc`;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/rooms', (req, res) => {
    const { MaPhongHoc, TenPhongHoc, SucChua, LoaiPhong } = req.body;
    const sql = `INSERT INTO PhongHoc (MaPhongHoc, TenPhongHoc, SucChua, LoaiPhong) VALUES (?, ?, ?, ?)`;
    db.run(sql, [MaPhongHoc, TenPhongHoc, SucChua, LoaiPhong], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Room created', id: MaPhongHoc });
    });
});
app.put('/api/rooms/:id', (req, res) => {
    const { id } = req.params;
    const { TenPhongHoc, SucChua, LoaiPhong } = req.body;
    const sql = `UPDATE PhongHoc SET TenPhongHoc = ?, SucChua = ?, LoaiPhong = ? WHERE MaPhongHoc = ?`;
    db.run(sql, [TenPhongHoc, SucChua, LoaiPhong, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Room updated' });
    });
});
app.delete('/api/rooms/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM PhongHoc WHERE MaPhongHoc = ?`;
    db.run(sql, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Room deleted' });
    });
});

// 2.5 Academic Years (NienKhoa)
app.get('/api/academic-years', (req, res) => {
    const sql = `SELECT * FROM NienKhoa`;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/academic-years', (req, res) => {
    const { MaNienKhoa, TenNienKhoa, NamBatDau, NamKetThuc } = req.body;
    const sql = `INSERT INTO NienKhoa (MaNienKhoa, TenNienKhoa, NamBatDau, NamKetThuc) VALUES (?, ?, ?, ?)`;
    db.run(sql, [MaNienKhoa, TenNienKhoa, NamBatDau, NamKetThuc], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Year created', id: MaNienKhoa });
    });
});
app.put('/api/academic-years/:id', (req, res) => {
    const { id } = req.params;
    const { TenNienKhoa, NamBatDau, NamKetThuc } = req.body;
    const sql = `UPDATE NienKhoa SET TenNienKhoa = ?, NamBatDau = ?, NamKetThuc = ? WHERE MaNienKhoa = ?`;
    db.run(sql, [TenNienKhoa, NamBatDau, NamKetThuc, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Year updated' });
    });
});
app.delete('/api/academic-years/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM NienKhoa WHERE MaNienKhoa = ?`;
    db.run(sql, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Year deleted' });
    });
});

// 2.6 Semesters (HocKy)
app.get('/api/semesters', (req, res) => {
    const sql = `SELECT * FROM HocKy`;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/semesters', (req, res) => {
    const { MaHocKy, TenHocKy, NgayBatDau, NgayKetThuc } = req.body;
    const sql = `INSERT INTO HocKy (MaHocKy, TenHocKy, NgayBatDau, NgayKetThuc) VALUES (?, ?, ?, ?)`;
    db.run(sql, [MaHocKy, TenHocKy, NgayBatDau, NgayKetThuc], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Semester created', id: MaHocKy });
    });
});
app.put('/api/semesters/:id', (req, res) => {
    const { id } = req.params;
    const { TenHocKy, NgayBatDau, NgayKetThuc } = req.body;
    const sql = `UPDATE HocKy SET TenHocKy = ?, NgayBatDau = ?, NgayKetThuc = ? WHERE MaHocKy = ?`;
    db.run(sql, [TenHocKy, NgayBatDau, NgayKetThuc, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Semester updated' });
    });
});
app.delete('/api/semesters/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM HocKy WHERE MaHocKy = ?`;
    db.run(sql, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Semester deleted' });
    });
});

// 2.7 Teaching Assignments (PhanCongGiangDay)
app.get('/api/assignments', (req, res) => {
    const sql = `
        SELECT pc.*, gv.MaGiangVien, n.HoTen as TenGiangVien, l.TenLopTinChi
        FROM PhanCongGiangDay pc
        JOIN GiangVien gv ON pc.MaGiangVien = gv.MaGiangVien
        JOIN Nguoi n ON gv.MaDinhDanh = n.MaDinhDanh
        JOIN LopTinChi l ON pc.MaLopTinChi = l.MaLopTinChi
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/assignments', (req, res) => {
    const { MaGiangVien, MaLopTinChi, SoTiet, DonGiaTiet } = req.body;
    const Luong = SoTiet * DonGiaTiet;
    const sql = `INSERT INTO PhanCongGiangDay (MaGiangVien, MaLopTinChi, SốTiet, DonGiaTiet, Luong) VALUES (?, ?, ?, ?, ?)`;
    db.run(sql, [MaGiangVien, MaLopTinChi, SoTiet, DonGiaTiet, Luong], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Assignment created' });
    });
});
// Need Keys to update/delete properly (composite key) - Skipping complex update for now, or using ROWID
app.delete('/api/assignments', (req, res) => {
    const { MaGiangVien, MaLopTinChi } = req.body;
    const sql = `DELETE FROM PhanCongGiangDay WHERE MaGiangVien = ? AND MaLopTinChi = ?`;
    db.run(sql, [MaGiangVien, MaLopTinChi], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Assignment deleted' });
    });
});

// 2.8 Schedule (LichHoc)
app.get('/api/schedule', (req, res) => {
    const sql = `
        SELECT lh.*, l.TenLopTinChi, p.TenPhongHoc
        FROM LichHoc lh
        JOIN LopTinChi l ON lh.MaLopTinChi = l.MaLopTinChi
        JOIN PhongHoc p ON lh.MaPhongHoc = p.MaPhongHoc
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/schedule', (req, res) => {
    const { MaLopTinChi, MaPhongHoc, Thu, TietHoc, ThoiGianBatDau, ThoiGianKetThuc } = req.body;
    const sql = `INSERT INTO LichHoc (MaLopTinChi, MaPhongHoc, Thu, TietHoc, ThoiGianBatDau, ThoiGianKetThuc) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [MaLopTinChi, MaPhongHoc, Thu, TietHoc, ThoiGianBatDau, ThoiGianKetThuc], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Schedule created' });
    });
});
app.delete('/api/schedule', (req, res) => {
    const { MaLopTinChi, MaPhongHoc, Thu, TietHoc } = req.body; // Schedule PK is composite
    const sql = `DELETE FROM LichHoc WHERE MaLopTinChi = ? AND MaPhongHoc = ? AND Thu = ? AND TietHoc = ?`;
    db.run(sql, [MaLopTinChi, MaPhongHoc, Thu, TietHoc], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Schedule deleted' });
    });
});

// 3. Courses (MonHoc)
app.get('/api/courses', (req, res) => {
    const sql = `
        SELECT m.*, k.TenKhoa 
        FROM MonHoc m
        LEFT JOIN Khoa k ON m.MaKhoa = k.MaKhoa
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/courses', (req, res) => {
    const { MaMonHoc, TenMonHoc, SoTinChi, MaKhoa } = req.body;
    const sql = `INSERT INTO MonHoc (MaMonHoc, TenMonHoc, SoTinChi, MaKhoa) VALUES (?, ?, ?, ?)`;
    db.run(sql, [MaMonHoc, TenMonHoc, SoTinChi, MaKhoa], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Course created', id: MaMonHoc });
    });
});
app.put('/api/courses/:id', (req, res) => {
    const { id } = req.params;
    const { TenMonHoc, SoTinChi, MaKhoa } = req.body;
    const sql = `UPDATE MonHoc SET TenMonHoc = ?, SoTinChi = ?, MaKhoa = ? WHERE MaMonHoc = ?`;
    db.run(sql, [TenMonHoc, SoTinChi, MaKhoa, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Course updated' });
    });
});
// Special handling for DELETE Course: Check dependencies first? For now simple delete.
app.delete('/api/courses/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM MonHoc WHERE MaMonHoc = ?`;
    db.run(sql, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Course deleted' });
    });
});

// 4. Classes (LopTinChi)
app.get('/api/classes', (req, res) => {
    const sql = `
        SELECT l.*, m.TenMonHoc, hk.TenHocKy, nk.TenNienKhoa
        FROM LopTinChi l
        JOIN MonHoc m ON l.MaMonHoc = m.MaMonHoc
        JOIN HocKy hk ON l.MaHocKy = hk.MaHocKy
        JOIN NienKhoa nk ON l.MaNienKhoa = nk.MaNienKhoa
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});
app.post('/api/classes', (req, res) => {
    const { MaLopTinChi, TenLopTinChi, MaMonHoc, MaHocKy, MaNienKhoa, SiSoToiDa, NgayBatDau, NgayKetThuc } = req.body;
    const sql = `INSERT INTO LopTinChi (MaLopTinChi, TenLopTinChi, MaMonHoc, MaHocKy, MaNienKhoa, SiSoToiDa, NgayBatDau, NgayKetThuc) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, [MaLopTinChi, TenLopTinChi, MaMonHoc, MaHocKy, MaNienKhoa, SiSoToiDa, NgayBatDau, NgayKetThuc], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Class created', id: MaLopTinChi });
    });
});
app.put('/api/classes/:id', (req, res) => {
    const { id } = req.params;
    const { TenLopTinChi, MaMonHoc, MaHocKy, MaNienKhoa, SiSoToiDa, NgayBatDau, NgayKetThuc } = req.body;
    const sql = `UPDATE LopTinChi SET TenLopTinChi = ?, MaMonHoc = ?, MaHocKy = ?, MaNienKhoa = ?, SiSoToiDa = ?, NgayBatDau = ?, NgayKetThuc = ? WHERE MaLopTinChi = ?`;
    db.run(sql, [TenLopTinChi, MaMonHoc, MaHocKy, MaNienKhoa, SiSoToiDa, NgayBatDau, NgayKetThuc, id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Class updated' });
    });
});
app.delete('/api/classes/:id', (req, res) => {
    const { id } = req.params;
    const sql = `DELETE FROM LopTinChi WHERE MaLopTinChi = ?`;
    db.run(sql, [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Class deleted' });
    });
});

// 5. Registration (DangKyTinChi)
app.post('/api/register', (req, res) => {
    const { MaSinhVien, MaLopTinChi } = req.body;
    const sql = `INSERT INTO DangKyTinChi (MaSinhVien, MaLopTinChi) VALUES (?, ?)`;
    db.run(sql, [MaSinhVien, MaLopTinChi], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Registered successfully', id: this.lastID });
    });
});

// Dashboard Statistics API
app.get('/api/stats/dashboard', (req, res) => {
    const stats = {};

    // Get total students
    db.get('SELECT COUNT(*) as total FROM SinhVien', [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        stats.totalStudents = row.total;

        // Get total registrations
        db.get('SELECT COUNT(*) as total FROM DangKy', [], (err, row) => {
            if (err) return res.status(500).json({ error: err.message });
            stats.totalRegistrations = row.total;

            // Get total classes
            db.get('SELECT COUNT(*) as total FROM LopTinChi', [], (err, row) => {
                if (err) return res.status(500).json({ error: err.message });
                stats.totalClasses = row.total;

                // Get total courses
                db.get('SELECT COUNT(*) as total FROM MonHoc', [], (err, row) => {
                    if (err) return res.status(500).json({ error: err.message });
                    stats.totalCourses = row.total;

                    // Get total lecturers
                    db.get('SELECT COUNT(*) as total FROM GiangVien', [], (err, row) => {
                        if (err) return res.status(500).json({ error: err.message });
                        stats.totalLecturers = row.total;

                        // Get total departments
                        db.get('SELECT COUNT(*) as total FROM Khoa', [], (err, row) => {
                            if (err) return res.status(500).json({ error: err.message });
                            stats.totalDepartments = row.total;

                            res.json({ data: stats });
                        });
                    });
                });
            });
        });
    });
});

// 2. Statistical Reports (Thống kê) (Original)
app.get('/api/stats/gpa', (req, res) => {
    // Example: Avg GPA per student
    const sql = `
        SELECT sv.MaSinhVien, n.HoTen, AVG(dktc.DiemTongKet) as DTB
        FROM SinhVien sv
        JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
        LEFT JOIN DangKyTinChi dktc ON sv.MaSinhVien = dktc.MaSinhVien
        GROUP BY sv.MaSinhVien
        ORDER BY DTB DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Student Statistics APIs
// 1. Student grades with GPA calculation
app.get('/api/stats/student-grades', (req, res) => {
    const sql = `
        SELECT 
            sv.MaSinhVien,
            n.HoTen,
            cn.TenChuyenNganh,
            nk.TenNienKhoa,
            COALESCE(SUM(mh.SoTinChi * dktc.DiemTongKet) / NULLIF(SUM(mh.SoTinChi), 0), 0) as DiemTB,
            COALESCE(SUM(mh.SoTinChi), 0) as TongTinChi,
            COUNT(DISTINCT dktc.MaMonHoc) as SoMonHoc
        FROM SinhVien sv
        JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
        LEFT JOIN ChuyenNganh cn ON sv.MaChuyenNganh = cn.MaChuyenNganh
        LEFT JOIN NienKhoa nk ON sv.MaNienKhoa = nk.MaNienKhoa
        LEFT JOIN DangKyTinChi dktc ON sv.MaSinhVien = dktc.MaSinhVien
        LEFT JOIN MonHoc mh ON dktc.MaMonHoc = mh.MaMonHoc
        GROUP BY sv.MaSinhVien, n.HoTen, cn.TenChuyenNganh, nk.TenNienKhoa
        ORDER BY DiemTB DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// 2. Student warnings (GPA < 5.0)
app.get('/api/stats/student-warnings', (req, res) => {
    const threshold = parseFloat(req.query.threshold) || 5.0;
    const sql = `
        SELECT 
            sv.MaSinhVien,
            n.HoTen,
            cn.TenChuyenNganh,
            COALESCE(SUM(mh.SoTinChi * dktc.DiemTongKet) / NULLIF(SUM(mh.SoTinChi), 0), 0) as DiemTB,
            COALESCE(SUM(mh.SoTinChi), 0) as TongTinChi,
            COALESCE(SUM(CASE WHEN dktc.DiemTongKet < 5.0 THEN mh.SoTinChi ELSE 0 END), 0) as TinChiNo
        FROM SinhVien sv
        JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
        LEFT JOIN ChuyenNganh cn ON sv.MaChuyenNganh = cn.MaChuyenNganh
        LEFT JOIN DangKyTinChi dktc ON sv.MaSinhVien = dktc.MaSinhVien
        LEFT JOIN MonHoc mh ON dktc.MaMonHoc = mh.MaMonHoc
        GROUP BY sv.MaSinhVien, n.HoTen, cn.TenChuyenNganh
        HAVING DiemTB < ?
        ORDER BY DiemTB ASC
    `;
    db.all(sql, [threshold], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Lecturer Salary APIs
// 3. Lecturer salary calculation
app.get('/api/stats/lecturer-salary', (req, res) => {
    const semester = req.query.semester;
    const pricePerHour = parseFloat(req.query.price) || 200000; // Default: 200k/hour

    let sql = `
        SELECT 
            gv.MaGiangVien,
            n.HoTen,
            k.TenKhoa,
            COALESCE(SUM(mh.SoTinChi * 15), 0) as TongSoGio,
            COALESCE(SUM(mh.SoTinChi * 15) / 4.0 * ?, 0) as LuongThang,
            COUNT(DISTINCT ltc.MaLopTinChi) as SoLop
        FROM GiangVien gv
        JOIN Nguoi n ON gv.MaDinhDanh = n.MaDinhDanh
        LEFT JOIN Khoa k ON gv.MaKhoa = k.MaKhoa
        LEFT JOIN PhanCong pc ON gv.MaGiangVien = pc.MaGiangVien
        LEFT JOIN LopTinChi ltc ON pc.MaLopTinChi = ltc.MaLopTinChi
        LEFT JOIN MonHoc mh ON ltc.MaMonHoc = mh.MaMonHoc
    `;

    const params = [pricePerHour];

    if (semester) {
        sql += ` WHERE ltc.MaHocKy = ?`;
        params.push(semester);
    }

    sql += `
        GROUP BY gv.MaGiangVien, n.HoTen, k.TenKhoa
        ORDER BY LuongThang DESC
    `;

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// 4. Lecturer warnings (insufficient teaching hours)
app.get('/api/stats/lecturer-warnings', (req, res) => {
    const semester = req.query.semester;
    const minHours = parseFloat(req.query.minHours) || 120; // Default: 120 hours/semester

    let sql = `
        SELECT 
            gv.MaGiangVien,
            n.HoTen,
            k.TenKhoa,
            COALESCE(SUM(mh.SoTinChi * 15), 0) as TongSoGio,
            COUNT(DISTINCT ltc.MaLopTinChi) as SoLop
        FROM GiangVien gv
        JOIN Nguoi n ON gv.MaDinhDanh = n.MaDinhDanh
        LEFT JOIN Khoa k ON gv.MaKhoa = k.MaKhoa
        LEFT JOIN PhanCong pc ON gv.MaGiangVien = pc.MaGiangVien
        LEFT JOIN LopTinChi ltc ON pc.MaLopTinChi = ltc.MaLopTinChi
        LEFT JOIN MonHoc mh ON ltc.MaMonHoc = mh.MaMonHoc
    `;

    const params = [];

    if (semester) {
        sql += ` WHERE ltc.MaHocKy = ?`;
        params.push(semester);
    }

    sql += `
        GROUP BY gv.MaGiangVien, n.HoTen, k.TenKhoa
        HAVING TongSoGio < ?
        ORDER BY TongSoGio ASC
    `;

    params.push(minHours);

    db.all(sql, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Grade Management APIs
// Get students in a class with their grades
app.get('/api/classes/:classId/students', (req, res) => {
    const { classId } = req.params;
    const sql = `
        SELECT 
            sv.MaSinhVien,
            n.HoTen,
            n.Email,
            dktc.DiemChuyenCan,
            dktc.DiemGiuaKy,
            dktc.DiemCuoiKy,
            dktc.DiemTongKet,
            dktc.NgayDangKy
        FROM DangKyTinChi dktc
        JOIN SinhVien sv ON dktc.MaSinhVien = sv.MaSinhVien
        JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
        WHERE dktc.MaLopTinChi = ?
        ORDER BY sv.MaSinhVien
    `;
    db.all(sql, [classId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

// Update student grade
app.put('/api/grades/:classId/:studentId', (req, res) => {
    const { classId, studentId } = req.params;
    const { DiemChuyenCan, DiemGiuaKy, DiemCuoiKy, DiemTongKet } = req.body;

    const sql = `
        UPDATE DangKyTinChi 
        SET DiemChuyenCan = ?, DiemGiuaKy = ?, DiemCuoiKy = ?, DiemTongKet = ?
        WHERE MaLopTinChi = ? AND MaSinhVien = ?
    `;

    db.run(sql, [DiemChuyenCan, DiemGiuaKy, DiemCuoiKy, DiemTongKet, classId, studentId], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Không tìm thấy bản ghi' });
        }
        res.json({ message: 'Cập nhật điểm thành công' });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
