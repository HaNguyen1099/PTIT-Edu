import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Typography, Button, Space, Table, Tag } from 'antd';
import { ArrowRightOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import axios from 'axios';

const { Title, Text } = Typography;

const Dashboard = () => {
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);

    // Dummy data for charts
    const chartData = [
        { name: 'Mon', value: 40 },
        { name: 'Tue', value: 65 },
        { name: 'Wed', value: 78 },
        { name: 'Thu', value: 60 },
        { name: 'Fri', value: 78 },
        { name: 'Sat', value: 30 },
        { name: 'Sun', value: 20 },
    ];

    const lineData = [
        { name: 'Jan', value: 200 },
        { name: 'Feb', value: 450 },
        { name: 'Mar', value: 600 },
        { name: 'Apr', value: 500 },
        { name: 'May', value: 750 },
        { name: 'Jun', value: 620 },
    ];

    useEffect(() => {
        axios.get('/api/stats/gpa')
            .then(res => {
                setStats(res.data.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching stats:", err);
                setLoading(false);
            });
    }, []);

    const columns = [
        { title: 'Student ID', dataIndex: 'MaSinhVien', key: 'MaSinhVien', render: t => <b>{t}</b> },
        { title: 'Name', dataIndex: 'HoTen', key: 'HoTen' },
        { title: 'GPA', dataIndex: 'DTB', key: 'DTB', render: s => <Tag color={s >= 8 ? 'green' : s >= 5 ? 'orange' : 'red'}>{s ? s.toFixed(2) : 'N/A'}</Tag> },
    ];

    // Card Component for consistent "Dark Red" style
    const StatCard = ({ title, value, action }) => (
        <Card
            bordered={false}
            bodyStyle={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: 160 }}
            style={{ background: '#5c0011', color: 'white', borderRadius: 8 }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ fontSize: 16, opacity: 0.9 }}>{title}</div>
                {action && <a href="#" style={{ color: 'white', fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>View</a>}
            </div>
            <div style={{ fontSize: 36, fontWeight: 'bold' }}>{value}</div>
        </Card>
    );

    return (
        <div>
            {/* Header Section */}
            <div style={{ marginBottom: 32 }}>
                <Title level={2} style={{ margin: 0 }}>Hello Admin User</Title>
                <Text type="secondary">Welcome back to PTIT Edu Dashboard</Text>
            </div>

            {/* Top Stats Row (Dark Red Cards) */}
            <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
                <Col xs={24} sm={12} md={6}>
                    <StatCard title="Total Students" value={stats.length || 80} action />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <StatCard title="Course Registrations" value="450" action />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <StatCard title="Active Courses" value="15" action />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <StatCard title="System Alerts" value="0" action />
                </Col>
            </Row>

            {/* Overview Section */}
            <div style={{ marginBottom: 24 }}>
                <Title level={4} style={{ color: '#5c0011', marginBottom: 16 }}>Performance Overview</Title>

                {/* White Panel for Overview */}
                <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    {/* Mini Stats Strip inside panel */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 40, paddingBottom: 24, borderBottom: '1px solid #f0f0f0', marginBottom: 24 }}>
                        <div>
                            <div style={{ color: '#888', fontSize: 12, textTransform: 'uppercase' }}>Avg GPA</div>
                            <div style={{ color: '#5c0011', fontSize: 24, fontWeight: 'bold' }}>7.50</div>
                        </div>
                        <div>
                            <div style={{ color: '#888', fontSize: 12, textTransform: 'uppercase' }}>Total Credits</div>
                            <div style={{ color: '#5c0011', fontSize: 24, fontWeight: 'bold' }}>1,240</div>
                        </div>
                        <div>
                            <div style={{ color: '#888', fontSize: 12, textTransform: 'uppercase' }}>New Students</div>
                            <div style={{ color: '#5c0011', fontSize: 24, fontWeight: 'bold' }}>52</div>
                        </div>
                    </div>

                    {/* Charts Row */}
                    <Row gutter={[32, 32]}>
                        <Col xs={24} md={12}>
                            <div style={{ marginBottom: 16, fontSize: 12, fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>Student Enrollment (Weekly)</div>
                            <div style={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                        <YAxis axisLine={false} tickLine={false} />
                                        <Tooltip cursor={{ fill: '#f0f0f0' }} />
                                        <Bar dataKey="value" fill="#f5222d" radius={[4, 4, 0, 0]} barSize={30} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </Col>
                        <Col xs={24} md={12}>
                            <div style={{ marginBottom: 16, fontSize: 12, fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>System Usage Trend</div>
                            <div style={{ height: 300 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={lineData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                        <YAxis axisLine={false} tickLine={false} />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="value" stroke="#cf1322" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </Col>
                    </Row>
                </Card>
            </div>

            {/* Students Table Section */}
            <div style={{ marginBottom: 24 }}>
                <Title level={4} style={{ color: '#5c0011', marginBottom: 16 }}>Top Students</Title>
                <Card bordered={false} style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <Table
                        dataSource={stats}
                        columns={columns}
                        rowKey="MaSinhVien"
                        loading={loading}
                        pagination={{ pageSize: 5 }}
                        size="middle"
                    />
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
