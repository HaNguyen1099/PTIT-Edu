import React, { useEffect, useState } from 'react';
import { Card, Select, Table, InputNumber, Button, message, Space, Tag, Descriptions } from 'antd';
import { SaveOutlined, EditOutlined } from '@ant-design/icons';
import axios from 'axios';

const GradeManagement = () => {
    const [classes, setClasses] = useState([]);
    const [students, setStudents] = useState([]);
    const [selectedClass, setSelectedClass] = useState(null);
    const [loading, setLoading] = useState(false);
    const [editingKey, setEditingKey] = useState('');
    const [grades, setGrades] = useState({});

    useEffect(() => {
        fetchClasses();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await axios.get('/api/classes');
            setClasses(res.data.data);
        } catch (error) {
            message.error('Lỗi khi tải danh sách lớp');
        }
    };

    const fetchStudentsByClass = async (classId) => {
        setLoading(true);
        try {
            const res = await axios.get(`/api/classes/${classId}/students`);
            setStudents(res.data.data);
            // Initialize grades state
            const initialGrades = {};
            res.data.data.forEach(s => {
                initialGrades[s.MaSinhVien] = {
                    DiemChuyenCan: s.DiemChuyenCan || 0,
                    DiemGiuaKy: s.DiemGiuaKy || 0,
                    DiemCuoiKy: s.DiemCuoiKy || 0,
                    DiemTongKet: s.DiemTongKet || 0
                };
            });
            setGrades(initialGrades);
        } catch (error) {
            message.error('Lỗi khi tải danh sách sinh viên');
        } finally {
            setLoading(false);
        }
    };

    const handleClassChange = (classId) => {
        setSelectedClass(classId);
        fetchStudentsByClass(classId);
    };

    const handleGradeChange = (studentId, field, value) => {
        setGrades(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                [field]: value
            }
        }));

        // Auto calculate DiemTongKet
        if (field !== 'DiemTongKet') {
            const student = grades[studentId] || {};
            const cc = field === 'DiemChuyenCan' ? value : (student.DiemChuyenCan || 0);
            const gk = field === 'DiemGiuaKy' ? value : (student.DiemGiuaKy || 0);
            const ck = field === 'DiemCuoiKy' ? value : (student.DiemCuoiKy || 0);
            const tongKet = (cc * 0.1 + gk * 0.3 + ck * 0.6).toFixed(2);

            setGrades(prev => ({
                ...prev,
                [studentId]: {
                    ...prev[studentId],
                    DiemTongKet: parseFloat(tongKet)
                }
            }));
        }
    };

    const saveGrade = async (studentId) => {
        const grade = grades[studentId];
        if (!grade) return;

        try {
            await axios.put(`/api/grades/${selectedClass}/${studentId}`, grade);
            message.success('Lưu điểm thành công!');
            setEditingKey('');
        } catch (error) {
            message.error('Lỗi khi lưu điểm: ' + (error.response?.data?.error || error.message));
        }
    };

    const columns = [
        {
            title: 'MSSV',
            dataIndex: 'MaSinhVien',
            key: 'MaSinhVien',
            width: 120,
            render: t => <b>{t}</b>
        },
        {
            title: 'Họ và Tên',
            dataIndex: 'HoTen',
            key: 'HoTen',
            width: 200,
        },
        {
            title: 'Chuyên cần (10%)',
            key: 'DiemChuyenCan',
            width: 150,
            render: (_, record) => (
                editingKey === record.MaSinhVien ? (
                    <InputNumber
                        min={0}
                        max={10}
                        step={0.5}
                        value={grades[record.MaSinhVien]?.DiemChuyenCan}
                        onChange={(val) => handleGradeChange(record.MaSinhVien, 'DiemChuyenCan', val)}
                        style={{ width: '100%' }}
                    />
                ) : (
                    <span>{grades[record.MaSinhVien]?.DiemChuyenCan || 0}</span>
                )
            )
        },
        {
            title: 'Giữa kỳ (30%)',
            key: 'DiemGiuaKy',
            width: 150,
            render: (_, record) => (
                editingKey === record.MaSinhVien ? (
                    <InputNumber
                        min={0}
                        max={10}
                        step={0.5}
                        value={grades[record.MaSinhVien]?.DiemGiuaKy}
                        onChange={(val) => handleGradeChange(record.MaSinhVien, 'DiemGiuaKy', val)}
                        style={{ width: '100%' }}
                    />
                ) : (
                    <span>{grades[record.MaSinhVien]?.DiemGiuaKy || 0}</span>
                )
            )
        },
        {
            title: 'Cuối kỳ (60%)',
            key: 'DiemCuoiKy',
            width: 150,
            render: (_, record) => (
                editingKey === record.MaSinhVien ? (
                    <InputNumber
                        min={0}
                        max={10}
                        step={0.5}
                        value={grades[record.MaSinhVien]?.DiemCuoiKy}
                        onChange={(val) => handleGradeChange(record.MaSinhVien, 'DiemCuoiKy', val)}
                        style={{ width: '100%' }}
                    />
                ) : (
                    <span>{grades[record.MaSinhVien]?.DiemCuoiKy || 0}</span>
                )
            )
        },
        {
            title: 'Tổng kết',
            key: 'DiemTongKet',
            width: 120,
            render: (_, record) => {
                const score = grades[record.MaSinhVien]?.DiemTongKet || 0;
                let color = 'green';
                if (score < 5.0) color = 'red';
                else if (score < 7.0) color = 'orange';
                return <Tag color={color}><b>{score.toFixed(2)}</b></Tag>;
            }
        },
        {
            title: 'Thao tác',
            key: 'action',
            width: 150,
            render: (_, record) => (
                editingKey === record.MaSinhVien ? (
                    <Space>
                        <Button
                            type="primary"
                            size="small"
                            icon={<SaveOutlined />}
                            onClick={() => saveGrade(record.MaSinhVien)}
                        >
                            Lưu
                        </Button>
                        <Button size="small" onClick={() => setEditingKey('')}>
                            Hủy
                        </Button>
                    </Space>
                ) : (
                    <Button
                        type="link"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => setEditingKey(record.MaSinhVien)}
                    >
                        Sửa điểm
                    </Button>
                )
            )
        }
    ];

    const selectedClassInfo = classes.find(c => c.MaLopTinChi === selectedClass);

    return (
        <div>
            <Card title="Quản Lý Điểm" bordered={false} style={{ borderRadius: 8, marginBottom: 16 }}>
                <Space direction="vertical" style={{ width: '100%' }} size="large">
                    <div>
                        <label style={{ marginRight: 8, fontWeight: 500 }}>Chọn lớp tín chỉ:</label>
                        <Select
                            placeholder="Chọn lớp cần nhập điểm"
                            onChange={handleClassChange}
                            value={selectedClass}
                            style={{ width: 400 }}
                            showSearch
                            optionFilterProp="label"
                        >
                            {classes.map(c => (
                                <Select.Option
                                    key={c.MaLopTinChi}
                                    value={c.MaLopTinChi}
                                    label={`${c.TenLopTinChi} - ${c.TenMonHoc}`}
                                >
                                    {c.TenLopTinChi} - {c.TenMonHoc}
                                </Select.Option>
                            ))}
                        </Select>
                    </div>

                    {selectedClassInfo && (
                        <Descriptions bordered size="small" column={3}>
                            <Descriptions.Item label="Mã lớp">{selectedClassInfo.MaLopTinChi}</Descriptions.Item>
                            <Descriptions.Item label="Tên lớp">{selectedClassInfo.TenLopTinChi}</Descriptions.Item>
                            <Descriptions.Item label="Môn học">{selectedClassInfo.TenMonHoc}</Descriptions.Item>
                            <Descriptions.Item label="Sĩ số">{students.length}/{selectedClassInfo.SiSoToiDa}</Descriptions.Item>
                            <Descriptions.Item label="Giảng viên">{selectedClassInfo.TenGiangVien || 'Chưa phân công'}</Descriptions.Item>
                            <Descriptions.Item label="Học kỳ">{selectedClassInfo.TenHocKy}</Descriptions.Item>
                        </Descriptions>
                    )}
                </Space>
            </Card>

            {selectedClass && (
                <Card title={`Danh sách sinh viên (${students.length})`} bordered={false} style={{ borderRadius: 8 }}>
                    <Table
                        dataSource={students}
                        columns={columns}
                        rowKey="MaSinhVien"
                        loading={loading}
                        pagination={{ pageSize: 10, showTotal: (total) => `Tổng ${total} sinh viên` }}
                        scroll={{ x: 1000 }}
                    />
                </Card>
            )}
        </div>
    );
};

export default GradeManagement;
