const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
});

function showSection(sectionId) {
    const sections = document.querySelectorAll('main > section');
    sections.forEach(sec => sec.style.display = 'none');
    document.getElementById(sectionId).style.display = 'block';
}

function openStudentModal() {
    document.getElementById('student-modal').style.display = 'block';
}

function closeStudentModal() {
    document.getElementById('student-modal').style.display = 'none';
}

// Student Management
async function loadStudents() {
    try {
        const response = await fetch(`${API_URL}/students`);
        const result = await response.json();
        const list = document.getElementById('student-list');

        if (result.data && result.data.length > 0) {
            let html = `<table>
                <thead>
                    <tr>
                        <th>Mã SV</th>
                        <th>Họ Tên</th>
                        <th>Ngày Sinh</th>
                        <th>Email</th>
                        <th>Chuyên Ngành</th>
                    </tr>
                </thead>
                <tbody>`;

            result.data.forEach(sv => {
                html += `<tr>
                    <td>${sv.MaSinhVien}</td>
                    <td>${sv.HoTen}</td>
                    <td>${sv.NgaySinh}</td>
                    <td>${sv.Email}</td>
                    <td>${sv.MaChuyenNganh}</td>
                </tr>`;
            });

            html += `</tbody></table>`;
            list.innerHTML = html;
        } else {
            list.innerHTML = '<p>Chưa có dữ liệu sinh viên.</p>';
        }
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

document.getElementById('student-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const studentData = {
        MaSinhVien: document.getElementById('sv-ma').value,
        HoTen: document.getElementById('sv-hoten').value,
        GioiTinh: document.getElementById('sv-gioitinh').value,
        NgaySinh: document.getElementById('sv-ngaysinh').value,
        Email: document.getElementById('sv-email').value,
        SoDienThoai: document.getElementById('sv-sdt').value,
        MaChuyenNganh: document.getElementById('sv-cn').value,
        MaNienKhoa: document.getElementById('sv-nk').value,
        HinhThucDaoTao: 'Chinh Quy' // Default
    };

    try {
        const response = await fetch(`${API_URL}/students`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(studentData)
        });

        if (response.ok) {
            alert('Thêm sinh viên thành công!');
            closeStudentModal();
            loadStudents();
        } else {
            const err = await response.json();
            alert('Lỗi: ' + err.error);
        }
    } catch (error) {
        console.error('Error adding student:', error);
        alert('Lỗi hệ thống');
    }
});

// Reports
async function loadGPAReport() {
    try {
        const response = await fetch(`${API_URL}/stats/gpa`);
        const result = await response.json();
        const output = document.getElementById('report-output');

        if (result.data && result.data.length > 0) {
            let html = `<h3>Thống Kê Điểm TB (Top List)</h3><table> <thead> <tr> <th>Mã SV</th> <th>Họ Tên</th> <th>Điểm TB</th> </tr> </thead> <tbody>`;
            result.data.forEach(item => {
                const gpa = item.DTB ? item.DTB.toFixed(2) : 'N/A';
                html += `<tr><td>${item.MaSinhVien}</td><td>${item.HoTen}</td><td>${gpa}</td></tr>`;
            });
            html += `</tbody></table>`;
            output.innerHTML = html;
        } else {
            output.innerHTML = '<p>Chưa có dữ liệu thống kê.</p>';
        }
    } catch (error) {
        console.error('Error loading report:', error);
    }
}
