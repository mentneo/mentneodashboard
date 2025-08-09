import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminRoute, OfficerRoute, AuthRoute } from './components/common/ProtectedRoute';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import OfficerLayout from './layouts/OfficerLayout';

// Pages
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';

// Admin Components
import AdminDashboard from './components/admin/Dashboard';
import OfficerManagement from './components/admin/OfficerManagement';
import AdminStudentList from './components/admin/StudentList';

// Officer Components
import OfficerDashboard from './components/officer/Dashboard';
import AddStudent from './components/officer/AddStudent';
import OfficerStudentList from './components/officer/StudentList';

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Auth Routes */}
            <Route path="/login" element={
              <AuthRoute>
                <Login />
              </AuthRoute>
            } />
            <Route path="/unauthorized" element={<Unauthorized />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="officers" element={<OfficerManagement />} />
              <Route path="students" element={<AdminStudentList />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>
            
            {/* Officer Routes */}
            <Route path="/officer" element={
              <OfficerRoute>
                <OfficerLayout />
              </OfficerRoute>
            }>
              <Route path="dashboard" element={<OfficerDashboard />} />
              <Route path="add-student" element={<AddStudent />} />
              <Route path="students" element={<OfficerStudentList />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>
            
            {/* Default Route */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
