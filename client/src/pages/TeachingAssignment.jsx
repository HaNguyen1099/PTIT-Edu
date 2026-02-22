import React, { useEffect, useState } from 'react';
import {
    Table, Button, Modal, Form, Select, InputNumber,
    message, Popconfirm, Card, Space, Tag, Typography
} from 'antd';
import { PlusOutlined, DeleteOutlined, UserOutlined, BookOutlined } from '@ant-design/icons';
import axios from 'axios';

const { Title } = Typography;

const TeachingAssignment = () => {
    const [assignments, setAssignments] = useState([]);
    const [lecturers, setLecturers] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form] = Form.useForm();

    const fetchAssignments = () => {
        setLoading(true);
        axios.get('/api/assignments')
            .then(res => setAssignments(res.data.data))
            .catch(err => message.error('Tải dữ liệu thất bại: ' + err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchAssignments();
        axios.get('/api/lecturers').then(res => setLecturers(res.data.data));
        axios.get('/api/classes').then(res => setClasses(res.data.data));
    }, []);

    const handleAdd = (values) => {
        setSubmitting(true);
        // values chứa MaGiangVien, MaLopTinChi, MaHocKy (ẩn), SoTiet, DonGiaTiet
        axios.post('/api/assignments', values)
            .then(() => {
                message.success('Phân công giảng dạy thành công!');
                setModalOpen(false);
                form.resetFields();
                fetchAssignments();
            })
            .catch(err => {
                message.error('Thất bại: ' + (err.response?.data?.error || err.message));
            })
            .finally(() => setSubmitting(false));
    };

    const handleDelete = (MaGiangVien, MaLopTinChi) => {
        axios.delete('/api/assignments', { data: { MaGiangVien, MaLopTinChi } })
            .then(() => {
                message.success('Đã hủy phân công!');
                fetchAssignments();
            })
            .catch(err => {
                message.error('Xóa thất bại: ' + (err.response?.data?.error || err.message));
            });
    };

    const columns = [
        {
            title: 'Giảng viên',
            dataIndex: 'TenGiangVien',
            key: 'TenGiangVien',
            render: (text, record) => (
                <Space>
                    <UserOutlined style={{ color: '#1890ff' }} />
                    <span>{text}</span>
                    <Tag color="blue">{record.MaGiangVien}</Tag>
                </Space>
            ),
        },
        {
            title: 'Lớp tín chỉ',
            dataIndex: 'TenLopTinChi',
            key: 'TenLopTinChi',
            render: (text, record) => (
                <Space>
                    <BookOutlined style={{ color: '#52c41a' }} />
                    <span>{text}</span>
                    <Tag color="green">{record.MaLopTinChi}</Tag>
                </Space>
            ),
        },
        {
            title: 'Số tiết',
            dataIndex: 'SoTiet',
            key: 'SoTiet',
            align: 'center',
            render: val => <Tag color="orange">{val} tiết</Tag>,
        },
        {
            title: 'Đơn giá / tiết',
            dataIndex: 'DonGiaTiet',
            key: 'DonGiaTiet',
            align: 'right',
            render: val => val != null
                ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val)
                : '—',
        },
        {
            title: 'Thao tác',
            key: 'action',
            align: 'center',
            render: (_, record) => (
                <Popconfirm
                    title="Hủy phân công này?"
                    description={`GV ${record.TenGiangVien} – Lớp ${record.TenLopTinChi}`}
                    onConfirm={() => handleDelete(record.MaGiangVien, record.MaLopTinChi)}
                    okText="Xóa"
                    cancelText="Hủy"
                    okButtonProps={{ danger: true }}
                >
                    <Button danger icon={<DeleteOutlined />} size="small">Hủy phân công</Button>
                </Popconfirm>
            ),
        },
    ];

    return (
        <div>
            <Card
                title={<Title level={4} style={{ margin: 0 }}>Phân Công Giảng Dạy</Title>}
                extra={
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => setModalOpen(true)}
                    >
                        Thêm phân công
                    </Button>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
            >
                <Table
                    columns={columns}
                    dataSource={assignments}
                    rowKey={r => `${r.MaGiangVien}-${r.MaLopTinChi}`}
                    loading={loading}
                    pagination={{ pageSize: 10, showTotal: total => `Tổng ${total} phân công` }}
                    bordered
                    size="middle"
                />
            </Card>

            <Modal
                title="Thêm phân công giảng dạy"
                open={modalOpen}
                onCancel={() => { setModalOpen(false); form.resetFields(); }}
                onOk={() => form.submit()}
                okText="Phân công"
                cancelText="Hủy"
                confirmLoading={submitting}
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleAdd} style={{ marginTop: 16 }}>
                    <Form.Item
                        name="MaGiangVien"
                        label="Giảng viên"
                        rules={[{ required: true, message: 'Vui lòng chọn giảng viên' }]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            placeholder="Tìm và chọn giảng viên"
                        >
                            {lecturers.map(lv => (
                                <Select.Option
                                    key={lv.MaGiangVien}
                                    value={lv.MaGiangVien}
                                    label={`${lv.MaGiangVien} - ${lv.HoTen}`}
                                >
                                    <Space>
                                        <Tag color="blue">{lv.MaGiangVien}</Tag>
                                        {lv.HoTen}
                                        {lv.HocVi && <Tag>{lv.HocVi}</Tag>}
                                    </Space>
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="MaLopTinChi"
                        label="Lớp tín chỉ"
                        rules={[{ required: true, message: 'Vui lòng chọn lớp tín chỉ' }]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            placeholder="Tìm và chọn lớp tín chỉ"
                            onChange={(maLopTinChi) => {
                                const sel = classes.find(c => c.MaLopTinChi === maLopTinChi);
                                if (sel) form.setFieldValue('MaHocKy', sel.MaHocKy);
                            }}
                        >
                            {classes.map(c => (
                                <Select.Option
                                    key={c.MaLopTinChi}
                                    value={c.MaLopTinChi}
                                    label={`${c.MaLopTinChi} - ${c.TenLopTinChi}`}
                                >
                                    <Space>
                                        <Tag color="green">{c.MaLopTinChi}</Tag>
                                        {c.TenLopTinChi}
                                        <span style={{ color: '#888', fontSize: 12 }}>({c.TenMonHoc}) – HK: {c.MaHocKy}</span>
                                    </Space>
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    {/* Field ẩn: tự động điền khi chọn lớp */}
                    <Form.Item name="MaHocKy" hidden><input /></Form.Item>

                    <Form.Item
                        name="SoTiet"
                        label="Số tiết dạy"
                        rules={[{ required: true, message: 'Vui lòng nhập số tiết' }]}
                    >
                        <InputNumber min={1} max={200} style={{ width: '100%' }} placeholder="VD: 45" addonAfter="tiết" />
                    </Form.Item>

                    <Form.Item
                        name="DonGiaTiet"
                        label="Đơn giá / tiết (VNĐ)"
                        rules={[{ required: true, message: 'Vui lòng nhập đơn giá' }]}
                    >
                        <InputNumber
                            min={0}
                            style={{ width: '100%' }}
                            placeholder="VD: 200000"
                            formatter={val => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={val => val.replace(/,/g, '')}
                            addonAfter="VNĐ"
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default TeachingAssignment;
