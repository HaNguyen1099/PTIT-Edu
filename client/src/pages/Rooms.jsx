import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Input, Modal, Form, Select, notification, Space, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const Rooms = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/rooms');
            setRooms(res.data.data);
            setLoading(false);
        } catch (error) {
            notification.error({ message: 'Lỗi tải danh sách phòng học' });
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingId(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingId(record.MaPhongHoc);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedRoom(record);
        setIsDetailOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/rooms/${id}`);
            notification.success({ message: 'Xóa phòng học thành công' });
            fetchRooms();
        } catch (error) {
            notification.error({ message: 'Xóa thất bại' });
        }
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await axios.put(`/api/rooms/${editingId}`, values);
                notification.success({ message: 'Cập nhật phòng học thành công' });
            } else {
                await axios.post('/api/rooms', values);
                notification.success({ message: 'Thêm phòng học thành công' });
            }
            setIsModalOpen(false);
            form.resetFields();
            fetchRooms();
        } catch (error) {
            notification.error({ message: 'Lỗi lưu thông tin phòng học' });
        }
    };

    const filteredRooms = rooms.filter(r =>
        r.TenPhongHoc.toLowerCase().includes(searchText.toLowerCase()) ||
        r.MaPhongHoc.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: 'Mã Phòng', dataIndex: 'MaPhongHoc', key: 'MaPhongHoc' },
        { title: 'Tên Phòng', dataIndex: 'TenPhongHoc', key: 'TenPhongHoc' },
        { title: 'Loại Phòng', dataIndex: 'LoaiPhong', key: 'LoaiPhong' },
        { title: 'Sức Chứa', dataIndex: 'SucChua', key: 'SucChua' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaPhongHoc)}>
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
                    placeholder="Tìm kiếm phòng học..."
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} danger>
                    Thêm Phòng Học
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 8 }}>
                <Table
                    dataSource={filteredRooms}
                    columns={columns}
                    rowKey="MaPhongHoc"
                    loading={loading}
                />
            </Card>

            <Modal
                title={editingId ? "Cập nhật Phòng Học" : "Thêm Phòng Học Mới"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={handleOk}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="MaPhongHoc" label="Mã Phòng" rules={[{ required: true, message: 'Vui lòng nhập mã phòng' }]}>
                        <Input placeholder="VD: A2-301" disabled={!!editingId} />
                    </Form.Item>
                    <Form.Item name="TenPhongHoc" label="Tên Phòng" rules={[{ required: true, message: 'Vui lòng nhập tên phòng' }]}>
                        <Input placeholder="VD: Phòng Lý thuyết 301" />
                    </Form.Item>
                    <Form.Item name="LoaiPhong" label="Loại Phòng" rules={[{ required: true }]}>
                        <Select>
                            <Select.Option value="Lý thuyết">Lý thuyết</Select.Option>
                            <Select.Option value="Thực hành">Thực hành</Select.Option>
                            <Select.Option value="Hội trường">Hội trường</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="SucChua" label="Sức Chứa" rules={[{ required: true }]}>
                        <Input type="number" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Chi tiết Phòng Học"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedRoom && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="Mã Phòng">{selectedRoom.MaPhongHoc}</Descriptions.Item>
                        <Descriptions.Item label="Tên Phòng">{selectedRoom.TenPhongHoc}</Descriptions.Item>
                        <Descriptions.Item label="Loại Phòng">{selectedRoom.LoaiPhong}</Descriptions.Item>
                        <Descriptions.Item label="Sức Chứa">{selectedRoom.SucChua}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default Rooms;
