import React, { useEffect, useState } from 'react';
import { Table, Card, Tag, Select, InputNumber, Space, Statistic, Row, Col, Alert } from 'antd';
import { DollarOutlined, WarningOutlined, TeamOutlined } from '@ant-design/icons';
import axios from 'axios';

const LecturerSalary = () => {
    const [lecturers, setLecturers] = useState([]);
    const [warnings, setWarnings] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSemester, setSelectedSemester] = useState('');
    const [pricePerHour, setPricePerHour] = useState(200000);
    const [minHours, setMinHours] = useState(120);

    useEffect(() => {
        fetchSemesters();
    }, []);

    useEffect(() => {
        if (selectedSemester || semesters.length > 0) {
            fetchData();
        }
    }, [selectedSemester, pricePerHour, minHours]);

    const fetchSemesters = async () => {
        try {
            const res = await axios.get('/api/semesters');
            setSemesters(res.data.data);
            if (res.data.data.length > 0) {
                setSelectedSemester(res.data.data[0].MaHocKy);
            }
        } catch (error) {
            console.error('Lỗi:', error);
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const semester = selectedSemester || (semesters.length > 0 ? semesters[0].MaHocKy : '');
            const [salaryRes, warningsRes] = await Promise.all([
                axios.get(`/api/stats/lecturer-salary?semester=${semester}&price=${pricePerHour}`),
                axios.get(`/api/stats/lecturer-warnings?semester=${semester}&minHours=${minHours}`)
            ]);
            setLecturers(salaryRes.data.data);
            setWarnings(warningsRes.data.data);
        } catch (error) {
            console.error('Lỗi:', error);
        } finally {
            setLoading(false);
        }
    };

    const totalSalary = lecturers.reduce((sum, l) => sum + (l.LuongThang || 0), 0);
    const avgSalary = lecturers.length > 0 ? totalSalary / lecturers.length : 0;

    const columns = [
        {
            title: 'Mã GV',
            dataIndex: 'MaGiangVien',
            key: 'MaGiangVien',
            render: t => <b>{t}</b>
        },
        {
            title: 'Họ và Tên',
            dataIndex: 'HoTen',
            key: 'HoTen',
        },
        {
            title: 'Khoa',
            dataIndex: 'TenKhoa',
            key: 'TenKhoa',
        },
        {
            title: 'Số lớp',
            dataIndex: 'SoLop',
            key: 'SoLop',
            sorter: (a, b) => (a.SoLop || 0) - (b.SoLop || 0),
        },
        {
            title: 'Tổng giờ',
            dataIndex: 'TongSoGio',
            key: 'TongSoGio',
            sorter: (a, b) => (a.TongSoGio || 0) - (b.TongSoGio || 0),
            render: h => <span>{h || 0} giờ</span>
        },
        {
            title: 'Lương tháng',
            dataIndex: 'LuongThang',
            key: 'LuongThang',
            sorter: (a, b) => (a.LuongThang || 0) - (b.LuongThang || 0),
            render: s => (
                <Tag color="green" style={{ fontSize: 14, fontWeight: 'bold' }}>
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(s || 0)}
                </Tag>
            )
        },
        {
            title: 'Trạng thái',
            key: 'status',
            render: (_, record) => {
                const hours = record.TongSoGio || 0;
                if (hours < minHours) {
                    return <Tag color="red" icon={<WarningOutlined />}>Thiếu giờ</Tag>;
                } else if (hours >= 240) {
                    return <Tag color="orange">Quá tải</Tag>;
                }
                return <Tag color="green">Bình thường</Tag>;
            }
        }
    ];

    return (
        <div>
            {/* Statistics Summary */}
            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={6}>
                    <Card bordered={false} style={{ borderRadius: 8 }}>
                        <Statistic
                            title="Tổng số giảng viên"
                            value={lecturers.length}
                            prefix={<TeamOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} style={{ borderRadius: 8 }}>
                        <Statistic
                            title="Tổng lương tháng"
                            value={totalSalary}
                            prefix={<DollarOutlined />}
                            valueStyle={{ color: '#52c41a' }}
                            formatter={(value) => new Intl.NumberFormat('vi-VN').format(value)}
                            suffix="₫"
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} style={{ borderRadius: 8 }}>
                        <Statistic
                            title="Lương TB/người"
                            value={avgSalary}
                            valueStyle={{ color: '#faad14' }}
                            formatter={(value) => new Intl.NumberFormat('vi-VN').format(value)}
                            suffix="₫"
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} style={{ borderRadius: 8 }}>
                        <Statistic
                            title="GV thiếu giờ"
                            value={warnings.length}
                            prefix={<WarningOutlined />}
                            valueStyle={{ color: '#f5222d' }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Configuration Alert */}
            <Alert
                message="Cấu hình tính lương"
                description={
                    <div>
                        <p><b>Công thức:</b> Lương tháng = (Tổng giờ dạy ÷ 4) × Đơn giá/giờ</p>
                        <p><b>Quy đổi:</b> 1 tín chỉ = 15 giờ</p>
                    </div>
                }
                type="info"
                style={{ marginBottom: 16, borderRadius: 8 }}
            />

            {/* Main Table */}
            <Card title="Bảng Lương Giảng Viên" bordered={false} style={{ borderRadius: 8 }}>
                <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                    <Space>
                        <span>Học kỳ:</span>
                        <Select
                            value={selectedSemester}
                            onChange={setSelectedSemester}
                            style={{ width: 200 }}
                        >
                            {semesters.map(s => (
                                <Select.Option key={s.MaHocKy} value={s.MaHocKy}>
                                    {s.TenHocKy}
                                </Select.Option>
                            ))}
                        </Select>
                    </Space>
                    <Space>
                        <span>Đơn giá/giờ:</span>
                        <InputNumber
                            value={pricePerHour}
                            onChange={setPricePerHour}
                            formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={value => value.replace(/\$\s?|(,*)/g, '')}
                            style={{ width: 150 }}
                            addonAfter="₫"
                        />
                    </Space>
                    <Space>
                        <span>Ngưỡng giờ tối thiểu:</span>
                        <InputNumber
                            value={minHours}
                            onChange={setMinHours}
                            min={0}
                            style={{ width: 100 }}
                            addonAfter="giờ"
                        />
                    </Space>
                </Space>

                <Table
                    dataSource={lecturers}
                    columns={columns}
                    rowKey="MaGiangVien"
                    loading={loading}
                    pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `Tổng ${total} giảng viên` }}
                />
            </Card>
        </div>
    );
};

export default LecturerSalary;
