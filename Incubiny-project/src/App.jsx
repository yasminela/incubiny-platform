import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Home from './pages/Home';
import Profile from './pages/Profile';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/AdminDashboard';
import ProjectHolderDashboard from './pages/ProjectHolderDashboard';
import Sidebar from './components/common/Sidebar';
import ProgramDetail from './pages/ProgramDetail';


import ProjectList from './projects/ProjectList';
import ProjectDetail from './projects/ProjectDetail';
import ProjectForm from './projects/ProjectForm';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

function App() {
  const isAuthenticated = !!localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const userRole = user.role;

  const ProtectedRoute = ({ children, allowedRoles = [] }) => {
    if (!isAuthenticated) return <Navigate to="/login" />;
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) return <Navigate to="/" />;
    return children;
  };

  const Layout = ({ children }) => {
    if (!isAuthenticated) return children;
    return (
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <div style={{ 
          marginLeft: '260px', 
          flex: 1,
          backgroundColor: '#f8f9fa',
          minHeight: '100vh',
          width: 'calc(100% - 260px)'
        }}>
          <div style={{ padding: '24px 32px' }}>
            {children}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/program-detail" element={<ProgramDetail />} />

        <Route path="/" element={
          <ProtectedRoute>
            <Layout>
              <Home />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/profile" element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['project_holder']}>
            <Layout>
              <ProjectHolderDashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/projects" element={
          <ProtectedRoute allowedRoles={['project_holder', 'admin']}>
            <Layout>
              <ProjectList userRole={userRole} />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/projects/new" element={
          <ProtectedRoute allowedRoles={['project_holder']}>
            <Layout>
              <ProjectForm />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/projects/:id" element={
          <ProtectedRoute allowedRoles={['project_holder', 'admin']}>
            <Layout>
              <ProjectDetail userRole={userRole} />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/projects/:id/edit" element={
          <ProtectedRoute allowedRoles={['project_holder', 'admin']}>
            <Layout>
              <ProjectForm isEdit={true} />
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;