-- Create Tables

CREATE TABLE IF NOT EXISTS Khoa (
    MaKhoa TEXT PRIMARY KEY,
    TenKhoa TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ChuyenNganh (
    MaChuyenNganh TEXT PRIMARY KEY,
    TenChuyenNganh TEXT NOT NULL,
    MaKhoa TEXT NOT NULL,
    FOREIGN KEY (MaKhoa) REFERENCES Khoa(MaKhoa)
);

CREATE TABLE IF NOT EXISTS NienKhoa (
    MaNienKhoa TEXT PRIMARY KEY,
    TenNienKhoa TEXT NOT NULL,
    NamBatDau INTEGER,
    NamKetThuc INTEGER
);

CREATE TABLE IF NOT EXISTS Nguoi (
    MaDinhDanh TEXT PRIMARY KEY,
    HoTen TEXT NOT NULL,
    GioiTinh TEXT CHECK(GioiTinh IN ('Nam', 'Nu')),
    NgaySinh DATE,
    Email TEXT,
    SoDienThoai TEXT
);

CREATE TABLE IF NOT EXISTS SinhVien (
    MaSinhVien TEXT PRIMARY KEY,
    MaDinhDanh TEXT NOT NULL,
    HinhThucDaoTao TEXT,
    MaChuyenNganh TEXT NOT NULL,
    MaNienKhoa TEXT NOT NULL,
    FOREIGN KEY (MaDinhDanh) REFERENCES Nguoi(MaDinhDanh),
    FOREIGN KEY (MaChuyenNganh) REFERENCES ChuyenNganh(MaChuyenNganh),
    FOREIGN KEY (MaNienKhoa) REFERENCES NienKhoa(MaNienKhoa)
);

CREATE TABLE IF NOT EXISTS GiangVien (
    MaGiangVien TEXT PRIMARY KEY,
    MaDinhDanh TEXT NOT NULL,
    HocVi TEXT,
    HeSoLuong REAL,
    MaKhoa TEXT NOT NULL,
    FOREIGN KEY (MaDinhDanh) REFERENCES Nguoi(MaDinhDanh),
    FOREIGN KEY (MaKhoa) REFERENCES Khoa(MaKhoa)
);

CREATE TABLE IF NOT EXISTS MonHoc (
    MaMonHoc TEXT PRIMARY KEY,
    TenMonHoc TEXT NOT NULL,
    SoTinChi INTEGER CHECK(SoTinChi > 0),
    MaKhoa TEXT NOT NULL,
    FOREIGN KEY (MaKhoa) REFERENCES Khoa(MaKhoa)
);

CREATE TABLE IF NOT EXISTS YeuCauMonHoc (
    MaMonHoc TEXT,
    MaMonTienQuyet TEXT,
    MonHocSau TEXT, -- Optional info, or could be inferred
    PRIMARY KEY (MaMonHoc, MaMonTienQuyet),
    FOREIGN KEY (MaMonHoc) REFERENCES MonHoc(MaMonHoc),
    FOREIGN KEY (MaMonTienQuyet) REFERENCES MonHoc(MaMonHoc)
);

CREATE TABLE IF NOT EXISTS HocKy (
    MaHocKy TEXT PRIMARY KEY,
    TenHocKy TEXT NOT NULL,
    NgayBatDau DATE,
    NgayKetThuc DATE
);

CREATE TABLE IF NOT EXISTS PhongHoc (
    MaPhongHoc TEXT PRIMARY KEY,
    TenPhongHoc TEXT NOT NULL,
    LoaiPhong TEXT,
    SucChua INTEGER CHECK(SucChua > 0)
);

CREATE TABLE IF NOT EXISTS LopTinChi (
    MaLopTinChi TEXT PRIMARY KEY,
    TenLopTinChi TEXT NOT NULL,
    SiSoThucTe INTEGER DEFAULT 0,
    SiSoToiDa INTEGER NOT NULL,
    MaMonHoc TEXT NOT NULL,
    MaHocKy TEXT NOT NULL,
    FOREIGN KEY (MaMonHoc) REFERENCES MonHoc(MaMonHoc),
    FOREIGN KEY (MaHocKy) REFERENCES HocKy(MaHocKy)
);

CREATE TABLE IF NOT EXISTS DangKyTinChi (
    MaSinhVien TEXT,
    MaLopTinChi TEXT,
    ThoiGianDangKy DATETIME DEFAULT CURRENT_TIMESTAMP,
    TrangThai TEXT DEFAULT 'DaDangKy',
    DiemChuyenCan REAL,
    DiemKiemTra REAL,
    DiemThi REAL,
    DiemTongKet REAL, -- Derived or stored for performance
    PRIMARY KEY (MaSinhVien, MaLopTinChi),
    FOREIGN KEY (MaSinhVien) REFERENCES SinhVien(MaSinhVien),
    FOREIGN KEY (MaLopTinChi) REFERENCES LopTinChi(MaLopTinChi)
);

CREATE TABLE IF NOT EXISTS PhanCongGiangDay (
    MaGiangVien TEXT,
    MaLopTinChi TEXT,
    SốTiet INTEGER,
    DonGiaTiet REAL,
    Luong REAL, -- Derived
    PRIMARY KEY (MaGiangVien, MaLopTinChi),
    FOREIGN KEY (MaGiangVien) REFERENCES GiangVien(MaGiangVien),
    FOREIGN KEY (MaLopTinChi) REFERENCES LopTinChi(MaLopTinChi)
);

CREATE TABLE IF NOT EXISTS LichHoc (
    MaLopTinChi TEXT,
    MaPhongHoc TEXT,
    Thu TEXT CHECK(Thu IN ('2', '3', '4', '5', '6', '7', 'CN')),
    TietHoc INTEGER, -- Using starting period or bitmask, simplified as starting period for now or specific period
    ThoiGianBatDau TIME,
    ThoiGianKetThuc TIME,
    PRIMARY KEY (MaLopTinChi, MaPhongHoc, Thu, TietHoc),
    FOREIGN KEY (MaLopTinChi) REFERENCES LopTinChi(MaLopTinChi),
    FOREIGN KEY (MaPhongHoc) REFERENCES PhongHoc(MaPhongHoc)
);
