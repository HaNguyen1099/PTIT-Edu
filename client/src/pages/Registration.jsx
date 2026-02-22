import React, { useEffect, useState } from 'react';
import { Form, Select, Button, message, Card } from 'antd';
import axios from 'axios';

const Registration = () => {
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    const fetchClasses = () => {
        axios.get('/api/classes').then(res => setClasses(res.data.data));
    };

    useEffect(() => {
        axios.get('/api/students').then(res => setStudents(res.data.data));
        fetchClasses();
    }, []);

    const onClassChange = (maLopTinChi) => {
        const selectedClass = classes.find(c => c.MaLopTinChi === maLopTinChi);
        if (selectedClass) {
            form.setFieldValue('MaHocKy', selectedClass.MaHocKy);
        }
    };

    const onFinish = (values) => {
        setLoading(true);
        // values đã chứa MaSinhVien, MaLopTinChi, MaHocKy (ẩn)
        axios.post('/api/register', values)
            .then(() => {
                message.success('Đăng ký thành công!');
                form.resetFields();
                fetchClasses(); // Cập nhật lại sĩ số sau khi đăng ký thành công
            })
            .catch(err => {
                message.error('Đăng ký thất bại: ' + (err.response?.data?.error || err.message));
            })
            .finally(() => setLoading(false));
    };

    return (
        <div>
            <Card title="Đăng Ký Tín Chỉ" bordered={false} style={{ borderRadius: 8 }}>
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Form.Item name="MaSinhVien" label="Sinh viên" rules={[{ required: true, message: 'Vui lòng chọn sinh viên' }]}>
                        <Select showSearch optionFilterProp="label" placeholder="Chọn sinh viên">
                            {students.map(s => (
                                <Select.Option key={s.MaSinhVien} value={s.MaSinhVien} label={`${s.MaSinhVien} - ${s.HoTen}`}>
                                    {s.MaSinhVien} - {s.HoTen}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item name="MaLopTinChi" label="Lớp tín chỉ" rules={[{ required: true, message: 'Vui lòng chọn lớp' }]}>
                        <Select showSearch optionFilterProp="label" placeholder="Chọn lớp tín chỉ" onChange={onClassChange}>
                            {classes.map(c => (
                                <Select.Option key={c.MaLopTinChi} value={c.MaLopTinChi} label={`${c.MaLopTinChi} - ${c.TenLopTinChi}`}>
                                    {c.TenLopTinChi} ({c.TenMonHoc}) - Học kỳ: {c.MaHocKy} - Sĩ số: {c.SiSoThucTe}/{c.SiSoToiDa}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    {/* Field ẩn để lưu MaHocKy, tự động điền khi chọn lớp */}
                    <Form.Item name="MaHocKy" hidden>
                        <input />
                    </Form.Item>

                    <Form.Item style={{ textAlign: 'center' }}>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            Đăng ký ngay
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default Registration;
