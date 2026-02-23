import React, { useEffect, useState } from 'react';
import { Table, Card, Button, Input, Modal, Form, Select, Tag, notification, Space, Popconfirm, Descriptions, Divider, List } from 'antd';
import { PlusOutlined, SearchOutlined, EyeOutlined, EditOutlined, DeleteOutlined, CloseOutlined } from '@ant-design/icons';
import axios from 'axios';

const Courses = () => {
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [majors, setMajors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [form] = Form.useForm();
    const [searchText, setSearchText] = useState('');
    const [loaiMon, setLoaiMon] = useState('ChuyenNganh');

    // Môn tiên quyết
    const [prerequisites, setPrerequisites] = useState([]);
    const [prereqLoading, setPrereqLoading] = useState(false);
    const [addingPrereq, setAddingPrereq] = useState(false);
    const [selectedPrereq, setSelectedPrereq] = useState(null);

    useEffect(() => {
        fetchCourses();
        fetchDepartments();
        fetchMajors();
    }, []);

    const fetchCourses = () => {
        setLoading(true);
        axios.get('/api/courses')
            .then(res => setCourses(res.data.data))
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

    const fetchMajors = async () => {
        try {
            const res = await axios.get('/api/majors');
            setMajors(res.data.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchPrerequisites = async (maMonHoc) => {
        setPrereqLoading(true);
        try {
            const res = await axios.get(`/api/courses/${maMonHoc}/prerequisites`);
            setPrerequisites(res.data.data);
        } catch (error) {
            notification.error({ message: 'Lỗi tải môn tiên quyết' });
        } finally {
            setPrereqLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingId(null);
        setLoaiMon('ChuyenNganh');
        form.resetFields();
        form.setFieldsValue({ LoaiMon: 'ChuyenNganh' });
        setIsModalOpen(true);
    };

    const handleEdit = (record) => {
        setEditingId(record.MaMonHoc);
        setLoaiMon(record.LoaiMon || 'ChuyenNganh');
        form.setFieldsValue(record);
        setIsModalOpen(true);
    };

    const handleDetail = (record) => {
        setSelectedCourse(record);
        setPrerequisites([]);
        setSelectedPrereq(null);
        setAddingPrereq(false);
        fetchPrerequisites(record.MaMonHoc);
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
            // Nếu là môn cơ bản thì MaNganh = null
            if (values.LoaiMon === 'CoBan') values.MaNganh = null;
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
            const errMsg = error.response?.data?.error || 'Lỗi lưu thông tin môn học';
            notification.error({ message: errMsg });
        }
    };

    const handleAddPrerequisite = async () => {
        if (!selectedPrereq) return notification.warning({ message: 'Vui lòng chọn môn tiên quyết' });
        try {
            await axios.post(`/api/courses/${selectedCourse.MaMonHoc}/prerequisites`, { MaMonTienQuyet: selectedPrereq });
            notification.success({ message: 'Đã thêm môn tiên quyết' });
            setSelectedPrereq(null);
            setAddingPrereq(false);
            fetchPrerequisites(selectedCourse.MaMonHoc);
        } catch (error) {
            notification.error({ message: error.response?.data?.error || 'Lỗi thêm môn tiên quyết' });
        }
    };

    const handleDeletePrerequisite = async (preId) => {
        try {
            await axios.delete(`/api/courses/${selectedCourse.MaMonHoc}/prerequisites/${preId}`);
            notification.success({ message: 'Đã xóa môn tiên quyết' });
            fetchPrerequisites(selectedCourse.MaMonHoc);
        } catch (error) {
            notification.error({ message: 'Lỗi xóa môn tiên quyết' });
        }
    };

    const filteredCourses = courses.filter(c =>
        c.TenMonHoc.toLowerCase().includes(searchText.toLowerCase()) ||
        c.MaMonHoc.toLowerCase().includes(searchText.toLowerCase())
    );

    // Danh sách môn có thể chọn làm tiên quyết (loại trừ chính môn đang xem và môn đã thêm)
    const prereqOptions = courses.filter(c =>
        c.MaMonHoc !== selectedCourse?.MaMonHoc &&
        !prerequisites.some(p => p.MaMonTienQuyet === c.MaMonHoc)
    );

    const columns = [
        { title: 'Mã Môn', dataIndex: 'MaMonHoc', key: 'MaMonHoc', width: 120 },
        { title: 'Tên Môn Học', dataIndex: 'TenMonHoc', key: 'TenMonHoc', sorter: (a, b) => a.TenMonHoc.localeCompare(b.TenMonHoc) },
        { title: 'Số TC', dataIndex: 'SoTinChi', key: 'SoTinChi', width: 80, align: 'center' },
        { title: 'Khoa', dataIndex: 'TenKhoa', key: 'TenKhoa' },
        { title: 'Chuyên ngành', dataIndex: 'TenChuyenNganh', key: 'TenChuyenNganh', render: v => v || <span style={{ color: '#aaa' }}>—</span> },
        {
            title: 'Loại môn',
            dataIndex: 'LoaiMon',
            key: 'LoaiMon',
            width: 130,
            render: v => v === 'CoBan'
                ? <Tag color="blue">Cơ bản</Tag>
                : <Tag color="green">Chuyên ngành</Tag>
        },
        {
            title: 'Hành động',
            key: 'action',
            width: 120,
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
                    scroll={{ x: 900 }}
                />
            </Card>

            {/* Modal Thêm / Cập nhật */}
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
                    <Form.Item name="LoaiMon" label="Loại Môn" rules={[{ required: true, message: 'Vui lòng chọn loại môn' }]}>
                        <Select
                            placeholder="Chọn loại môn"
                            onChange={v => {
                                setLoaiMon(v);
                                if (v === 'CoBan') form.setFieldValue('MaNganh', undefined);
                            }}
                        >
                            <Select.Option value="CoBan">Cơ bản (dùng chung, không giới hạn)</Select.Option>
                            <Select.Option value="ChuyenNganh">Chuyên ngành</Select.Option>
                        </Select>
                    </Form.Item>
                    {loaiMon === 'ChuyenNganh' && (
                        <Form.Item
                            name="MaNganh"
                            label="Chuyên Ngành Sở Hữu"
                            rules={[{ required: true, message: 'Vui lòng chọn chuyên ngành sở hữu môn này' }]}
                        >
                            <Select placeholder="Chọn chuyên ngành">
                                {majors.map(m => (
                                    <Select.Option key={m.MaNganh} value={m.MaNganh}>
                                        {m.TenChuyenNganh} ({m.TenKhoa})
                                    </Select.Option>
                                ))}
                            </Select>
                        </Form.Item>
                    )}
                </Form>
            </Modal>

            {/* Modal Chi tiết + Tiên quyết */}
            <Modal
                title="Chi tiết Môn Học"
                open={isDetailOpen}
                onCancel={() => setIsDetailOpen(false)}
                width={600}
                footer={[<Button key="close" onClick={() => setIsDetailOpen(false)}>Đóng</Button>]}
            >
                {selectedCourse && (
                    <>
                        <Descriptions bordered column={1} size="small">
                            <Descriptions.Item label="Mã môn học">{selectedCourse.MaMonHoc}</Descriptions.Item>
                            <Descriptions.Item label="Tên môn học">{selectedCourse.TenMonHoc}</Descriptions.Item>
                            <Descriptions.Item label="Số tín chỉ">{selectedCourse.SoTinChi}</Descriptions.Item>
                            <Descriptions.Item label="Khoa quản lý">{selectedCourse.TenKhoa}</Descriptions.Item>
                            <Descriptions.Item label="Chuyên ngành">{selectedCourse.TenChuyenNganh || '—'}</Descriptions.Item>
                            <Descriptions.Item label="Loại môn">
                                {selectedCourse.LoaiMon === 'CoBan'
                                    ? <Tag color="blue">Cơ bản</Tag>
                                    : <Tag color="green">Chuyên ngành</Tag>}
                            </Descriptions.Item>
                        </Descriptions>

                        <Divider orientation="left" style={{ marginTop: 20 }}>
                            Môn Học Tiên Quyết
                        </Divider>

                        {/* Danh sách tiên quyết hiện tại */}
                        {prereqLoading ? (
                            <div style={{ color: '#999', marginBottom: 8 }}>Đang tải...</div>
                        ) : prerequisites.length === 0 ? (
                            <div style={{ color: '#aaa', marginBottom: 12 }}>Không có môn tiên quyết.</div>
                        ) : (
                            <List
                                size="small"
                                style={{ marginBottom: 12 }}
                                dataSource={prerequisites}
                                renderItem={item => (
                                    <List.Item
                                        actions={[
                                            <Popconfirm
                                                key="del"
                                                title={`Xóa môn "${item.TenMonHoc}" khỏi tiên quyết?`}
                                                onConfirm={() => handleDeletePrerequisite(item.MaMonTienQuyet)}
                                            >
                                                <Button
                                                    icon={<CloseOutlined />}
                                                    size="small"
                                                    danger
                                                />
                                            </Popconfirm>
                                        ]}
                                    >
                                        <Tag color="orange" style={{ fontSize: 13 }}>
                                            {item.MaMonTienQuyet}
                                        </Tag>
                                        {item.TenMonHoc} &nbsp;
                                        <span style={{ color: '#888' }}>({item.SoTinChi} TC)</span>
                                    </List.Item>
                                )}
                            />
                        )}

                        {/* Thêm môn tiên quyết mới */}
                        {addingPrereq ? (
                            <Space style={{ width: '100%' }}>
                                <Select
                                    placeholder="Chọn môn tiên quyết..."
                                    style={{ width: 360 }}
                                    value={selectedPrereq}
                                    onChange={v => setSelectedPrereq(v)}
                                    showSearch
                                    optionFilterProp="children"
                                >
                                    {prereqOptions.map(c => (
                                        <Select.Option key={c.MaMonHoc} value={c.MaMonHoc}>
                                            [{c.MaMonHoc}] {c.TenMonHoc}
                                        </Select.Option>
                                    ))}
                                </Select>
                                <Button type="primary" onClick={handleAddPrerequisite}>Xác nhận</Button>
                                <Button onClick={() => { setAddingPrereq(false); setSelectedPrereq(null); }}>Hủy</Button>
                            </Space>
                        ) : (
                            <Button
                                icon={<PlusOutlined />}
                                onClick={() => setAddingPrereq(true)}
                                size="small"
                            >
                                Thêm môn tiên quyết
                            </Button>
                        )}
                    </>
                )}
            </Modal>
        </div>
    );
};

export default Courses;
