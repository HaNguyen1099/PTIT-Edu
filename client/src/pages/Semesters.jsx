import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Input, Modal, Form, DatePicker, notification, Space, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

const Semesters = () => {
    const [semesters, setSemesters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedSemester, setSelectedSemester] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        fetchSemesters();
    }, []);

    const fetchSemesters = async () => {
        try {
            const res = await axios.get('/api/semesters');
            setSemesters(res.data.data);
            setLoading(false);
        } catch (error) {
            notification.error({ message: 'Lỗi tải danh sách học kỳ' });
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingId(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingId(record.MaHocKy);
        form.setFieldsValue({
            ...record,
            NgayBatDau: record.NgayBatDau ? dayjs(record.NgayBatDau) : null,
            NgayKetThuc: record.NgayKetThuc ? dayjs(record.NgayKetThuc) : null,
        });
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedSemester(record);
        setIsDetailOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/semesters/${id}`);
            notification.success({ message: 'Xóa học kỳ thành công' });
            fetchSemesters();
        } catch (error) {
            notification.error({ message: 'Xóa thất bại' });
        }
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            const payload = {
                ...values,
                NgayBatDau: values.NgayBatDau.format('YYYY-MM-DD'),
                NgayKetThuc: values.NgayKetThuc.format('YYYY-MM-DD')
            };
            if (editingId) {
                await axios.put(`/api/semesters/${editingId}`, payload);
                notification.success({ message: 'Cập nhật học kỳ thành công' });
            } else {
                await axios.post('/api/semesters', payload);
                notification.success({ message: 'Thêm học kỳ thành công' });
            }
            setIsModalOpen(false);
            form.resetFields();
            fetchSemesters();
        } catch (error) {
            if (error?.errorFields) return; // validation error — Ant Design tự hiển thị
            notification.error({
                message: 'Lỗi lưu thông tin học kỳ',
                description: error?.response?.data?.error || error.message
            });
        }
    };

    const filteredSemesters = semesters.filter(s =>
        s.TenHocKy.toLowerCase().includes(searchText.toLowerCase()) ||
        s.MaHocKy.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: 'Mã HK', dataIndex: 'MaHocKy', key: 'MaHocKy' },
        { title: 'Tên Học Kỳ', dataIndex: 'TenHocKy', key: 'TenHocKy' },
        { title: 'Ngày Bắt Đầu', dataIndex: 'NgayBatDau', key: 'NgayBatDau' },
        { title: 'Ngày Kết Thúc', dataIndex: 'NgayKetThuc', key: 'NgayKetThuc' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaHocKy)}>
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
                    placeholder="Tìm học kỳ..."
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} danger>
                    Thêm Học Kỳ
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 8 }}>
                <Table
                    dataSource={filteredSemesters}
                    columns={columns}
                    rowKey="MaHocKy"
                    loading={loading}
                />
            </Card>

            <Modal
                title={editingId ? "Cập nhật Học Kỳ" : "Thêm Học Kỳ Mới"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={handleOk}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="MaHocKy" label="Mã Học Kỳ" rules={[{ required: true }]}>
                        <Input placeholder="VD: 20231" disabled={!!editingId} />
                    </Form.Item>
                    <Form.Item name="TenHocKy" label="Tên Học Kỳ" rules={[{ required: true }]}>
                        <Input placeholder="VD: Học kỳ 1 năm 2023" />
                    </Form.Item>
                    <Form.Item name="NgayBatDau" label="Ngày Bắt Đầu" rules={[{ required: true, message: 'Vui lòng chọn ngày bắt đầu' }]}>
                        <DatePicker
                            style={{ width: '100%' }}
                            format="DD/MM/YYYY"
                            onChange={() => form.validateFields(['NgayKetThuc'])}
                        />
                    </Form.Item>
                    <Form.Item
                        name="NgayKetThuc"
                        label="Ngày Kết Thúc"
                        dependencies={['NgayBatDau']}
                        rules={[
                            { required: true, message: 'Vui lòng chọn ngày kết thúc' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    const start = getFieldValue('NgayBatDau');
                                    if (!value || !start) return Promise.resolve();
                                    if (value.isBefore(start) || value.isSame(start))
                                        return Promise.reject(new Error('Ngày kết thúc phải sau ngày bắt đầu'));
                                    const weeks = value.diff(start, 'week');
                                    if (weeks > 16)
                                        return Promise.reject(new Error(`Thời gian học kỳ tối đa 16 tuần (hiện tại: ${weeks} tuần)`));
                                    return Promise.resolve();
                                }
                            })
                        ]}
                    >
                        <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Chi tiết Học Kỳ"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedSemester && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="Mã học kỳ">{selectedSemester.MaHocKy}</Descriptions.Item>
                        <Descriptions.Item label="Tên học kỳ">{selectedSemester.TenHocKy}</Descriptions.Item>
                        <Descriptions.Item label="Ngày bắt đầu">{selectedSemester.NgayBatDau}</Descriptions.Item>
                        <Descriptions.Item label="Ngày kết thúc">{selectedSemester.NgayKetThuc}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default Semesters;
