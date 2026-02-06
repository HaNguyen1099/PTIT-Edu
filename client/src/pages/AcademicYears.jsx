import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Input, Modal, Form, notification, Space, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const AcademicYears = () => {
    const [years, setYears] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedYear, setSelectedYear] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        fetchYears();
    }, []);

    const fetchYears = async () => {
        try {
            const res = await axios.get('/api/academic-years');
            setYears(res.data.data);
            setLoading(false);
        } catch (error) {
            notification.error({ message: 'Lỗi tải danh sách niên khóa' });
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingId(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingId(record.MaNienKhoa);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedYear(record);
        setIsDetailOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/academic-years/${id}`);
            notification.success({ message: 'Xóa niên khóa thành công' });
            fetchYears();
        } catch (error) {
            notification.error({ message: 'Xóa thất bại' });
        }
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await axios.put(`/api/academic-years/${editingId}`, values);
                notification.success({ message: 'Cập nhật niên khóa thành công' });
            } else {
                await axios.post('/api/academic-years', values);
                notification.success({ message: 'Thêm niên khóa thành công' });
            }
            setIsModalOpen(false);
            form.resetFields();
            fetchYears();
        } catch (error) {
            notification.error({ message: 'Lỗi lưu thông tin niên khóa' });
        }
    };

    const filteredYears = years.filter(y =>
        y.TenNienKhoa.toLowerCase().includes(searchText.toLowerCase()) ||
        y.MaNienKhoa.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: 'Mã Niên Khóa', dataIndex: 'MaNienKhoa', key: 'MaNienKhoa' },
        { title: 'Tên Niên Khóa', dataIndex: 'TenNienKhoa', key: 'TenNienKhoa' },
        { title: 'Năm Bắt Đầu', dataIndex: 'NamBatDau', key: 'NamBatDau' },
        { title: 'Năm Kết Thúc', dataIndex: 'NamKetThuc', key: 'NamKetThuc' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaNienKhoa)}>
                        <Button icon={<DeleteOutlined />} danger />
                    </Popconfirm>
                </Space>
            ),
        }
    ];

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <Input
                    prefix={<SearchOutlined />}
                    placeholder="Tìm niên khóa..."
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} danger>
                    Thêm Niên Khóa
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 8 }}>
                <Table
                    dataSource={filteredYears}
                    columns={columns}
                    rowKey="MaNienKhoa"
                    loading={loading}
                />
            </Card>

            <Modal
                title={editingId ? "Cập nhật Niên Khóa" : "Thêm Niên Khóa Mới"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={handleOk}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="MaNienKhoa" label="Mã Niên Khóa" rules={[{ required: true }]}>
                        <Input placeholder="VD: K2023" disabled={!!editingId} />
                    </Form.Item>
                    <Form.Item name="TenNienKhoa" label="Tên Niên Khóa" rules={[{ required: true }]}>
                        <Input placeholder="VD: Khóa 2023-2027" />
                    </Form.Item>
                    <Form.Item name="NamBatDau" label="Năm Bắt Đầu" rules={[{ required: true }]}>
                        <Input type="number" />
                    </Form.Item>
                    <Form.Item name="NamKetThuc" label="Năm Kết Thúc" rules={[{ required: true }]}>
                        <Input type="number" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Chi tiết Niên Khóa"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedYear && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="Mã niên khóa">{selectedYear.MaNienKhoa}</Descriptions.Item>
                        <Descriptions.Item label="Tên niên khóa">{selectedYear.TenNienKhoa}</Descriptions.Item>
                        <Descriptions.Item label="Năm bắt đầu">{selectedYear.NamBatDau}</Descriptions.Item>
                        <Descriptions.Item label="Năm kết thúc">{selectedYear.NamKetThuc}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default AcademicYears;
