import React, { useEffect, useState } from 'react';
import { Table, Card, Tag, Input, InputNumber, Space, Statistic, Row, Col } from 'antd';
import { SearchOutlined, WarningOutlined, TrophyOutlined } from '@ant-design/icons';
import axios from 'axios';

const StudentStatistics = () => {
    const [students, setStudents] = useState([]);
    const [warnings, setWarnings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchText, setSearchText] = useState('');
    const [threshold, setThreshold] = useState(5.0);

    useEffect(() => {
        fetchData();
    }, [threshold]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [gradesRes, warningsRes] = await Promise.all([
                axios.get('/api/stats/student-grades'),
                axios.get(`/api/stats/student-warnings?threshold=${threshold}`)
            ]);
            setStudents(gradesRes.data.data);
            setWarnings(warningsRes.data.data);
        } catch (error) {
            console.error('Lỗi:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.HoTen?.toLowerCase().includes(searchText.toLowerCase()) ||
        s.MaSinhVien?.toLowerCase().includes(searchText.toLowerCase())
    );

    const avgGPA = students.length > 0
        ? students.reduce((sum, s) => sum + (s.DiemTB || 0), 0) / students.length
        : 0;

    const columns = [
        {
            title: 'MSSV',
            dataIndex: 'MaSinhVien',
            key: 'MaSinhVien',
            render: t => <b>{t}</b>
        },
        {
            title: 'Họ và Tên',
            dataIndex: 'HoTen',
            key: 'HoTen',
        },
        {
            title: 'Chuyên Ngành',
            dataIndex: 'TenChuyenNganh',
            key: 'TenChuyenNganh',
        },
        {
            title: 'Niên Khóa',
            dataIndex: 'TenNienKhoa',
            key: 'TenNienKhoa',
        },
        {
            title: 'Điểm TB',
            dataIndex: 'DiemTB',
            key: 'DiemTB',
            sorter: (a, b) => (a.DiemTB || 0) - (b.DiemTB || 0),
            render: s => {
                const score = s || 0;
                let color = 'green';
                if (score < 5.0) color = 'red';
                else if (score < 7.0) color = 'orange';
                return <Tag color={color}><b>{score.toFixed(2)}</b></Tag>;
            }
        },
        {
            title: 'Tổng TC',
            dataIndex: 'TongTinChi',
            key: 'TongTinChi',
            sorter: (a, b) => (a.TongTinChi || 0) - (b.TongTinChi || 0),
        },
        {
            title: 'Số môn',
            dataIndex: 'SoMonHoc',
            key: 'SoMonHoc',
            sorter: (a, b) => (a.SoMonHoc || 0) - (b.SoMonHoc || 0),
        },
        {
            title: 'Trạng thái',
            key: 'status',
            render: (_, record) => {
                const gpa = record.DiemTB || 0;
                if (gpa < threshold) {
                    return <Tag color="red" icon={<WarningOutlined />}>Cảnh báo</Tag>;
                } else if (gpa >= 8.0) {
                    return <Tag color="green" icon={<TrophyOutlined />}>Giỏi</Tag>;
                }
                return <Tag color="blue">Bình thường</Tag>;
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
                            title="Tổng số sinh viên"
                            value={students.length}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} style={{ borderRadius: 8 }}>
                        <Statistic
                            title="Điểm TB chung"
                            value={avgGPA.toFixed(2)}
                            precision={2}
                            valueStyle={{ color: avgGPA >= 7.0 ? '#52c41a' : '#faad14' }}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} style={{ borderRadius: 8 }}>
                        <Statistic
                            title="Sinh viên cảnh báo"
                            value={warnings.length}
                            valueStyle={{ color: '#f5222d' }}
                            prefix={<WarningOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card bordered={false} style={{ borderRadius: 8 }}>
                        <Statistic
                            title="Sinh viên giỏi"
                            value={students.filter(s => (s.DiemTB || 0) >= 8.0).length}
                            valueStyle={{ color: '#52c41a' }}
                            prefix={<TrophyOutlined />}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Main Table */}
            <Card title="Thống Kê Điểm Sinh Viên" bordered={false} style={{ borderRadius: 8 }}>
                <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
                    <Input
                        placeholder="Tìm kiếm theo tên hoặc MSSV..."
                        prefix={<SearchOutlined />}
                        onChange={e => setSearchText(e.target.value)}
                        style={{ width: 300 }}
                    />
                    <Space>
                        <span>Ngưỡng cảnh báo:</span>
                        <InputNumber
                            min={0}
                            max={10}
                            step={0.1}
                            value={threshold}
                            onChange={val => setThreshold(val)}
                            style={{ width: 80 }}
                        />
                    </Space>
                </Space>

                <Table
                    dataSource={filteredStudents}
                    columns={columns}
                    rowKey="MaSinhVien"
                    loading={loading}
                    pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `Tổng ${total} sinh viên` }}
                />
            </Card>
        </div>
    );
};

export default StudentStatistics;
