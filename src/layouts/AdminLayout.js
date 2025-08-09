import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';
import { useTheme } from '../context/ThemeContext';

const AdminLayout = () => {
  const { darkMode } = useTheme();
  
  return (
    <div className={`flex h-screen transition-colors duration-300 ${
      darkMode ? 'bg-dark-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      <Sidebar />
      <div className="flex-1 flex flex-col lg:ml-64 transition-all duration-300">
        <Navbar />
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
