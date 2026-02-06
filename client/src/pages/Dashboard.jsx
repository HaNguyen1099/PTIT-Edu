import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Typography, Table, Tag, Statistic } from 'antd';
import { UserOutlined, BookOutlined, TeamOutlined, BankOutlined, ScheduleOutlined, ReadOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title, Text } = Typography;

const Dashboard = () => {
    const [stats, setStats] = useState({});
    const [topStudents, setTopStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch dashboard statistics
        axios.get('/api/stats/dashboard')
            .then(res => {
                setStats(res.data.data);
            })
            .catch(err => {
                console.error("Lỗi khi tải thống kê:", err);
            });

        // Fetch top students by GPA
        axios.get('/api/stats/gpa')
            .then(res => {
                setTopStudents(res.data.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Lỗi khi tải danh sách sinh viên:", err);
                setLoading(false);
            });
    }, []);

    const columns = [
        { title: 'MSSV', dataIndex: 'MaSinhVien', key: 'MaSinhVien', render: t => <b>{t}</b> },
        { title: 'Họ và Tên', dataIndex: 'HoTen', key: 'HoTen' },
        { title: 'Điểm TB', dataIndex: 'DTB', key: 'DTB', render: s => <Tag color={s >= 8 ? 'green' : s >= 5 ? 'orange' : 'red'}>{s ? s.toFixed(2) : 'N/A'}</Tag> },
    ];

    // Card Component with icon
    const StatCard = ({ title, value, icon, color }) => (
        <Card
            bordered={false}
            style={{
                borderRadius: 8,
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            }}
        >
            <Statistic
                title={<span style={{ fontSize: 14, color: '#666' }}>{title}</span>}
                value={value || 0}
                prefix={icon}
                valueStyle={{ color: color || '#1890ff', fontSize: 28, fontWeight: 600 }}
            />
        </Card>
    );

    return (
        <div>
            {/* Header Section */}
            <div style={{ marginBottom: 32 }}>
                <Title level={2} style={{ margin: 0 }}>Tổng Quan Hệ Thống</Title>
                <Text type="secondary">Chào mừng đến với PTIT Edu Dashboard</Text>
            </div>

            {/* Top Stats Row */}
            <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
                <Col xs={24} sm={12} lg={8}>
                    <StatCard
                        title="Tổng Số Sinh Viên"
                        value={stats.totalStudents}
                        icon={<UserOutlined />}
                        color="#1890ff"
                    />
                </Col>
                <Col xs={24} sm={12} lg={8}>
                    <StatCard
                        title="Tổng Số Giảng Viên"
                        value={stats.totalLecturers}
                        icon={<TeamOutlined />}
                        color="#52c41a"
                    />
                </Col>
                <Col xs={24} sm={12} lg={8}>
                    <StatCard
                        title="Tổng Số Môn Học"
                        value={stats.totalCourses}
                        icon={<BookOutlined />}
                        color="#fa8c16"
                    />
                </Col>
                <Col xs={24} sm={12} lg={8}>
                    <StatCard
                        title="Tổng Số Lớp Tín Chỉ"
                        value={stats.totalClasses}
                        icon={<ScheduleOutlined />}
                        color="#eb2f96"
                    />
                </Col>
                <Col xs={24} sm={12} lg={8}>
                    <StatCard
                        title="Lượt Đăng Ký"
                        value={stats.totalRegistrations}
                        icon={<ReadOutlined />}
                        color="#722ed1"
                    />
                </Col>
                <Col xs={24} sm={12} lg={8}>
                    <StatCard
                        title="Tổng Số Khoa"
                        value={stats.totalDepartments}
                        icon={<BankOutlined />}
                        color="#13c2c2"
                    />
                </Col>
            </Row>

            {/* Students Table Section */}
            <div style={{ marginBottom: 24 }}>
                <Title level={4} style={{ marginBottom: 16 }}>Sinh viên có điểm cao</Title>
                <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <Table
                        dataSource={topStudents}
                        columns={columns}
                        rowKey="MaSinhVien"
                        loading={loading}
                        pagination={{ pageSize: 10 }}
                        size="middle"
                    />
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
