USE DaiHocSo;
GO

CREATE PROCEDURE sp_DangKyTinChi
    @MaSinhVien VARCHAR(20),
    @MaLopTinChi VARCHAR(20),
    @MaHocKy VARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRANSACTION;

    -- Kiem tra 1: Lop tin chi co thuoc hoc ky dung khong
    IF NOT EXISTS (
        SELECT 1 FROM LopTinChi
        WHERE MaLopTinChi = @MaLopTinChi AND MaHocKy = @MaHocKy
    )
    BEGIN
        ROLLBACK;
        RAISERROR(N'Lop tin chi khong thuoc hoc ky duoc chi dinh.', 16, 1);
        RETURN;
    END

    -- Kiem tra 2: Sinh vien da dang ky lop nay chua
    IF EXISTS (
        SELECT 1 FROM DangKyTinChi
        WHERE MaSinhVien = @MaSinhVien AND MaLopTinChi = @MaLopTinChi
    )
    BEGIN
        ROLLBACK;
        RAISERROR(N'Sinh vien da dang ky lop nay roi.', 16, 1);
        RETURN;
    END

    -- Kiem tra 3: Khong hoc cung mot mon 2 lan trong 1 hoc ky
    DECLARE @MaMonHocMoi VARCHAR(20);
    SELECT @MaMonHocMoi = MaMonHoc FROM LopTinChi WHERE MaLopTinChi = @MaLopTinChi;

    IF EXISTS (
        SELECT 1
        FROM DangKyTinChi dktc
        JOIN LopTinChi ltc ON dktc.MaLopTinChi = ltc.MaLopTinChi
        WHERE dktc.MaSinhVien = @MaSinhVien
          AND ltc.MaHocKy = @MaHocKy
          AND ltc.MaMonHoc = @MaMonHocMoi
    )
    BEGIN
        ROLLBACK;
        RAISERROR(N'Sinh vien khong the hoc cung mot mon 2 lan trong mot hoc ky.', 16, 1);
        RETURN;
    END

    -- Kiem tra 4: Toi da 20 tin chi moi hoc ky
    DECLARE @TinChiDaDangKy INT;
    SELECT @TinChiDaDangKy = ISNULL(SUM(mh.SoTinChi), 0)
    FROM DangKyTinChi dktc
    JOIN LopTinChi ltc ON dktc.MaLopTinChi = ltc.MaLopTinChi
    JOIN MonHoc mh ON ltc.MaMonHoc = mh.MaMonHoc
    WHERE dktc.MaSinhVien = @MaSinhVien AND ltc.MaHocKy = @MaHocKy;

    DECLARE @TinChiMon INT;
    SELECT @TinChiMon = mh.SoTinChi
    FROM MonHoc mh
    JOIN LopTinChi ltc ON ltc.MaMonHoc = mh.MaMonHoc
    WHERE ltc.MaLopTinChi = @MaLopTinChi;

    IF (@TinChiDaDangKy + @TinChiMon) > 20
    BEGIN
        ROLLBACK;
        RAISERROR(N'Sinh vien da dang ky du 20 tin chi trong hoc ky nay.', 16, 1);
        RETURN;
    END

    -- Kiem tra 5: Mon hoc tien quyet
    IF EXISTS (
        SELECT 1 FROM YeuCauMonHoc yc
        WHERE yc.MaMonHocSau = @MaMonHocMoi
          AND NOT EXISTS (
              SELECT 1
              FROM DangKyTinChi dktc2
              JOIN LopTinChi ltc2 ON dktc2.MaLopTinChi = ltc2.MaLopTinChi
              WHERE dktc2.MaSinhVien = @MaSinhVien
                AND ltc2.MaMonHoc = yc.MaMonHocTienQuyet
                AND dktc2.DiemTongKet >= 5.0
          )
    )
    BEGIN
        ROLLBACK;
        RAISERROR(N'Sinh vien chua hoan thanh cac mon tien quyet cua mon hoc nay.', 16, 1);
        RETURN;
    END

    -- Kiem tra 6: Toi da 3 mon ngoai chuyen nganh (tru mon co ban)
    DECLARE @LoaiMonMoi NVARCHAR(20);
    DECLARE @MaNganhMon VARCHAR(20);
    DECLARE @MaNganhSV VARCHAR(20);

    SELECT @LoaiMonMoi = mh.LoaiMon, @MaNganhMon = mh.MaNganh
    FROM MonHoc mh
    JOIN LopTinChi ltc ON ltc.MaMonHoc = mh.MaMonHoc
    WHERE ltc.MaLopTinChi = @MaLopTinChi;

    SELECT @MaNganhSV = MaNganh FROM SinhVien WHERE MaSinhVien = @MaSinhVien;

    IF @LoaiMonMoi = N'ChuyenNganh' AND (@MaNganhMon IS NULL OR @MaNganhMon <> @MaNganhSV)
    BEGIN
        DECLARE @SoMonNgoaiNganh INT;
        SELECT @SoMonNgoaiNganh = COUNT(DISTINCT ltc2.MaMonHoc)
        FROM DangKyTinChi dktc2
        JOIN LopTinChi ltc2 ON dktc2.MaLopTinChi = ltc2.MaLopTinChi
        JOIN MonHoc mh2 ON ltc2.MaMonHoc = mh2.MaMonHoc
        WHERE dktc2.MaSinhVien = @MaSinhVien
          AND mh2.LoaiMon = N'ChuyenNganh'
          AND (mh2.MaNganh IS NULL OR mh2.MaNganh <> @MaNganhSV);

        IF @SoMonNgoaiNganh >= 3
        BEGIN
            ROLLBACK;
            RAISERROR(N'Sinh vien da hoc du 3 mon ngoai chuyen nganh. Khong the dang ky them.', 16, 1);
            RETURN;
        END
    END

    -- Kiem tra 7: Si so lop hoc
    DECLARE @SiSoToiDa INT, @SiSoThucTe INT;
    SELECT @SiSoToiDa = SiSoToiDa, @SiSoThucTe = SiSoThucTe
    FROM LopTinChi WHERE MaLopTinChi = @MaLopTinChi;

    IF @SiSoThucTe >= @SiSoToiDa
    BEGIN
        ROLLBACK;
        RAISERROR(N'Lop tin chi da du so luong sinh vien toi da.', 16, 1);
        RETURN;
    END

    -- Thuc hien dang ky
    INSERT INTO DangKyTinChi (MaSinhVien, MaLopTinChi, ThoiGianDangKy, TrangThai)
    VALUES (@MaSinhVien, @MaLopTinChi, GETDATE(), N'DaDangKy');

    UPDATE LopTinChi
    SET SiSoThucTe = SiSoThucTe + 1
    WHERE MaLopTinChi = @MaLopTinChi;

    COMMIT;
END
GO

PRINT N'sp_DangKyTinChi da duoc tao thanh cong!';
GO
