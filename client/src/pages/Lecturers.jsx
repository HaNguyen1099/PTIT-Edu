import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Input, Modal, Form, Select, notification, Row, Col, Space, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const Lecturers = () => {
    const [lecturers, setLecturers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedLecturer, setSelectedLecturer] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        fetchLecturers();
        fetchDepartments();
    }, []);

    const fetchLecturers = async () => {
        try {
            const res = await axios.get('/api/lecturers');
            setLecturers(res.data.data);
            setLoading(false);
        } catch (error) {
            notification.error({ message: 'Lỗi tải danh sách giảng viên' });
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
        setEditingId(record.MaGiangVien);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedLecturer(record);
        setIsDetailOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/lecturers/${id}`);
            notification.success({ message: 'Xóa giảng viên thành công' });
            fetchLecturers();
        } catch (error) {
            notification.error({ message: 'Xóa thất bại' });
        }
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await axios.put(`/api/lecturers/${editingId}`, values);
                notification.success({ message: 'Cập nhật giảng viên thành công' });
            } else {
                await axios.post('/api/lecturers', values);
                notification.success({ message: 'Thêm giảng viên thành công' });
            }
            setIsModalOpen(false);
            form.resetFields();
            fetchLecturers();
        } catch (error) {
            notification.error({ message: 'Lỗi lưu thông tin giảng viên' });
        }
    };

    const columns = [
        { title: 'Mã GV', dataIndex: 'MaGiangVien', key: 'MaGiangVien' },
        { title: 'Họ Tên', dataIndex: 'HoTen', key: 'HoTen' },
        { title: 'Học Vị', dataIndex: 'HocVi', key: 'HocVi' },
        { title: 'Khoa', dataIndex: 'TenKhoa', key: 'TenKhoa' },
        { title: 'Email', dataIndex: 'Email', key: 'Email' },
        { title: 'SĐT', dataIndex: 'SoDienThoai', key: 'SoDienThoai' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaGiangVien)}>
                        <Button icon={<DeleteOutlined />} danger />
                    </Popconfirm>
                </Space>
            ),
        }
    ];

    const filteredData = lecturers.filter(item =>
        item.HoTen.toLowerCase().includes(searchText.toLowerCase()) ||
        item.MaGiangVien.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <Input
                    prefix={<SearchOutlined />}
                    placeholder="Tìm giảng viên..."
                    style={{ width: 300 }}
                    onChange={e => setSearchText(e.target.value)}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} danger>
                    Thêm Giảng Viên
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 8 }}>
                <Table
                    dataSource={filteredData}
                    columns={columns}
                    rowKey="MaGiangVien"
                    loading={loading}
                />
            </Card>

            <Modal
                title={editingId ? "Cập nhật Giảng Viên" : "Thêm Giảng Viên Mới"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={handleOk}
            >
                <Form form={form} layout="vertical">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="MaGiangVien" label="Mã Giảng Viên" rules={[{ required: true }]}>
                                <Input placeholder="VD: GV001" disabled={!!editingId} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="HoTen" label="Họ Tên" rules={[{ required: true }]}>
                                <Input placeholder="Nhập họ tên" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="GioiTinh" label="Giới Tính">
                                <Select placeholder="Chọn giới tính">
                                    <Select.Option value="Nam">Nam</Select.Option>
                                    <Select.Option value="Nữ">Nữ</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="Email" label="Email">
                                <Input placeholder="example@ptit.edu.vn" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="SoDienThoai" label="Số Điện Thoại">
                                <Input placeholder="0123456789" />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="HocVi" label="Học Vị" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value="Thạc sĩ">Thạc sĩ</Select.Option>
                                    <Select.Option value="Tiến sĩ">Tiến sĩ</Select.Option>
                                    <Select.Option value="PGS">PGS</Select.Option>
                                    <Select.Option value="GS">GS</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="MaKhoa" label="Khoa" rules={[{ required: true }]}>
                                <Select placeholder="Chọn khoa">
                                    {departments.map(d => (
                                        <Select.Option key={d.MaKhoa} value={d.MaKhoa}>{d.TenKhoa}</Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="HeSoLuong" label="Hệ Số Lương" initialValue={1.0}>
                        <Input type="number" step="0.1" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Chi tiết Giảng Viên"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedLecturer && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="Mã giảng viên">{selectedLecturer.MaGiangVien}</Descriptions.Item>
                        <Descriptions.Item label="Họ tên">{selectedLecturer.HoTen}</Descriptions.Item>
                        <Descriptions.Item label="Học vị">{selectedLecturer.HocVi}</Descriptions.Item>
                        <Descriptions.Item label="Khoa">{selectedLecturer.TenKhoa}</Descriptions.Item>
                        <Descriptions.Item label="Email">{selectedLecturer.Email}</Descriptions.Item>
                        <Descriptions.Item label="Số điện thoại">{selectedLecturer.SoDienThoai}</Descriptions.Item>
                        <Descriptions.Item label="Hệ số lương">{selectedLecturer.HeSoLuong}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default Lecturers;
