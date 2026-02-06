import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Input, Modal, Form, Select, notification, Space, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import axios from 'axios';

const Majors = () => {
    const [majors, setMajors] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedMajor, setSelectedMajor] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        fetchMajors();
        fetchDepartments();
    }, []);

    const fetchMajors = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/majors');
            setMajors(res.data.data);
            setLoading(false);
        } catch (error) {
            notification.error({ message: 'Lỗi tải danh sách chuyên ngành' });
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await axios.get('/api/departments');
            setDepartments(res.data.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleAdd = () => {
        setEditingId(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingId(record.MaChuyenNganh);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/majors/${id}`);
            notification.success({ message: 'Xóa chuyên ngành thành công' });
            fetchMajors();
        } catch (error) {
            notification.error({ message: 'Xóa thất bại' });
        }
    };

    const handleDetail = (record) => {
        setSelectedMajor(record);
        setIsDetailOpen(true);
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await axios.put(`/api/majors/${editingId}`, values);
                notification.success({ message: 'Cập nhật chuyên ngành thành công' });
            } else {
                await axios.post('/api/majors', values);
                notification.success({ message: 'Thêm chuyên ngành thành công' });
            }
            setIsModalOpen(false);
            form.resetFields();
            fetchMajors();
        } catch (error) {
            notification.error({ message: 'Lỗi lưu thông tin chuyên ngành' });
        }
    };

    const filteredMajors = majors.filter(m =>
        m.TenChuyenNganh.toLowerCase().includes(searchText.toLowerCase()) ||
        m.MaChuyenNganh.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: 'Mã Chuyên Ngành', dataIndex: 'MaChuyenNganh', key: 'MaChuyenNganh' },
        { title: 'Tên Chuyên Ngành', dataIndex: 'TenChuyenNganh', key: 'TenChuyenNganh' },
        { title: 'Khoa', dataIndex: 'TenKhoa', key: 'TenKhoa' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaChuyenNganh)}>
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
                    placeholder="Tìm chuyên ngành..."
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} danger>
                    Thêm Chuyên Ngành
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 8 }}>
                <Table
                    dataSource={filteredMajors}
                    columns={columns}
                    rowKey="MaChuyenNganh"
                    loading={loading}
                />
            </Card>

            <Modal
                title={editingId ? "Cập nhật Chuyên Ngành" : "Thêm Chuyên Ngành Mới"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={handleOk}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="MaChuyenNganh" label="Mã Chuyên Ngành" rules={[{ required: true, message: 'Vui lòng nhập mã' }]}>
                        <Input placeholder="VD: CNPM" disabled={!!editingId} />
                    </Form.Item>
                    <Form.Item name="TenChuyenNganh" label="Tên Chuyên Ngành" rules={[{ required: true, message: 'Vui lòng nhập tên' }]}>
                        <Input placeholder="VD: Công nghệ phần mềm" />
                    </Form.Item>
                    <Form.Item name="MaKhoa" label="Khoa" rules={[{ required: true }]}>
                        <Select placeholder="Chọn khoa">
                            {departments.map(d => (
                                <Select.Option key={d.MaKhoa} value={d.MaKhoa}>{d.TenKhoa}</Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Chi tiết Chuyên Ngành"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedMajor && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="Mã chuyên ngành">{selectedMajor.MaChuyenNganh}</Descriptions.Item>
                        <Descriptions.Item label="Tên chuyên ngành">{selectedMajor.TenChuyenNganh}</Descriptions.Item>
                        <Descriptions.Item label="Khoa">{selectedMajor.TenKhoa}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default Majors;
