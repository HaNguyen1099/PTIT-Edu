USE DaiHocSo;
GO

-- =============================================
-- BƯỚC 1: Thêm cột MaNganh và LoaiMon vào bảng MonHoc
-- =============================================
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('MonHoc') AND name = 'MaNganh')
BEGIN
    ALTER TABLE MonHoc ADD MaNganh VARCHAR(20) NULL;
    PRINT N'Đã thêm cột MaNganh vào bảng MonHoc.';
END
ELSE
    PRINT N'Cột MaNganh đã tồn tại.';

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('MonHoc') AND name = 'LoaiMon')
BEGIN
    ALTER TABLE MonHoc ADD LoaiMon NVARCHAR(20) NOT NULL DEFAULT N'ChuyenNganh';
    PRINT N'Đã thêm cột LoaiMon vào bảng MonHoc.';
END
ELSE
    PRINT N'Cột LoaiMon đã tồn tại.';
GO

-- Thêm FK constraint nếu chưa có
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_MonHoc_ChuyenNganh')
BEGIN
    ALTER TABLE MonHoc ADD CONSTRAINT FK_MonHoc_ChuyenNganh
        FOREIGN KEY (MaNganh) REFERENCES ChuyenNganh(MaNganh);
    PRINT N'Đã thêm FK_MonHoc_ChuyenNganh.';
END
GO

-- Thêm CHECK constraint nếu chưa có
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_MonHoc_LoaiMon')
BEGIN
    ALTER TABLE MonHoc ADD CONSTRAINT CK_MonHoc_LoaiMon
        CHECK (LoaiMon IN (N'CoBan', N'ChuyenNganh'));
    PRINT N'Đã thêm CK_MonHoc_LoaiMon.';
END
GO

-- =============================================
-- BƯỚC 2: Cập nhật dữ liệu môn học hiện có
-- Gán MaNganh dựa trên MaKhoa (tạm thời dùng ngành đầu tiên của khoa đó)
-- Các môn cần được phân loại thủ công trong SSMS sau khi chạy script này
-- =============================================
PRINT N'Dữ liệu môn học hiện tại cần được phân loại thủ công (LoaiMon, MaNganh).';
PRINT N'Mặc định: tất cả môn hiện có LoaiMon = ''ChuyenNganh'', MaNganh = NULL.';
PRINT N'Hãy cập nhật dữ liệu theo thực tế trong SSMS.';
GO

-- =============================================
-- BƯỚC 3: Cập nhật Stored Procedure sp_DangKyTinChi
-- Thêm kiểm tra tối đa 3 môn ngoài chuyên ngành
-- =============================================
IF OBJECT_ID('sp_DangKyTinChi', 'P') IS NOT NULL
    DROP PROCEDURE sp_DangKyTinChi;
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

    -- =========================================
    -- Kiểm tra 1: Lớp tín chỉ có thuộc học kỳ đúng không
    -- =========================================
    IF NOT EXISTS (
        SELECT 1 FROM LopTinChi
        WHERE MaLopTinChi = @MaLopTinChi AND MaHocKy = @MaHocKy
    )
    BEGIN
        ROLLBACK;
        RAISERROR(N'Lớp tín chỉ không thuộc học kỳ được chỉ định.', 16, 1);
        RETURN;
    END

    -- =========================================
    -- Kiểm tra 2: Sinh viên đã đăng ký lớp này chưa
    -- =========================================
    IF EXISTS (
        SELECT 1 FROM DangKyTinChi
        WHERE MaSinhVien = @MaSinhVien AND MaLopTinChi = @MaLopTinChi
    )
    BEGIN
        ROLLBACK;
        RAISERROR(N'Sinh viên đã đăng ký lớp này rồi.', 16, 1);
        RETURN;
    END

    -- =========================================
    -- Kiểm tra 3: Không học cùng một môn 2 lần trong 1 học kỳ
    -- =========================================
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
        RAISERROR(N'Sinh viên không thể học cùng một môn 2 lần trong một học kỳ.', 16, 1);
        RETURN;
    END

    -- =========================================
    -- Kiểm tra 4: Tối đa 20 tín chỉ mỗi học kỳ
    -- =========================================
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
        RAISERROR(N'Sinh viên đã đăng ký đủ 20 tín chỉ trong học kỳ này. Không thể đăng ký thêm.', 16, 1);
        RETURN;
    END

    -- =========================================
    -- Kiểm tra 5: Môn học tiên quyết
    -- =========================================
    IF EXISTS (
        SELECT 1 FROM YeuCauMonHoc yc
        WHERE yc.MaMonHoc = @MaMonHocMoi
          AND NOT EXISTS (
              SELECT 1
              FROM DangKyTinChi dktc2
              JOIN LopTinChi ltc2 ON dktc2.MaLopTinChi = ltc2.MaLopTinChi
              WHERE dktc2.MaSinhVien = @MaSinhVien
                AND ltc2.MaMonHoc = yc.MaMonTienQuyet
                AND dktc2.DiemTongKet >= 5.0
          )
    )
    BEGIN
        ROLLBACK;
        RAISERROR(N'Sinh viên chưa hoàn thành các môn tiên quyết của môn học này.', 16, 1);
        RETURN;
    END

    -- =========================================
    -- Kiểm tra 6: Tối đa 3 môn ngoài chuyên ngành (trừ môn cơ bản)
    -- =========================================
    DECLARE @LoaiMonMoi NVARCHAR(20);
    DECLARE @MaNganhMon VARCHAR(20);
    DECLARE @MaNganhSV VARCHAR(20);

    SELECT @LoaiMonMoi = mh.LoaiMon, @MaNganhMon = mh.MaNganh
    FROM MonHoc mh
    JOIN LopTinChi ltc ON ltc.MaMonHoc = mh.MaMonHoc
    WHERE ltc.MaLopTinChi = @MaLopTinChi;

    SELECT @MaNganhSV = MaNganh FROM SinhVien WHERE MaSinhVien = @MaSinhVien;

    -- Chỉ kiểm tra nếu môn là ChuyenNganh và không thuộc ngành của SV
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
            RAISERROR(N'Sinh viên đã học đủ 3 môn ngoài chuyên ngành. Không thể đăng ký thêm môn ngoài ngành.', 16, 1);
            RETURN;
        END
    END

    -- =========================================
    -- Kiểm tra 7: Sĩ số lớp học
    -- =========================================
    DECLARE @SiSoToiDa INT, @SiSoThucTe INT;
    SELECT @SiSoToiDa = SiSoToiDa, @SiSoThucTe = SiSoThucTe
    FROM LopTinChi WHERE MaLopTinChi = @MaLopTinChi;

    IF @SiSoThucTe >= @SiSoToiDa
    BEGIN
        ROLLBACK;
        RAISERROR(N'Lớp tín chỉ đã đủ số lượng sinh viên tối đa.', 16, 1);
        RETURN;
    END

    -- =========================================
    -- Thực hiện đăng ký
    -- =========================================
    INSERT INTO DangKyTinChi (MaSinhVien, MaLopTinChi, ThoiGianDangKy, TrangThai)
    VALUES (@MaSinhVien, @MaLopTinChi, GETDATE(), N'DaDangKy');

    UPDATE LopTinChi
    SET SiSoThucTe = SiSoThucTe + 1
    WHERE MaLopTinChi = @MaLopTinChi;

    COMMIT;
    PRINT N'Đăng ký tín chỉ thành công!';
END
GO

PRINT N'===== Script hoàn thành! =====';
GO
