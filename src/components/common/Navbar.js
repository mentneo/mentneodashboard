import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ThemeToggle from '../ui/ThemeToggle';
import { FaSearch, FaBell, FaUser, FaChevronDown } from 'react-icons/fa';

const Navbar = () => {
  const { currentUser, userRole, logout } = useAuth();
  const { darkMode } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  return (
    <nav className={`sticky top-0 z-10 ${
      darkMode 
        ? 'bg-dark-800/95 backdrop-blur-sm border-b border-gray-700/50 shadow-md' 
        : 'bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm'
    } px-4 py-2.5`}>
      <div className="flex justify-between items-center">
        {/* Left side - Search */}
        <div className="relative flex-1 max-w-sm">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <FaSearch className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
          </div>
          <input 
            type="text" 
            className={`block w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${
              darkMode 
                ? 'bg-dark-700/50 text-white border-dark-500 focus:ring-blue-600' 
                : 'bg-gray-50 text-gray-900 border border-gray-300 focus:ring-blue-500'
            }`}
            placeholder="Search..." 
          />
        </div>
        
        {/* Right side - User menu & theme toggle */}
        <div className="flex items-center ml-4 space-x-4">
          {/* Notifications */}
          <button className={`p-2 rounded-full ${
            darkMode 
              ? 'text-gray-300 hover:bg-dark-700' 
              : 'text-gray-700 hover:bg-gray-100'
          }`}>
            <FaBell />
          </button>
          
          {/* Theme Toggle */}
          <ThemeToggle />
          
          {/* User Menu */}
          <div className="relative">
            <button 
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={`flex items-center space-x-2 p-2 rounded-lg ${
                darkMode 
                  ? 'hover:bg-dark-700 text-white' 
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                darkMode 
                  ? 'bg-gradient-to-br from-blue-600 to-purple-600' 
                  : 'bg-blue-600'
              } text-white`}>
                <FaUser />
              </div>
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium">
                  {currentUser?.email?.split('@')[0]}
                </div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {userRole === 'admin' ? 'Administrator' : 'Officer'}
                </div>
              </div>
              <FaChevronDown className="hidden md:block h-4 w-4" />
            </button>
            
            {showUserMenu && (
              <div 
                className={`absolute right-0 mt-2 w-48 py-2 rounded-md shadow-lg ${
                  darkMode 
                    ? 'bg-dark-700 border border-gray-700 text-white' 
                    : 'bg-white border border-gray-200 text-gray-800'
                }`}
              >
                <a 
                  href="#profile" 
                  className={`block px-4 py-2 text-sm ${
                    darkMode ? 'hover:bg-dark-600' : 'hover:bg-gray-100'
                  }`}
                >
                  Your Profile
                </a>
                <a 
                  href="#settings" 
                  className={`block px-4 py-2 text-sm ${
                    darkMode ? 'hover:bg-dark-600' : 'hover:bg-gray-100'
                  }`}
                >
                  Settings
                </a>
                <div className={`my-1 border-t ${
                  darkMode ? 'border-gray-700' : 'border-gray-200'
                }`}></div>
                <button 
                  onClick={handleLogout} 
                  className={`block w-full text-left px-4 py-2 text-sm ${
                    darkMode 
                      ? 'hover:bg-red-900/30 text-red-300' 
                      : 'hover:bg-red-50 text-red-600'
                  }`}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
