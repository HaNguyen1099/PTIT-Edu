import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, DatePicker, message, Row, Col, Popconfirm, Card, Descriptions } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const res = await axios.get('/api/students');
            setStudents(res.data.data);
        } catch (error) {
            message.error('Lỗi khi tải danh sách sinh viên');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const handleAdd = () => {
        setEditingId(null);
        form.resetFields();
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingId(record.MaSinhVien);
        form.setFieldsValue({
            ...record,
            // Handle date if necessary, e.g., if record.NgaySinh is string 'YYYY-MM-DD'
        });
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedStudent(record);
        setIsDetailOpen(true);
    }

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/students/${id}`);
            message.success('Xóa sinh viên thành công');
            fetchStudents();
        } catch (error) {
            message.error('Xóa thất bại: ' + (error.response?.data?.error || error.message));
        }
    };

    const handleOk = () => {
        form.validateFields().then((values) => {
            if (editingId) {
                // Update
                axios.put(`/api/students/${editingId}`, values)
                    .then(() => {
                        message.success('Cập nhật sinh viên thành công');
                        setIsModalOpen(false);
                        fetchStudents();
                    })
                    .catch(err => message.error('Cập nhật thất bại'));
            } else {
                // Create
                axios.post('/api/students', values)
                    .then(() => {
                        message.success('Thêm sinh viên thành công');
                        setIsModalOpen(false);
                        fetchStudents();
                    })
                    .catch(err => message.error('Thêm mới thất bại'));
            }
        });
    };

    const filteredStudents = students.filter(s =>
        s.HoTen?.toLowerCase().includes(searchText.toLowerCase()) ||
        s.MaSinhVien?.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        {
            title: 'MSSV',
            dataIndex: 'MaSinhVien',
            key: 'MaSinhVien',
            sorter: (a, b) => a.MaSinhVien.localeCompare(b.MaSinhVien),
        },
        {
            title: 'Họ và Tên',
            dataIndex: 'HoTen',
            key: 'HoTen',
            sorter: (a, b) => a.HoTen.localeCompare(b.HoTen),
        },
        {
            title: 'Giới tính',
            dataIndex: 'GioiTinh',
            key: 'GioiTinh',
            render: (text) => text === 'Nam' ? 'Nam' : 'Nữ',
        },
        {
            title: 'Email',
            dataIndex: 'Email',
            key: 'Email',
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
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaSinhVien)}>
                        <Button icon={<DeleteOutlined />} danger />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <Input
                    placeholder="Tìm kiếm theo tên hoặc MSSV..."
                    prefix={<SearchOutlined />}
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                    Thêm Sinh Viên
                </Button>
            </div>

            <Table columns={columns} dataSource={filteredStudents} rowKey="MaSinhVien" loading={loading} />

            {/* Modal Add/Edit */}
            <Modal
                title={editingId ? "Cập nhật thông tin sinh viên" : "Thêm mới sinh viên"}
                open={isModalOpen}
                onOk={handleOk}
                onCancel={() => setIsModalOpen(false)}
                width={700}
            >
                <Form form={form} layout="vertical" name="student_form">
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="MaSinhVien" label="Mã Sinh Viên" rules={[{ required: true, message: 'Vui lòng nhập MSSV' }]}>
                                <Input disabled={!!editingId} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="HoTen" label="Họ và Tên" rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}>
                                <Input />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="Email" label="Email" rules={[{ type: 'email', required: true, message: 'Email không hợp lệ' }]}>
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="SoDienThoai" label="Số Điện Thoại">
                                <Input />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="GioiTinh" label="Giới Tính" rules={[{ required: true }]}>
                                <Select>
                                    <Select.Option value="Nam">Nam</Select.Option>
                                    <Select.Option value="Nu">Nữ</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="NgaySinh" label="Ngày Sinh">
                                <Input placeholder="YYYY-MM-DD" />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="HinhThucDaoTao" label="Hệ Đào Tạo">
                                <Select>
                                    <Select.Option value="Chính quy">Chính quy</Select.Option>
                                    <Select.Option value="Liên thông">Liên thông</Select.Option>
                                    <Select.Option value="Vừa học vừa làm">Vừa học vừa làm</Select.Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="MaChuyenNganh" label="Chuyên Ngành" rules={[{ required: true }]}>
                                <Input placeholder="VD: CNPM" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="MaNienKhoa" label="Niên Khóa" rules={[{ required: true }]}>
                                <Input placeholder="VD: 2023" />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>

            {/* Modal Detail */}
            <Modal
                title="Chi tiết sinh viên"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[
                    <Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>
                ]}
            >
                {selectedStudent && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="MSSV">{selectedStudent.MaSinhVien}</Descriptions.Item>
                        <Descriptions.Item label="Họ tên">{selectedStudent.HoTen}</Descriptions.Item>
                        <Descriptions.Item label="Giới tính">{selectedStudent.GioiTinh === 'Nam' ? 'Nam' : 'Nữ'}</Descriptions.Item>
                        <Descriptions.Item label="Ngày sinh">{selectedStudent.NgaySinh}</Descriptions.Item>
                        <Descriptions.Item label="Email">{selectedStudent.Email}</Descriptions.Item>
                        <Descriptions.Item label="SĐT">{selectedStudent.SoDienThoai}</Descriptions.Item>
                        <Descriptions.Item label="Chuyên ngành">{selectedStudent.TenChuyenNganh}</Descriptions.Item>
                        <Descriptions.Item label="Niên khóa">{selectedStudent.TenNienKhoa}</Descriptions.Item>
                        <Descriptions.Item label="Hệ đào tạo">{selectedStudent.HinhThucDaoTao}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default Students;
