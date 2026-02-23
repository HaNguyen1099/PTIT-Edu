import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Input, Modal, Form, notification, Space, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedDepartment, setSelectedDepartment] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/departments');
            setDepartments(res.data.data);
            setLoading(false);
        } catch (error) {
            notification.error({ message: 'Lỗi tải danh sách khoa' });
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingId(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingId(record.MaKhoa);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedDepartment(record);
        setIsDetailOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/departments/${id}`);
            notification.success({ message: 'Xóa khoa thành công' });
            fetchDepartments();
        } catch (error) {
            notification.error({ message: 'Xóa thất bại' });
        }
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await axios.put(`/api/departments/${editingId}`, values);
                notification.success({ message: 'Cập nhật khoa thành công' });
            } else {
                await axios.post('/api/departments', values);
                notification.success({ message: 'Thêm khoa thành công' });
            }
            setIsModalOpen(false);
            form.resetFields();
            fetchDepartments();
        } catch (error) {
            notification.error({ message: 'Lỗi lưu thông tin khoa' });
        }
    };

    const filteredDepartments = departments.filter(d =>
        d.TenKhoa.toLowerCase().includes(searchText.toLowerCase()) ||
        d.MaKhoa.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: 'Mã Khoa', dataIndex: 'MaKhoa', key: 'MaKhoa' },
        { title: 'Tên Khoa', dataIndex: 'TenKhoa', key: 'TenKhoa' },
        { title: 'Địa Chỉ', dataIndex: 'DiaChi', key: 'DiaChi' },
        { title: 'Số Điện Thoại', dataIndex: 'SoDienThoai', key: 'SoDienThoai' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaKhoa)}>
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
                    placeholder="Tìm kiếm khoa..."
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} danger>
                    Thêm Khoa
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 8 }}>
                <Table
                    dataSource={filteredDepartments}
                    columns={columns}
                    rowKey="MaKhoa"
                    loading={loading}
                    pagination={false}
                />
            </Card>

            <Modal
                title={editingId ? "Cập nhật Khoa" : "Thêm Khoa Mới"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={handleOk}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="MaKhoa" label="Mã Khoa" rules={[{ required: true, message: 'Vui lòng nhập mã khoa' }]}>
                        <Input placeholder="VD: CNTT" disabled={!!editingId} />
                    </Form.Item>
                    <Form.Item name="TenKhoa" label="Tên Khoa" rules={[{ required: true, message: 'Vui lòng nhập tên khoa' }]}>
                        <Input placeholder="VD: Công nghệ thông tin" />
                    </Form.Item>
                    <Form.Item name="DiaChi" label="Địa Chỉ">
                        <Input placeholder="VD: Tầng 3, Nhà A1" />
                    </Form.Item>
                    <Form.Item name="SoDienThoai" label="Số Điện Thoại">
                        <Input placeholder="VD: 0123456789" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Chi tiết Khoa"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedDepartment && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="Mã Khoa">{selectedDepartment.MaKhoa}</Descriptions.Item>
                        <Descriptions.Item label="Tên Khoa">{selectedDepartment.TenKhoa}</Descriptions.Item>
                        <Descriptions.Item label="Địa Chỉ">{selectedDepartment.DiaChi || '—'}</Descriptions.Item>
                        <Descriptions.Item label="Số Điện Thoại">{selectedDepartment.SoDienThoai || '—'}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default Departments;
