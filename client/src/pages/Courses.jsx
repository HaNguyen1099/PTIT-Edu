import React, { useEffect, useState } from 'react';
import { Table, Card, Button, Input, Modal, Form, Select, notification, Space, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const Courses = () => {
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        fetchCourses();
        fetchDepartments();
    }, []);

    const fetchCourses = () => {
        setLoading(true);
        axios.get('/api/courses')
            .then(res => {
                setCourses(res.data.data);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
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
        setEditingId(record.MaMonHoc);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedCourse(record);
        setIsDetailOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/courses/${id}`);
            notification.success({ message: 'Xóa môn học thành công' });
            fetchCourses();
        } catch (error) {
            notification.error({ message: 'Xóa thất bại' });
        }
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await axios.put(`/api/courses/${editingId}`, values);
                notification.success({ message: 'Cập nhật môn học thành công' });
            } else {
                await axios.post('/api/courses', values);
                notification.success({ message: 'Thêm môn học thành công' });
            }
            setIsModalOpen(false);
            form.resetFields();
            fetchCourses();
        } catch (error) {
            notification.error({ message: 'Lỗi lưu thông tin môn học' });
        }
    };

    const filteredCourses = courses.filter(c =>
        c.TenMonHoc.toLowerCase().includes(searchText.toLowerCase()) ||
        c.MaMonHoc.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: 'Mã Môn', dataIndex: 'MaMonHoc', key: 'MaMonHoc' },
        { title: 'Tên Môn Học', dataIndex: 'TenMonHoc', key: 'TenMonHoc', sorter: (a, b) => a.TenMonHoc.localeCompare(b.TenMonHoc) },
        { title: 'Số TC', dataIndex: 'SoTinChi', key: 'SoTinChi' },
        { title: 'Khoa', dataIndex: 'TenKhoa', key: 'TenKhoa' },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaMonHoc)}>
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
                    placeholder="Tìm môn học..."
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} danger>
                    Thêm Môn Học
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 8 }}>
                <Table
                    dataSource={filteredCourses}
                    columns={columns}
                    rowKey="MaMonHoc"
                    loading={loading}
                />
            </Card>

            <Modal
                title={editingId ? "Cập nhật Môn Học" : "Thêm Môn Học Mới"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={handleOk}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="MaMonHoc" label="Mã Môn Học" rules={[{ required: true, message: 'Vui lòng nhập mã môn học' }]}>
                        <Input placeholder="VD: CNTT001" disabled={!!editingId} />
                    </Form.Item>
                    <Form.Item name="TenMonHoc" label="Tên Môn Học" rules={[{ required: true, message: 'Vui lòng nhập tên môn học' }]}>
                        <Input placeholder="VD: Cơ sở dữ liệu" />
                    </Form.Item>
                    <Form.Item name="SoTinChi" label="Số Tín Chỉ" rules={[{ required: true, message: 'Vui lòng nhập số tín chỉ' }]}>
                        <Input type="number" min={1} max={10} />
                    </Form.Item>
                    <Form.Item name="MaKhoa" label="Khoa Quản Lý" rules={[{ required: true, message: 'Vui lòng chọn khoa' }]}>
                        <Select placeholder="Chọn khoa">
                            {departments.map(d => (
                                <Select.Option key={d.MaKhoa} value={d.MaKhoa}>{d.TenKhoa}</Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="Chi tiết Môn Học"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedCourse && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="Mã môn học">{selectedCourse.MaMonHoc}</Descriptions.Item>
                        <Descriptions.Item label="Tên môn học">{selectedCourse.TenMonHoc}</Descriptions.Item>
                        <Descriptions.Item label="Số tín chỉ">{selectedCourse.SoTinChi}</Descriptions.Item>
                        <Descriptions.Item label="Khoa quản lý">{selectedCourse.TenKhoa}</Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default Courses;
