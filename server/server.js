const express = require('express');
const sql = require('mssql');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// SQL Server Configuration
const config = {
    user: 'sa',
    password: 'csdlptnhom4',
    server: 'localhost',
    database: 'DaiHocSo',
    options: {
        encrypt: false, // Use true for Azure
        trustServerCertificate: true,
        enableArithAbort: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Global connection pool
let pool;

// Database Setup
async function initializeDatabase() {
    try {
        pool = await sql.connect(config);
        console.log('Connected to SQL Server database.');
        await seedData();
    } catch (err) {
        console.error('Error connecting to database:', err.message);
        process.exit(1);
    }
}

async function seedData() {
    try {
        const result = await pool.request().query("SELECT COUNT(*) as count FROM Khoa");
        if (result.recordset[0].count === 0) {
            console.log('Seeding data...');

            await pool.request().query(`
                INSERT INTO Khoa (MaKhoa, TenKhoa) VALUES 
                ('CNTT', N'Công nghệ thông tin'), 
                ('VT', N'Viễn thông'),
                ('KT', N'Kinh tế')
            `);

            await pool.request().query(`
                INSERT INTO NienKhoa (MaKhoaHoc, TenKhoaHoc, NamBatDau, NamKetThuc) 
                VALUES ('2023', N'Khóa 2023-2027', 2023, 2027)
            `);

            await pool.request().query(`
                INSERT INTO HocKy (MaHocKy, TenHocKy, NgayBatDau, NgayKetThuc) 
                VALUES ('HK1_2324', N'Học kỳ 1 năm 2023-2024', '2023-08-15', '2023-12-30')
            `);

            await pool.request().query(`
                INSERT INTO PhongHoc (MaPhongHoc, TenPhongHoc, SucChua, LoaiPhong) VALUES 
                ('A2-301', N'Phòng 301 nhà A2', 50, N'Lý thuyết'), 
                ('A2-302', N'Phòng 302 nhà A2', 40, N'Thực hành')
            `);

            await pool.request().query(`
                INSERT INTO ChuyenNganh (MaNganh, TenChuyenNganh, MaKhoa) VALUES 
                ('CNPM', N'Công nghệ phần mềm', 'CNTT'),
                ('KHMT', N'Khoa học máy tính', 'CNTT'),
                ('DTVT', N'Điện tử viễn thông', 'VT')
            `);

            console.log("Basic seed data inserted.");
        }
    } catch (err) {
        console.error('Error seeding data:', err.message);
    }
}

// API Routes

// 1. Students (SinhVien)
app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT sv.*, n.HoTen, n.NgaySinh, n.Email, n.SoDienThoai, n.GioiTinh,
                   cn.TenChuyenNganh, nk.TenNienHoc
            FROM SinhVien sv 
            JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
            LEFT JOIN ChuyenNganh cn ON sv.MaNganh = cn.MaNganh
            LEFT JOIN NienKhoa nk ON sv.MaNienHoc = nk.MaNienHoc
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/students', async (req, res) => {
    const { MaSinhVien, HoTen, GioiTinh, NgaySinh, Email, SoDienThoai, HinhThucDaoTao, MaNganh, MaNienHoc } = req.body;
    const MaDinhDanh = 'DD' + Date.now();

    const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();

        await transaction.request()
            .input('MaDinhDanh', sql.VarChar(20), MaDinhDanh)
            .input('HoTen', sql.NVarChar(100), HoTen)
            .input('GioiTinh', sql.NVarChar(10), GioiTinh)
            .input('NgaySinh', sql.Date, NgaySinh)
            .input('Email', sql.VarChar(100), Email)
            .input('SoDienThoai', sql.VarChar(15), SoDienThoai)
            .query('INSERT INTO Nguoi (MaDinhDanh, HoTen, GioiTinh, NgaySinh, Email, SoDienThoai) VALUES (@MaDinhDanh, @HoTen, @GioiTinh, @NgaySinh, @Email, @SoDienThoai)');

        await transaction.request()
            .input('MaSinhVien', sql.VarChar(20), MaSinhVien)
            .input('MaDinhDanh', sql.VarChar(20), MaDinhDanh)
            .input('HinhThucDaoTao', sql.NVarChar(50), HinhThucDaoTao)
            .input('MaNganh', sql.VarChar(20), MaNganh)
            .input('MaNienHoc', sql.VarChar(20), MaNienHoc)
            .query('INSERT INTO SinhVien (MaSinhVien, MaDinhDanh, HinhThucDaoTao, MaNganh, MaNienHoc) VALUES (@MaSinhVien, @MaDinhDanh, @HinhThucDaoTao, @MaNganh, @MaNienHoc)');

        await transaction.commit();
        res.json({ message: 'Student created', id: MaSinhVien });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/students/:id', async (req, res) => {
    const { id } = req.params;
    const { HoTen, GioiTinh, NgaySinh, Email, SoDienThoai, HinhThucDaoTao, MaNganh, MaNienHoc } = req.body;

    const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();

        const result = await transaction.request()
            .input('MaSinhVien', sql.VarChar(20), id)
            .query("SELECT MaDinhDanh FROM SinhVien WHERE MaSinhVien = @MaSinhVien");

        if (result.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Student not found' });
        }

        const MaDinhDanh = result.recordset[0].MaDinhDanh;

        await transaction.request()
            .input('HoTen', sql.NVarChar(100), HoTen)
            .input('GioiTinh', sql.NVarChar(10), GioiTinh)
            .input('NgaySinh', sql.Date, NgaySinh)
            .input('Email', sql.VarChar(100), Email)
            .input('SoDienThoai', sql.VarChar(15), SoDienThoai)
            .input('MaDinhDanh', sql.VarChar(20), MaDinhDanh)
            .query('UPDATE Nguoi SET HoTen = @HoTen, GioiTinh = @GioiTinh, NgaySinh = @NgaySinh, Email = @Email, SoDienThoai = @SoDienThoai WHERE MaDinhDanh = @MaDinhDanh');

        await transaction.request()
            .input('HinhThucDaoTao', sql.NVarChar(50), HinhThucDaoTao)
            .input('MaNganh', sql.VarChar(20), MaNganh)
            .input('MaNienHoc', sql.VarChar(20), MaNienHoc)
            .input('MaSinhVien', sql.VarChar(20), id)
            .query('UPDATE SinhVien SET HinhThucDaoTao = @HinhThucDaoTao, MaNganh = @MaNganh, MaNienHoc = @MaNienHoc WHERE MaSinhVien = @MaSinhVien');

        await transaction.commit();
        res.json({ message: 'Student updated' });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/students/:id', async (req, res) => {
    const { id } = req.params;

    const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();

        const result = await transaction.request()
            .input('MaSinhVien', sql.VarChar(20), id)
            .query("SELECT MaDinhDanh FROM SinhVien WHERE MaSinhVien = @MaSinhVien");

        if (result.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Student not found' });
        }

        const MaDinhDanh = result.recordset[0].MaDinhDanh;

        await transaction.request()
            .input('MaSinhVien', sql.VarChar(20), id)
            .query("DELETE FROM SinhVien WHERE MaSinhVien = @MaSinhVien");

        await transaction.request()
            .input('MaDinhDanh', sql.VarChar(20), MaDinhDanh)
            .query("DELETE FROM Nguoi WHERE MaDinhDanh = @MaDinhDanh");

        await transaction.commit();
        res.json({ message: 'Student deleted' });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

// 2. Majors (ChuyenNganh)
app.get('/api/majors', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT cn.*, k.TenKhoa 
            FROM ChuyenNganh cn
            LEFT JOIN Khoa k ON cn.MaKhoa = k.MaKhoa
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/majors', async (req, res) => {
    const { MaNganh, TenChuyenNganh, MaKhoa } = req.body;
    try {
        await pool.request()
            .input('MaNganh', sql.VarChar(20), MaNganh)
            .input('TenChuyenNganh', sql.NVarChar(100), TenChuyenNganh)
            .input('MaKhoa', sql.VarChar(20), MaKhoa)
            .query('INSERT INTO ChuyenNganh (MaNganh, TenChuyenNganh, MaKhoa) VALUES (@MaNganh, @TenChuyenNganh, @MaKhoa)');
        res.json({ message: 'Major created', id: MaNganh });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/majors/:id', async (req, res) => {
    const { TenChuyenNganh, MaKhoa } = req.body;
    const { id } = req.params;
    try {
        await pool.request()
            .input('TenChuyenNganh', sql.NVarChar(100), TenChuyenNganh)
            .input('MaKhoa', sql.VarChar(20), MaKhoa)
            .input('MaNganh', sql.VarChar(20), id)
            .query('UPDATE ChuyenNganh SET TenChuyenNganh = @TenChuyenNganh, MaKhoa = @MaKhoa WHERE MaNganh = @MaNganh');
        res.json({ message: 'Major updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/majors/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.request()
            .input('MaNganh', sql.VarChar(20), id)
            .query('DELETE FROM ChuyenNganh WHERE MaNganh = @MaNganh');
        res.json({ message: 'Major deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2.1 Departments (Khoa)
app.get('/api/departments', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM Khoa');
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/departments', async (req, res) => {
    const { MaKhoa, TenKhoa, DiaChi, SoDienThoai } = req.body;
    try {
        await pool.request()
            .input('MaKhoa', sql.VarChar(20), MaKhoa)
            .input('TenKhoa', sql.NVarChar(100), TenKhoa)
            .input('DiaChi', sql.NVarChar(200), DiaChi || null)
            .input('SoDienThoai', sql.VarChar(20), SoDienThoai || null)
            .query('INSERT INTO Khoa (MaKhoa, TenKhoa, DiaChi, SoDienThoai) VALUES (@MaKhoa, @TenKhoa, @DiaChi, @SoDienThoai)');
        res.json({ message: 'Department created', id: MaKhoa });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/departments/:id', async (req, res) => {
    const { TenKhoa, DiaChi, SoDienThoai } = req.body;
    const { id } = req.params;
    try {
        await pool.request()
            .input('TenKhoa', sql.NVarChar(100), TenKhoa)
            .input('DiaChi', sql.NVarChar(200), DiaChi || null)
            .input('SoDienThoai', sql.VarChar(20), SoDienThoai || null)
            .input('MaKhoa', sql.VarChar(20), id)
            .query('UPDATE Khoa SET TenKhoa = @TenKhoa, DiaChi = @DiaChi, SoDienThoai = @SoDienThoai WHERE MaKhoa = @MaKhoa');
        res.json({ message: 'Department updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/departments/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.request()
            .input('MaKhoa', sql.VarChar(20), id)
            .query('DELETE FROM Khoa WHERE MaKhoa = @MaKhoa');
        res.json({ message: 'Department deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2.2 Lecturers (GiangVien)
app.get('/api/lecturers', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT gv.*, n.HoTen, n.Email, n.SoDienThoai, k.TenKhoa, n.GioiTinh, n.NgaySinh
            FROM GiangVien gv
            JOIN Nguoi n ON gv.MaDinhDanh = n.MaDinhDanh
            JOIN Khoa k ON gv.MaKhoa = k.MaKhoa
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/lecturers', async (req, res) => {
    const { MaGiangVien, HoTen, GioiTinh, Email, SoDienThoai, MaKhoa, HocVi, HeSoLuong } = req.body;
    const MaDinhDanh = 'GV' + Date.now();

    const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();

        await transaction.request()
            .input('MaDinhDanh', sql.VarChar(20), MaDinhDanh)
            .input('HoTen', sql.NVarChar(100), HoTen)
            .input('GioiTinh', sql.NVarChar(10), GioiTinh)
            .input('Email', sql.VarChar(100), Email)
            .input('SoDienThoai', sql.VarChar(20), SoDienThoai)
            .query('INSERT INTO Nguoi (MaDinhDanh, HoTen, GioiTinh, Email, SoDienThoai) VALUES (@MaDinhDanh, @HoTen, @GioiTinh, @Email, @SoDienThoai)');

        await transaction.request()
            .input('MaGiangVien', sql.VarChar(20), MaGiangVien)
            .input('MaDinhDanh', sql.VarChar(20), MaDinhDanh)
            .input('MaKhoa', sql.VarChar(20), MaKhoa)
            .input('HocVi', sql.NVarChar(50), HocVi)
            .input('HeSoLuong', sql.Float, HeSoLuong)
            .query('INSERT INTO GiangVien (MaGiangVien, MaDinhDanh, MaKhoa, HocVi, HeSoLuong) VALUES (@MaGiangVien, @MaDinhDanh, @MaKhoa, @HocVi, @HeSoLuong)');

        await transaction.commit();
        res.json({ message: 'Lecturer created', id: MaGiangVien });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/lecturers/:id', async (req, res) => {
    const { id } = req.params;
    const { HoTen, GioiTinh, Email, SoDienThoai, MaKhoa, HocVi, HeSoLuong } = req.body;

    const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();

        const result = await transaction.request()
            .input('MaGiangVien', sql.VarChar(20), id)
            .query("SELECT MaDinhDanh FROM GiangVien WHERE MaGiangVien = @MaGiangVien");

        if (result.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Lecturer not found' });
        }

        const MaDinhDanh = result.recordset[0].MaDinhDanh;

        await transaction.request()
            .input('HoTen', sql.NVarChar(100), HoTen)
            .input('GioiTinh', sql.NVarChar(10), GioiTinh)
            .input('Email', sql.VarChar(100), Email)
            .input('SoDienThoai', sql.VarChar(20), SoDienThoai)
            .input('MaDinhDanh', sql.VarChar(20), MaDinhDanh)
            .query('UPDATE Nguoi SET HoTen = @HoTen, GioiTinh = @GioiTinh, Email = @Email, SoDienThoai = @SoDienThoai WHERE MaDinhDanh = @MaDinhDanh');

        await transaction.request()
            .input('MaKhoa', sql.VarChar(20), MaKhoa)
            .input('HocVi', sql.NVarChar(50), HocVi)
            .input('HeSoLuong', sql.Float, HeSoLuong)
            .input('MaGiangVien', sql.VarChar(20), id)
            .query('UPDATE GiangVien SET MaKhoa = @MaKhoa, HocVi = @HocVi, HeSoLuong = @HeSoLuong WHERE MaGiangVien = @MaGiangVien');

        await transaction.commit();
        res.json({ message: 'Lecturer updated' });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/lecturers/:id', async (req, res) => {
    const { id } = req.params;

    const transaction = new sql.Transaction(pool);
    try {
        await transaction.begin();

        const result = await transaction.request()
            .input('MaGiangVien', sql.VarChar(20), id)
            .query("SELECT MaDinhDanh FROM GiangVien WHERE MaGiangVien = @MaGiangVien");

        if (result.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({ error: 'Lecturer not found' });
        }

        const MaDinhDanh = result.recordset[0].MaDinhDanh;

        await transaction.request()
            .input('MaGiangVien', sql.VarChar(20), id)
            .query("DELETE FROM GiangVien WHERE MaGiangVien = @MaGiangVien");

        await transaction.request()
            .input('MaDinhDanh', sql.VarChar(20), MaDinhDanh)
            .query("DELETE FROM Nguoi WHERE MaDinhDanh = @MaDinhDanh");

        await transaction.commit();
        res.json({ message: 'Lecturer deleted' });
    } catch (err) {
        await transaction.rollback();
        res.status(500).json({ error: err.message });
    }
});

// 2.3 Rooms (PhongHoc)
app.get('/api/rooms', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM PhongHoc');
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/rooms', async (req, res) => {
    const { MaPhongHoc, TenPhongHoc, SucChua, LoaiPhong } = req.body;
    try {
        await pool.request()
            .input('MaPhongHoc', sql.VarChar(20), MaPhongHoc)
            .input('TenPhongHoc', sql.NVarChar(50), TenPhongHoc)
            .input('SucChua', sql.Int, SucChua)
            .input('LoaiPhong', sql.NVarChar(50), LoaiPhong)
            .query('INSERT INTO PhongHoc (MaPhongHoc, TenPhongHoc, SucChua, LoaiPhong) VALUES (@MaPhongHoc, @TenPhongHoc, @SucChua, @LoaiPhong)');
        res.json({ message: 'Room created', id: MaPhongHoc });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/rooms/:id', async (req, res) => {
    const { id } = req.params;
    const { TenPhongHoc, SucChua, LoaiPhong } = req.body;
    try {
        await pool.request()
            .input('TenPhongHoc', sql.NVarChar(50), TenPhongHoc)
            .input('SucChua', sql.Int, SucChua)
            .input('LoaiPhong', sql.NVarChar(50), LoaiPhong)
            .input('MaPhongHoc', sql.VarChar(20), id)
            .query('UPDATE PhongHoc SET TenPhongHoc = @TenPhongHoc, SucChua = @SucChua, LoaiPhong = @LoaiPhong WHERE MaPhongHoc = @MaPhongHoc');
        res.json({ message: 'Room updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/rooms/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.request()
            .input('MaPhongHoc', sql.VarChar(20), id)
            .query('DELETE FROM PhongHoc WHERE MaPhongHoc = @MaPhongHoc');
        res.json({ message: 'Room deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2.5 Academic Years (NienKhoa)
app.get('/api/academic-years', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM NienKhoa');
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/academic-years', async (req, res) => {
    const { MaKhoaHoc, TenKhoaHoc, NamBatDau, NamKetThuc } = req.body;
    try {
        await pool.request()
            .input('MaKhoaHoc', sql.VarChar(20), MaKhoaHoc)
            .input('TenKhoaHoc', sql.NVarChar(50), TenKhoaHoc)
            .input('NamBatDau', sql.Int, NamBatDau)
            .input('NamKetThuc', sql.Int, NamKetThuc)
            .query('INSERT INTO NienKhoa (MaKhoaHoc, TenKhoaHoc, NamBatDau, NamKetThuc) VALUES (@MaKhoaHoc, @TenKhoaHoc, @NamBatDau, @NamKetThuc)');
        res.json({ message: 'Year created', id: MaKhoaHoc });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/academic-years/:id', async (req, res) => {
    const { id } = req.params;
    const { TenKhoaHoc, NamBatDau, NamKetThuc } = req.body;
    try {
        await pool.request()
            .input('TenKhoaHoc', sql.NVarChar(50), TenKhoaHoc)
            .input('NamBatDau', sql.Int, NamBatDau)
            .input('NamKetThuc', sql.Int, NamKetThuc)
            .input('MaKhoaHoc', sql.VarChar(20), id)
            .query('UPDATE NienKhoa SET TenKhoaHoc = @TenKhoaHoc, NamBatDau = @NamBatDau, NamKetThuc = @NamKetThuc WHERE MaKhoaHoc = @MaKhoaHoc');
        res.json({ message: 'Year updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/academic-years/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.request()
            .input('MaKhoaHoc', sql.VarChar(20), id)
            .query('DELETE FROM NienKhoa WHERE MaKhoaHoc = @MaKhoaHoc');
        res.json({ message: 'Year deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2.6 Semesters (HocKy)
app.get('/api/semesters', async (req, res) => {
    try {
        const result = await pool.request().query('SELECT * FROM HocKy');
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const MAX_SEMESTER_WEEKS = 16;
const MAX_SEMESTER_DAYS = MAX_SEMESTER_WEEKS * 7; // 112 ngày

function validateSemesterDuration(NgayBatDau, NgayKetThuc) {
    const start = new Date(NgayBatDau);
    const end = new Date(NgayKetThuc);
    const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0)
        return 'Ngày kết thúc phải sau ngày bắt đầu.';
    if (diffDays > MAX_SEMESTER_DAYS)
        return `Thời gian học kỳ tối đa ${MAX_SEMESTER_WEEKS} tuần (${MAX_SEMESTER_DAYS} ngày). Hiện tại: ${Math.ceil(diffDays / 7)} tuần.`;
    return null;
}

app.post('/api/semesters', async (req, res) => {
    const { MaHocKy, TenHocKy, NgayBatDau, NgayKetThuc } = req.body;
    const err16 = validateSemesterDuration(NgayBatDau, NgayKetThuc);
    if (err16) return res.status(400).json({ error: err16 });
    try {
        await pool.request()
            .input('MaHocKy', sql.VarChar(20), MaHocKy)
            .input('TenHocKy', sql.NVarChar(50), TenHocKy)
            .input('NgayBatDau', sql.Date, NgayBatDau)
            .input('NgayKetThuc', sql.Date, NgayKetThuc)
            .query('INSERT INTO HocKy (MaHocKy, TenHocKy, NgayBatDau, NgayKetThuc) VALUES (@MaHocKy, @TenHocKy, @NgayBatDau, @NgayKetThuc)');
        res.json({ message: 'Semester created', id: MaHocKy });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/semesters/:id', async (req, res) => {
    const { id } = req.params;
    const { TenHocKy, NgayBatDau, NgayKetThuc } = req.body;
    const err16 = validateSemesterDuration(NgayBatDau, NgayKetThuc);
    if (err16) return res.status(400).json({ error: err16 });
    try {
        await pool.request()
            .input('TenHocKy', sql.NVarChar(50), TenHocKy)
            .input('NgayBatDau', sql.Date, NgayBatDau)
            .input('NgayKetThuc', sql.Date, NgayKetThuc)
            .input('MaHocKy', sql.VarChar(20), id)
            .query('UPDATE HocKy SET TenHocKy = @TenHocKy, NgayBatDau = @NgayBatDau, NgayKetThuc = @NgayKetThuc WHERE MaHocKy = @MaHocKy');
        res.json({ message: 'Semester updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/semesters/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.request()
            .input('MaHocKy', sql.VarChar(20), id)
            .query('DELETE FROM HocKy WHERE MaHocKy = @MaHocKy');
        res.json({ message: 'Semester deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2.7 Teaching Assignments (PhanCongGiangDay)
app.get('/api/assignments', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT pc.*, n.HoTen as TenGiangVien, l.TenLopTinChi
            FROM PhanCongGiangDay pc
            JOIN GiangVien gv ON pc.MaGiangVien = gv.MaGiangVien
            JOIN Nguoi n ON gv.MaDinhDanh = n.MaDinhDanh
            JOIN LopTinChi l ON pc.MaLopTinChi = l.MaLopTinChi
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/assignments', async (req, res) => {
    const { MaGiangVien, MaLopTinChi, MaHocKy, SoTiet, DonGiaTiet } = req.body;
    console.log(`[POST /api/assignments] Received:`, { MaGiangVien, MaLopTinChi, MaHocKy, SoTiet, DonGiaTiet });
    try {
        await pool.request()
            .input('MaGiangVien', sql.VarChar(20), MaGiangVien)
            .input('MaLopTinChi', sql.VarChar(20), MaLopTinChi)
            .input('MaHocKy', sql.VarChar(20), MaHocKy)
            .input('SoTiet', sql.Int, SoTiet)
            .input('DonGiaTiet', sql.Decimal(18, 2), DonGiaTiet)
            .execute('sp_PhanCongGiangDay');
        console.log(`[POST /api/assignments] Success: GV=${MaGiangVien} -> Lop=${MaLopTinChi}`);
        res.json({ message: 'Phân công giảng dạy thành công!' });
    } catch (err) {
        console.error(`[POST /api/assignments] Error:`, err.message);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/assignments', async (req, res) => {
    const { MaGiangVien, MaLopTinChi } = req.body;
    try {
        await pool.request()
            .input('MaGiangVien', sql.VarChar(20), MaGiangVien)
            .input('MaLopTinChi', sql.VarChar(20), MaLopTinChi)
            .query('DELETE FROM PhanCongGiangDay WHERE MaGiangVien = @MaGiangVien AND MaLopTinChi = @MaLopTinChi');
        res.json({ message: 'Assignment deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2.8 Schedule (LichHoc)
app.get('/api/schedule', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT lh.*, l.TenLopTinChi, p.TenPhongHoc
            FROM LichHoc lh
            JOIN LopTinChi l ON lh.MaLopTinChi = l.MaLopTinChi
            JOIN PhongHoc p ON lh.MaPhongHoc = p.MaPhongHoc
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/schedule', async (req, res) => {
    const { MaLopTinChi, MaPhongHoc, Thu, TietHoc, ThoiGianBatDau, ThoiGianKetThuc } = req.body;
    try {
        await pool.request()
            .input('MaLopTinChi', sql.VarChar(20), MaLopTinChi)
            .input('MaPhongHoc', sql.VarChar(20), MaPhongHoc)
            .input('Thu', sql.NVarChar(20), Thu)
            .input('TietHoc', sql.VarChar(20), TietHoc)
            .input('ThoiGianBatDau', sql.Time, ThoiGianBatDau)
            .input('ThoiGianKetThuc', sql.Time, ThoiGianKetThuc)
            .query('INSERT INTO LichHoc (MaLopTinChi, MaPhongHoc, Thu, TietHoc, ThoiGianBatDau, ThoiGianKetThuc) VALUES (@MaLopTinChi, @MaPhongHoc, @Thu, @TietHoc, @ThoiGianBatDau, @ThoiGianKetThuc)');
        res.json({ message: 'Schedule created' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/schedule', async (req, res) => {
    const { MaLopTinChi, MaPhongHoc, Thu, TietHoc } = req.body;
    try {
        await pool.request()
            .input('MaLopTinChi', sql.VarChar(20), MaLopTinChi)
            .input('MaPhongHoc', sql.VarChar(20), MaPhongHoc)
            .input('Thu', sql.NVarChar(20), Thu)
            .input('TietHoc', sql.VarChar(20), TietHoc)
            .query('DELETE FROM LichHoc WHERE MaLopTinChi = @MaLopTinChi AND MaPhongHoc = @MaPhongHoc AND Thu = @Thu AND TietHoc = @TietHoc');
        res.json({ message: 'Schedule deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Courses (MonHoc)
app.get('/api/courses', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT m.*, k.TenKhoa, cn.TenChuyenNganh 
            FROM MonHoc m
            LEFT JOIN Khoa k ON m.MaKhoa = k.MaKhoa
            LEFT JOIN ChuyenNganh cn ON m.MaNganh = cn.MaNganh
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/courses', async (req, res) => {
    const { MaMonHoc, TenMonHoc, SoTinChi, MaKhoa, MaNganh, LoaiMon } = req.body;
    // Ràng buộc: MaNganh null => môn cơ bản
    const resolvedMaNganh = MaNganh || null;
    const resolvedLoaiMon = !resolvedMaNganh ? 'CoBan' : (LoaiMon || 'ChuyenNganh');
    try {
        await pool.request()
            .input('MaMonHoc', sql.VarChar(20), MaMonHoc)
            .input('TenMonHoc', sql.NVarChar(100), TenMonHoc)
            .input('SoTinChi', sql.Int, SoTinChi)
            .input('MaKhoa', sql.VarChar(20), MaKhoa)
            .input('MaNganh', sql.VarChar(20), resolvedMaNganh)
            .input('LoaiMon', sql.NVarChar(20), resolvedLoaiMon)
            .query('INSERT INTO MonHoc (MaMonHoc, TenMonHoc, SoTinChi, MaKhoa, MaNganh, LoaiMon) VALUES (@MaMonHoc, @TenMonHoc, @SoTinChi, @MaKhoa, @MaNganh, @LoaiMon)');
        res.json({ message: 'Course created', id: MaMonHoc });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/courses/:id', async (req, res) => {
    const { id } = req.params;
    const { TenMonHoc, SoTinChi, MaKhoa, MaNganh, LoaiMon } = req.body;
    // Ràng buộc: MaNganh null => môn cơ bản
    const resolvedMaNganh = MaNganh || null;
    const resolvedLoaiMon = !resolvedMaNganh ? 'CoBan' : (LoaiMon || 'ChuyenNganh');
    try {
        await pool.request()
            .input('TenMonHoc', sql.NVarChar(100), TenMonHoc)
            .input('SoTinChi', sql.Int, SoTinChi)
            .input('MaKhoa', sql.VarChar(20), MaKhoa)
            .input('MaNganh', sql.VarChar(20), resolvedMaNganh)
            .input('LoaiMon', sql.NVarChar(20), resolvedLoaiMon)
            .input('MaMonHoc', sql.VarChar(20), id)
            .query('UPDATE MonHoc SET TenMonHoc = @TenMonHoc, SoTinChi = @SoTinChi, MaKhoa = @MaKhoa, MaNganh = @MaNganh, LoaiMon = @LoaiMon WHERE MaMonHoc = @MaMonHoc');
        res.json({ message: 'Course updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/courses/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.request()
            .input('MaMonHoc', sql.VarChar(20), id)
            .query('DELETE FROM MonHoc WHERE MaMonHoc = @MaMonHoc');
        res.json({ message: 'Course deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3.1 Prerequisites (YeuCauMonHoc)
app.get('/api/courses/:id/prerequisites', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.request()
            .input('MaMonHoc', sql.VarChar(20), id)
            .query(`
                SELECT yc.MaMonHocTienQuyet, mh.TenMonHoc, mh.SoTinChi
                FROM YeuCauMonHoc yc
                JOIN MonHoc mh ON yc.MaMonHocTienQuyet = mh.MaMonHoc
                WHERE yc.MaMonHocSau = @MaMonHoc
            `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/courses/:id/prerequisites', async (req, res) => {
    const { id } = req.params;
    const { MaMonTienQuyet } = req.body;

    if (!MaMonTienQuyet) return res.status(400).json({ error: 'Vui lòng chọn môn tiên quyết.' });
    if (MaMonTienQuyet === id) return res.status(400).json({ error: 'Môn học không thể là tiên quyết của chính nó.' });

    try {
        // Kiểm tra đã tồn tại chưa
        const exists = await pool.request()
            .input('MaMonHoc', sql.VarChar(20), id)
            .input('MaMonTienQuyet', sql.VarChar(20), MaMonTienQuyet)
            .query('SELECT 1 FROM YeuCauMonHoc WHERE MaMonHocSau = @MaMonHoc AND MaMonHocTienQuyet = @MaMonTienQuyet');
        if (exists.recordset.length > 0) return res.status(400).json({ error: 'Môn tiên quyết này đã được thêm rồi.' });

        await pool.request()
            .input('MaMonHoc', sql.VarChar(20), id)
            .input('MaMonTienQuyet', sql.VarChar(20), MaMonTienQuyet)
            .query('INSERT INTO YeuCauMonHoc (MaMonHocSau, MaMonHocTienQuyet) VALUES (@MaMonHoc, @MaMonTienQuyet)');
        res.json({ message: 'Đã thêm môn tiên quyết.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/courses/:id/prerequisites/:preId', async (req, res) => {
    const { id, preId } = req.params;
    try {
        await pool.request()
            .input('MaMonHoc', sql.VarChar(20), id)
            .input('MaMonTienQuyet', sql.VarChar(20), preId)
            .query('DELETE FROM YeuCauMonHoc WHERE MaMonHocSau = @MaMonHoc AND MaMonHocTienQuyet = @MaMonTienQuyet');
        res.json({ message: 'Đã xóa môn tiên quyết.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Classes (LopTinChi)
app.get('/api/classes', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT l.*, m.TenMonHoc
            FROM LopTinChi l
            JOIN MonHoc m ON l.MaMonHoc = m.MaMonHoc
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/classes', async (req, res) => {
    const { MaLopTinChi, TenLopTinChi, MaMonHoc, SiSoToiDa, SiSoThucTe, MaHocKy } = req.body;
    try {
        await pool.request()
            .input('MaLopTinChi', sql.VarChar(20), MaLopTinChi)
            .input('TenLopTinChi', sql.NVarChar(100), TenLopTinChi)
            .input('MaMonHoc', sql.VarChar(20), MaMonHoc)
            .input('SiSoToiDa', sql.Int, SiSoToiDa)
            .input('SiSoThucTe', sql.Int, SiSoThucTe)
            .input('MaHocKy', sql.VarChar(20), MaHocKy)
            .query('INSERT INTO LopTinChi (MaLopTinChi, TenLopTinChi, MaMonHoc, SiSoToiDa, SiSoThucTe, MaHocKy) VALUES (@MaLopTinChi, @TenLopTinChi, @MaMonHoc, @SiSoToiDa, @SiSoThucTe, @MaHocKy)');
        res.json({ message: 'Class created', id: MaLopTinChi });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/classes/:id', async (req, res) => {
    const { id } = req.params;
    const { TenLopTinChi, MaMonHoc, SiSoToiDa, SiSoThucTe, MaHocKy } = req.body;
    try {
        await pool.request()
            .input('TenLopTinChi', sql.NVarChar(100), TenLopTinChi)
            .input('MaMonHoc', sql.VarChar(20), MaMonHoc)
            .input('SiSoToiDa', sql.Int, SiSoToiDa)
            .input('SiSoThucTe', sql.Int, SiSoThucTe)
            .input('MaHocKy', sql.VarChar(20), MaHocKy)
            .input('MaLopTinChi', sql.VarChar(20), id)
            .query('UPDATE LopTinChi SET TenLopTinChi = @TenLopTinChi, MaMonHoc = @MaMonHoc, SiSoToiDa = @SiSoToiDa, SiSoThucTe = @SiSoThucTe, MaHocKy = @MaHocKy WHERE MaLopTinChi = @MaLopTinChi');
        res.json({ message: 'Class updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/classes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.request()
            .input('MaLopTinChi', sql.VarChar(20), id)
            .query('DELETE FROM LopTinChi WHERE MaLopTinChi = @MaLopTinChi');
        res.json({ message: 'Class deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. Registration (DangKyTinChi)
app.post('/api/register', async (req, res) => {
    const { MaSinhVien, MaLopTinChi, MaHocKy } = req.body;
    console.log(`[POST /api/register] Received:`, { MaSinhVien, MaLopTinChi, MaHocKy });
    try {
        await pool.request()
            .input('MaSinhVien', sql.VarChar(20), MaSinhVien)
            .input('MaLopTinChi', sql.VarChar(20), MaLopTinChi)
            .input('MaHocKy', sql.VarChar(20), MaHocKy)
            .execute('sp_DangKyTinChi');
        console.log(`[POST /api/register] Success: SV=${MaSinhVien} -> Lop=${MaLopTinChi} (HK=${MaHocKy})`);
        res.json({ message: 'Đăng ký tín chỉ thành công!' });
    } catch (err) {
        console.error(`[POST /api/register] Error:`, err.message);
        res.status(500).json({ error: err.message });
    }
});

// Dashboard Statistics API
app.get('/api/stats/dashboard', async (req, res) => {
    try {
        const stats = {};

        const studentCount = await pool.request().query('SELECT COUNT(*) as total FROM SinhVien');
        stats.totalStudents = studentCount.recordset[0].total;

        const regCount = await pool.request().query('SELECT COUNT(*) as total FROM DangKyTinChi');
        stats.totalRegistrations = regCount.recordset[0].total;

        const classCount = await pool.request().query('SELECT COUNT(*) as total FROM LopTinChi');
        stats.totalClasses = classCount.recordset[0].total;

        const courseCount = await pool.request().query('SELECT COUNT(*) as total FROM MonHoc');
        stats.totalCourses = courseCount.recordset[0].total;

        const lecturerCount = await pool.request().query('SELECT COUNT(*) as total FROM GiangVien');
        stats.totalLecturers = lecturerCount.recordset[0].total;

        const deptCount = await pool.request().query('SELECT COUNT(*) as total FROM Khoa');
        stats.totalDepartments = deptCount.recordset[0].total;

        res.json({ data: stats });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Statistical Reports
app.get('/api/stats/gpa', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT sv.MaSinhVien, n.HoTen, AVG(dktc.DiemTongKet) as DTB
            FROM SinhVien sv
            JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
            LEFT JOIN DangKyTinChi dktc ON sv.MaSinhVien = dktc.MaSinhVien
            GROUP BY sv.MaSinhVien, n.HoTen
            ORDER BY DTB DESC
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Student Statistics APIs
app.get('/api/stats/student-grades', async (req, res) => {
    try {
        const result = await pool.request().query(`
            SELECT 
                sv.MaSinhVien,
                n.HoTen,
                cn.TenChuyenNganh,
                nk.TenNienHoc,
                COALESCE(SUM(mh.SoTinChi * dktc.DiemTongKet) / NULLIF(SUM(mh.SoTinChi), 0), 0) as DiemTB,
                COALESCE(SUM(mh.SoTinChi), 0) as TongTinChi,
                COUNT(DISTINCT dktc.MaLopTinChi) as SoMonHoc
            FROM SinhVien sv
            JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
            LEFT JOIN ChuyenNganh cn ON sv.MaNganh = cn.MaNganh
            LEFT JOIN NienKhoa nk ON sv.MaNienHoc = nk.MaNienHoc
            LEFT JOIN DangKyTinChi dktc ON sv.MaSinhVien = dktc.MaSinhVien
            LEFT JOIN LopTinChi ltc ON dktc.MaLopTinChi = ltc.MaLopTinChi
            LEFT JOIN MonHoc mh ON ltc.MaMonHoc = mh.MaMonHoc
            GROUP BY sv.MaSinhVien, n.HoTen, cn.TenChuyenNganh, nk.TenNienHoc
            ORDER BY DiemTB DESC
        `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/stats/student-warnings', async (req, res) => {
    const threshold = parseFloat(req.query.threshold) || 5.0;
    try {
        const result = await pool.request()
            .input('threshold', sql.Float, threshold)
            .query(`
                SELECT 
                    sv.MaSinhVien,
                    n.HoTen,
                    cn.TenChuyenNganh,
                    COALESCE(SUM(mh.SoTinChi * dktc.DiemTongKet) / NULLIF(SUM(mh.SoTinChi), 0), 0) as DiemTB,
                    COALESCE(SUM(mh.SoTinChi), 0) as TongTinChi,
                    COALESCE(SUM(CASE WHEN dktc.DiemTongKet < 5.0 THEN mh.SoTinChi ELSE 0 END), 0) as TinChiNo
                FROM SinhVien sv
                JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
                LEFT JOIN ChuyenNganh cn ON sv.MaNganh = cn.MaNganh
                LEFT JOIN DangKyTinChi dktc ON sv.MaSinhVien = dktc.MaSinhVien
                LEFT JOIN LopTinChi ltc ON dktc.MaLopTinChi = ltc.MaLopTinChi
                LEFT JOIN MonHoc mh ON ltc.MaMonHoc = mh.MaMonHoc
                GROUP BY sv.MaSinhVien, n.HoTen, cn.TenChuyenNganh
                HAVING COALESCE(SUM(mh.SoTinChi * dktc.DiemTongKet) / NULLIF(SUM(mh.SoTinChi), 0), 0) < @threshold
                ORDER BY DiemTB ASC
            `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Lecturer Salary APIs
app.get('/api/stats/lecturer-salary', async (req, res) => {
    const semester = req.query.semester;

    try {
        let query = `
            SELECT 
                gv.MaGiangVien,
                n.HoTen,
                k.TenKhoa,
                COALESCE(SUM(pc.SoTiet), 0) as TongSoTiet,
                COALESCE(SUM(pc.SoTiet * pc.DonGiaTiet) / 4.0, 0) as LuongThang,
                COUNT(DISTINCT pc.MaLopTinChi) as SoLop
            FROM GiangVien gv
            JOIN Nguoi n ON gv.MaDinhDanh = n.MaDinhDanh
            LEFT JOIN Khoa k ON gv.MaKhoa = k.MaKhoa
            LEFT JOIN PhanCongGiangDay pc ON gv.MaGiangVien = pc.MaGiangVien
            LEFT JOIN LopTinChi ltc ON pc.MaLopTinChi = ltc.MaLopTinChi
        `;

        const request = pool.request();

        if (semester) {
            query += ` WHERE ltc.MaHocKy = @semester`;
            request.input('semester', sql.VarChar(20), semester);
        }

        query += `
            GROUP BY gv.MaGiangVien, n.HoTen, k.TenKhoa
            ORDER BY LuongThang DESC
        `;

        const result = await request.query(query);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/stats/lecturer-warnings', async (req, res) => {
    const semester = req.query.semester;
    const minHours = parseFloat(req.query.minHours) || 120;

    try {
        let query = `
            SELECT 
                gv.MaGiangVien,
                n.HoTen,
                k.TenKhoa,
                COALESCE(SUM(pc.SoTiet), 0) as TongSoTiet,
                COUNT(DISTINCT pc.MaLopTinChi) as SoLop
            FROM GiangVien gv
            JOIN Nguoi n ON gv.MaDinhDanh = n.MaDinhDanh
            LEFT JOIN Khoa k ON gv.MaKhoa = k.MaKhoa
            LEFT JOIN PhanCongGiangDay pc ON gv.MaGiangVien = pc.MaGiangVien
            LEFT JOIN LopTinChi ltc ON pc.MaLopTinChi = ltc.MaLopTinChi
        `;

        const request = pool.request().input('minHours', sql.Float, minHours);

        if (semester) {
            query += ` WHERE ltc.MaHocKy = @semester`;
            request.input('semester', sql.VarChar(20), semester);
        }

        query += `
            GROUP BY gv.MaGiangVien, n.HoTen, k.TenKhoa
            HAVING COALESCE(SUM(pc.SoTiet), 0) < @minHours
            ORDER BY TongSoTiet ASC
        `;

        const result = await request.query(query);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Grade Management APIs
app.get('/api/classes/:classId/students', async (req, res) => {
    const { classId } = req.params;
    try {
        const result = await pool.request()
            .input('classId', sql.VarChar(20), classId)
            .query(`
                SELECT 
                    sv.MaSinhVien,
                    n.HoTen,
                    n.Email,
                    dktc.DiemChuyenCan,
                    dktc.DiemKiemTra,
                    dktc.DiemThi,
                    dktc.DiemTongKet,
                    dktc.ThoiGianDangKy
                FROM DangKyTinChi dktc
                JOIN SinhVien sv ON dktc.MaSinhVien = sv.MaSinhVien
                JOIN Nguoi n ON sv.MaDinhDanh = n.MaDinhDanh
                WHERE dktc.MaLopTinChi = @classId
                ORDER BY sv.MaSinhVien
            `);
        res.json({ data: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/grades/:classId/:studentId', async (req, res) => {
    const { classId, studentId } = req.params;
    const { DiemChuyenCan, DiemKiemTra, DiemThi, DiemTongKet } = req.body;

    try {
        const result = await pool.request()
            .input('DiemChuyenCan', sql.Float, DiemChuyenCan)
            .input('DiemKiemTra', sql.Float, DiemKiemTra)
            .input('DiemThi', sql.Float, DiemThi)
            .input('DiemTongKet', sql.Float, DiemTongKet)
            .input('classId', sql.VarChar(20), classId)
            .input('studentId', sql.VarChar(20), studentId)
            .query(`
                UPDATE DangKyTinChi 
                SET DiemChuyenCan = @DiemChuyenCan, DiemKiemTra = @DiemKiemTra, 
                    DiemThi = @DiemThi, DiemTongKet = @DiemTongKet
                WHERE MaLopTinChi = @classId AND MaSinhVien = @studentId
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Không tìm thấy bản ghi' });
        }
        res.json({ message: 'Cập nhật điểm thành công' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Initialize database and start server
initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
});
