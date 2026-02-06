import React, { useEffect, useState } from 'react';
import { Form, Select, Button, message, Card, Input } from 'antd';
import axios from 'axios';

const Registration = () => {
    const [students, setStudents] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        axios.get('/api/students').then(res => setStudents(res.data.data));
        axios.get('/api/classes').then(res => setClasses(res.data.data));
    }, []);

    const onFinish = (values) => {
        setLoading(true);
        axios.post('/api/register', values)
            .then(() => {
                message.success('Registration successful!');
                form.resetFields();
            })
            .catch(err => {
                message.error('Registration failed: ' + (err.response?.data?.error || err.message));
            })
            .finally(() => setLoading(false));
    };

    return (
        <div style={{ background: '#fff', minHeight: '100vh', padding: '40px 20px' }}>
            <Card title="Đăng Ký Tín Chỉ" style={{ maxWidth: 600, margin: '0 auto' }}>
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
                        <Select showSearch optionFilterProp="label" placeholder="Chọn lớp tín chỉ">
                            {classes.map(c => (
                                <Select.Option key={c.MaLopTinChi} value={c.MaLopTinChi} label={`${c.MaLopTinChi} - ${c.TenLopTinChi}`}>
                                    {c.TenLopTinChi} ({c.TenMonHoc}) - Sĩ số: {c.SiSoThucTe}/{c.SiSoToiDa}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            Đăng ký ngay
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default Registration;
