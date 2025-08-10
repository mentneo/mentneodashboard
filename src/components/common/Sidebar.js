import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  FaChartBar, FaUsers, FaUserTie, FaUserPlus, FaSignOutAlt, 
  FaCog, FaBars, FaTimes, FaChevronLeft, FaChevronRight, FaMoneyBillWave 
} from 'react-icons/fa';

const Sidebar = () => {
  const { isAdmin, logout } = useAuth();
  const { darkMode } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobileSidebar = () => {
    setMobileOpen(!mobileOpen);
  };

  const navLinkClass = ({ isActive }) => {
    return `flex items-center p-3 rounded-lg transition-all duration-300 ${
      isActive 
        ? darkMode 
          ? 'bg-gradient-to-r from-blue-800/50 to-purple-800/50 text-white' 
          : 'bg-blue-100 text-blue-800' 
        : darkMode 
          ? 'text-gray-300 hover:bg-gray-700/50' 
          : 'text-gray-700 hover:bg-gray-100'
    } ${collapsed ? 'justify-center' : ''}`;
  };
  
  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed top-4 left-4 z-20">
        <button
          onClick={toggleMobileSidebar}
          className={`p-2 rounded-lg focus:outline-none ${
            darkMode 
              ? 'bg-gray-800 text-white hover:bg-gray-700' 
              : 'bg-white text-gray-700 hover:bg-gray-100'
          } shadow-lg`}
        >
          {mobileOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-10"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}
      
      {/* Sidebar */}
      <div className={`fixed lg:static inset-y-0 left-0 z-10 transition-all duration-300 ease-in-out ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } ${collapsed ? 'w-20' : 'w-64'} ${
        darkMode 
          ? 'bg-dark-800 border-r border-gray-700/50' 
          : 'bg-white border-r border-gray-200'
      }`}>
        {/* Collapse Button */}
        <button
          onClick={toggleSidebar}
          className={`hidden lg:flex absolute -right-3 top-10 p-1 rounded-full ${
            darkMode 
              ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
              : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
          } shadow-md`}
        >
          {collapsed ? <FaChevronRight size={14} /> : <FaChevronLeft size={14} />}
        </button>

        <div className={`p-5 border-b ${
          darkMode ? 'border-gray-700/50' : 'border-gray-200'
        } flex items-center ${collapsed ? 'justify-center' : 'justify-start'}`}>
          {collapsed ? (
            <div className="text-2xl font-bold">M</div>
          ) : (
            <h1 className={`text-2xl font-bold ${
              darkMode ? 'text-white' : 'text-gray-800'
            }`}>Mentneo</h1>
          )}
        </div>
        
        <nav className="flex-grow p-4">
          <ul className="space-y-2">
            {isAdmin ? (
              <>
                <li>
                  <NavLink to="/admin/dashboard" className={navLinkClass}>
                    <FaChartBar className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>Dashboard</span>}
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/officers" className={navLinkClass}>
                    <FaUserTie className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>Officers</span>}
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/students" className={navLinkClass}>
                    <FaUsers className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>Students</span>}
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/finance" className={navLinkClass}>
                    <FaMoneyBillWave className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>Finance</span>}
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/settings" className={navLinkClass}>
                    <FaCog className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>Settings</span>}
                  </NavLink>
                </li>
              </>
            ) : (
              <>
                <li>
                  <NavLink to="/officer/dashboard" className={navLinkClass}>
                    <FaChartBar className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>Dashboard</span>}
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/officer/add-student" className={navLinkClass}>
                    <FaUserPlus className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>Add Student</span>}
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/officer/students" className={navLinkClass}>
                    <FaUsers className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>My Students</span>}
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/officer/settings" className={navLinkClass}>
                    <FaCog className={`${collapsed ? '' : 'mr-3'}`} />
                    {!collapsed && <span>Settings</span>}
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>
        
        <div className={`p-4 border-t ${
          darkMode ? 'border-gray-700/50' : 'border-gray-200'
        }`}>
          <button 
            onClick={logout}
            className={`flex items-center w-full p-3 rounded-lg transition-colors duration-300 ${
              darkMode 
                ? 'text-gray-300 hover:bg-red-900/30 hover:text-red-300' 
                : 'text-gray-700 hover:bg-red-100 hover:text-red-700'
            } ${collapsed ? 'justify-center' : ''}`}
          >
            <FaSignOutAlt className={`${collapsed ? '' : 'mr-3'}`} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
