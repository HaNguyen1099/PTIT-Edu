import React, { useEffect, useState } from 'react';
import { Table, Card, Tag, Button, Input, Modal, Form, Select, notification, Space, Popconfirm, Descriptions, Row, Col } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import axios from 'axios';

const Classes = () => {
    const [classes, setClasses] = useState([]);
    const [courses, setCourses] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [years, setYears] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedClass, setSelectedClass] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        fetchClasses();
        fetchCourses();
        fetchSemesters();
        fetchYears();
    }, []);

    const fetchClasses = () => {
        setLoading(true);
        axios.get('/api/classes')
            .then(res => {
                setClasses(res.data.data);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    const fetchCourses = async () => {
        try {
            const res = await axios.get('/api/courses');
            setCourses(res.data.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchSemesters = async () => {
        try {
            const res = await axios.get('/api/semesters');
            setSemesters(res.data.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchYears = async () => {
        try {
            const res = await axios.get('/api/academic-years');
            setYears(res.data.data);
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
        setEditingId(record.MaLopTinChi);
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedClass(record);
        setIsDetailOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/api/classes/${id}`);
            notification.success({ message: 'Xóa lớp tín chỉ thành công' });
            fetchClasses();
        } catch (error) {
            notification.error({ message: 'Xóa thất bại' });
        }
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            if (editingId) {
                await axios.put(`/api/classes/${editingId}`, values);
                notification.success({ message: 'Cập nhật lớp tín chỉ thành công' });
            } else {
                await axios.post('/api/classes', values);
                notification.success({ message: 'Thêm lớp tín chỉ thành công' });
            }
            setIsModalOpen(false);
            form.resetFields();
            fetchClasses();
        } catch (error) {
            notification.error({ message: 'Lỗi lưu thông tin lớp tín chỉ' });
        }
    };

    const filteredClasses = classes.filter(c =>
        c.TenLopTinChi.toLowerCase().includes(searchText.toLowerCase()) ||
        c.MaLopTinChi.toLowerCase().includes(searchText.toLowerCase())
    );

    const columns = [
        { title: 'Mã Lớp', dataIndex: 'MaLopTinChi', key: 'MaLopTinChi' },
        { title: 'Tên Lớp', dataIndex: 'TenLopTinChi', key: 'TenLopTinChi' },
        { title: 'Môn học', dataIndex: 'TenMonHoc', key: 'TenMonHoc' },
        { title: 'Học kỳ', dataIndex: 'TenHocKy', key: 'TenHocKy' },
        {
            title: 'Sĩ số',
            key: 'enrollment',
            render: (_, record) => (
                <span>{record.SiSoThucTe} / {record.SiSoToiDa}</span>
            )
        },
        {
            title: 'Trạng thái',
            key: 'status',
            filters: [
                { text: 'Đầy', value: 'Full' },
                { text: 'Mở', value: 'Open' },
            ],
            onFilter: (value, record) => {
                const isFull = record.SiSoThucTe >= record.SiSoToiDa;
                const status = isFull ? 'Full' : 'Open';
                return status === value;
            },
            render: (_, record) => {
                if (record.SiSoThucTe >= record.SiSoToiDa) {
                    return <Tag color="red">Đầy</Tag>;
                }
                return <Tag color="green">Mở</Tag>;
            }
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button icon={<EyeOutlined />} onClick={() => handleDetail(record)} />
                    <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
                    <Popconfirm title="Bạn có chắc chắn muốn xóa?" onConfirm={() => handleDelete(record.MaLopTinChi)}>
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
                    placeholder="Tìm lớp tín chỉ..."
                    onChange={e => setSearchText(e.target.value)}
                    style={{ width: 300 }}
                />
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} danger>
                    Thêm Lớp Tín Chỉ
                </Button>
            </div>

            <Card bordered={false} style={{ borderRadius: 8 }}>
                <Table
                    dataSource={filteredClasses}
                    columns={columns}
                    rowKey="MaLopTinChi"
                    loading={loading}
                />
            </Card>

            <Modal
                title={editingId ? "Cập nhật Lớp Tín Chỉ" : "Thêm Lớp Tín Chỉ Mới"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                onOk={handleOk}
            >
                <Form form={form} layout="vertical">
                    <Form.Item name="MaLopTinChi" label="Mã Lớp Tín Chỉ" rules={[{ required: true }]}>
                        <Input placeholder="VD: CSDL_001" disabled={!!editingId} />
                    </Form.Item>
                    <Form.Item name="TenLopTinChi" label="Tên Lớp" rules={[{ required: true }]}>
                        <Input placeholder="VD: Lớp 01" />
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="MaMonHoc" label="Môn Học" rules={[{ required: true }]}>
                                <Select placeholder="Chọn môn học">
                                    {courses.map(c => (
                                        <Select.Option key={c.MaMonHoc} value={c.MaMonHoc}>{c.TenMonHoc}</Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="MaHocKy" label="Học Kỳ" rules={[{ required: true }]}>
                                <Select placeholder="Chọn học kỳ">
                                    {semesters.map(s => (
                                        <Select.Option key={s.MaHocKy} value={s.MaHocKy}>{s.TenHocKy}</Select.Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item name="MaNienKhoa" label="Niên Khóa">
                        <Select placeholder="Chọn niên khóa">
                            {years.map(y => (
                                <Select.Option key={y.MaNienKhoa} value={y.MaNienKhoa}>{y.TenNienKhoa}</Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="SiSoThucTe" label="Sĩ Số Thực Tế" initialValue={0}>
                                <Input type="number" min={0} />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="SiSoToiDa" label="Sĩ Số Tối Đa" rules={[{ required: true }]}>
                                <Input type="number" min={1} />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>

            <Modal
                title="Chi tiết Lớp Tín Chỉ"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedClass && (
                    <Descriptions bordered column={1}>
                        <Descriptions.Item label="Mã lớp">{selectedClass.MaLopTinChi}</Descriptions.Item>
                        <Descriptions.Item label="Tên lớp">{selectedClass.TenLopTinChi}</Descriptions.Item>
                        <Descriptions.Item label="Môn học">{selectedClass.TenMonHoc}</Descriptions.Item>
                        <Descriptions.Item label="Học kỳ">{selectedClass.TenHocKy}</Descriptions.Item>
                        <Descriptions.Item label="Niên khóa">{selectedClass.TenNienKhoa}</Descriptions.Item>
                        <Descriptions.Item label="Sĩ số thực tế">{selectedClass.SiSoThucTe}</Descriptions.Item>
                        <Descriptions.Item label="Sĩ số tối đa">{selectedClass.SiSoToiDa}</Descriptions.Item>
                        <Descriptions.Item label="Trạng thái">
                            {selectedClass.SiSoThucTe >= selectedClass.SiSoToiDa ? (
                                <Tag color="red">Đầy</Tag>
                            ) : (
                                <Tag color="green">Mở</Tag>
                            )}
                        </Descriptions.Item>
                    </Descriptions>
                )}
            </Modal>
        </div>
    );
};

export default Classes;
