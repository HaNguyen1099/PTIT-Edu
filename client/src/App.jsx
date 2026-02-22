import React, { useState } from 'react';
import { Layout, Menu, theme, Button, Breadcrumb, Dropdown, Avatar } from 'antd';
import {
  DesktopOutlined,
  PieChartOutlined,
  TeamOutlined,
  UserOutlined,
  BookOutlined,
  ScheduleOutlined,
  SettingOutlined,
  BellOutlined,
  LogoutOutlined,
  ApartmentOutlined,
  BankOutlined,
  CalendarOutlined,
  ReadOutlined,
  BarChartOutlined,
  DollarOutlined,
  FormOutlined,
  SolutionOutlined
} from '@ant-design/icons';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Courses from './pages/Courses';
import Classes from './pages/Classes';
import Registration from './pages/Registration';
import Lecturers from './pages/Lecturers';
import Departments from './pages/Departments';
import Rooms from './pages/Rooms';
import Majors from './pages/Majors';
import Semesters from './pages/Semesters';
import AcademicYears from './pages/AcademicYears';
import StudentStatistics from './pages/StudentStatistics';
import LecturerSalary from './pages/LecturerSalary';
import GradeManagement from './pages/GradeManagement';
import TeachingAssignment from './pages/TeachingAssignment';

const { Header, Content, Footer, Sider } = Layout;

function getItem(label, key, icon, children) {
  return {
    key,
    icon,
    children,
    label,
  };
}

const items = [
  getItem(<Link to="/">Tổng quan</Link>, '1', <PieChartOutlined />),
  getItem(<Link to="/students">Sinh viên</Link>, '2', <TeamOutlined />),
  getItem(<Link to="/lecturers">Giảng viên</Link>, '6', <UserOutlined />),
  getItem(<Link to="/classes">Lớp tín chỉ</Link>, '4', <DesktopOutlined />),
  getItem(<Link to="/courses">Môn học</Link>, '3', <BookOutlined />),
  getItem(<Link to="/departments">Khoa / Viện</Link>, '7', <ApartmentOutlined />),
  getItem(<Link to="/majors">Chuyên ngành</Link>, '9', <ReadOutlined />),
  getItem(<Link to="/rooms">Phòng học</Link>, '8', <BankOutlined />),
  getItem(<Link to="/semesters">Học kỳ</Link>, '10', <CalendarOutlined />),
  getItem(<Link to="/years">Niên khóa</Link>, '11', <CalendarOutlined />),
  getItem(<Link to="/grades">Quản lý Điểm</Link>, '14', <FormOutlined />),
  getItem(<Link to="/assignments">Phân công GD</Link>, '15', <SolutionOutlined />),
  getItem(<Link to="/student-stats">Thống kê SV</Link>, '12', <BarChartOutlined />),
  getItem(<Link to="/lecturer-salary">Lương GV</Link>, '13', <DollarOutlined />),
  getItem(<Link to="/registration">Đăng ký</Link>, '5', <ScheduleOutlined />),
];

const AppContent = () => {
  const location = useLocation();

  const getBreadcrumbName = (path) => {
    const map = {
      '/': 'Tổng quan',
      '/students': 'Sinh viên',
      '/courses': 'Môn học',
      '/classes': 'Lớp tín chỉ',
      '/registration': 'Đăng ký tín chỉ',
      '/lecturers': 'Giảng viên',
      '/departments': 'Khoa',
      '/rooms': 'Phòng học',
      '/majors': 'Chuyên ngành',
      '/semesters': 'Học kỳ',
      '/years': 'Niên khóa',
      '/grades': 'Quản lý Điểm',
      '/assignments': 'Phân Công Giảng Dạy',
      '/student-stats': 'Thống kê Sinh viên',
      '/lecturer-salary': 'Lương Giảng viên'
    };
    // Simple matching for sub-paths
    if (map[path]) return map[path];
    if (path.startsWith('/students')) return 'Sinh viên';
    if (path.startsWith('/lecturers')) return 'Giảng viên';
    return 'Trang chủ';
  };

  return (
    <Content style={{ margin: '0 16px' }}>
      <Breadcrumb style={{ margin: '16px 0' }}>
        <Breadcrumb.Item>PTIT Edu</Breadcrumb.Item>
        <Breadcrumb.Item>{getBreadcrumbName(location.pathname)}</Breadcrumb.Item>
      </Breadcrumb>
      <div style={{ padding: 24, minHeight: 360 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/students" element={<Students />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/registration" element={<Registration />} />
          <Route path="/lecturers" element={<Lecturers />} />
          <Route path="/departments" element={<Departments />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/majors" element={<Majors />} />
          <Route path="/semesters" element={<Semesters />} />
          <Route path="/years" element={<AcademicYears />} />
          <Route path="/grades" element={<GradeManagement />} />
          <Route path="/assignments" element={<TeachingAssignment />} />
          <Route path="/student-stats" element={<StudentStatistics />} />
          <Route path="/lecturer-salary" element={<LecturerSalary />} />
        </Routes>
      </div>
    </Content>
  );
};

const App = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Router>
      <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={(value) => setCollapsed(value)}
          theme="light"
          width={250}
          style={{ borderRight: '1px solid #f0f0f0' }}
        >
          <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {/* Logo Qvalia-style */}
            <img src="/ptit.png" alt="Logo" style={{ height: 28 }} />
            {!collapsed && (
              <span style={{ fontWeight: 'bold', fontSize: 20, color: '#1a1a1a' }}>PTIT Edu</span>
            )}
          </div>
          <Menu
            theme="light"
            defaultSelectedKeys={['1']}
            mode="inline"
            items={items}
            style={{ borderRight: 0 }}
          />
        </Sider>
        <Layout style={{ background: '#f5f7fa' }}>
          <Header
            style={{
              padding: '0 24px',
              background: '#f5f7fa',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              height: 64,
              borderBottom: 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center' }}></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Button type="text" icon={<SettingOutlined />} />
              <Button type="text" icon={<BellOutlined />} />
              <Dropdown menu={{ items: [{ key: '1', label: 'Hồ sơ', icon: <UserOutlined /> }, { key: '2', label: 'Cài đặt', icon: <SettingOutlined /> }, { type: 'divider' }, { key: '3', label: 'Đăng xuất', danger: true, icon: <LogoutOutlined /> }] }}>
                <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#f5222d' }} />
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                    <span style={{ fontWeight: 600, color: '#333' }}>Quản trị viên</span>
                    <span style={{ fontSize: 12, color: '#888' }}>Admin</span>
                  </div>
                </div>
              </Dropdown>
            </div>
          </Header>

          <AppContent />

          <Footer style={{ textAlign: 'center', background: '#f5f7fa' }}>
            PTIT Education Project ©2025 Created by Group 08
          </Footer>
        </Layout>
      </Layout>
    </Router>
  );
};

export default App;
