import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FaEnvelope, FaLock, FaMoon, FaSun, FaSignInAlt } from 'react-icons/fa';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  async function handleSubmit(e) {
    e.preventDefault();
    
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      // Redirect happens automatically via AuthRoute
    } catch (error) {
      setError('Failed to sign in. Please check your credentials.');
      console.error(error);
    }
    
    setLoading(false);
  }

  return (
    <div className={`min-h-screen flex items-center justify-center transition-colors duration-300 ${
      darkMode ? 'bg-[#1e1e2f] text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Theme Toggle Button */}
      <button 
        onClick={toggleTheme}
        className={`absolute top-6 right-6 p-2 rounded-full ${
          darkMode 
            ? 'bg-gray-700 text-yellow-300 hover:bg-gray-600' 
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        } transition-colors duration-300`}
        aria-label="Toggle theme"
      >
        {darkMode ? <FaSun className="w-5 h-5" /> : <FaMoon className="w-5 h-5" />}
      </button>

      <div className={`w-full max-w-md p-8 rounded-2xl transition-all duration-300 transform hover:scale-[1.01] ${
        darkMode 
          ? 'bg-gray-800/30 backdrop-blur-xl border border-gray-700 shadow-xl shadow-purple-900/20' 
          : 'bg-white/80 backdrop-blur-xl border border-gray-200 shadow-xl shadow-blue-100/50'
      }`}>
        <div className="text-center mb-8">
          <h1 className={`text-4xl font-bold mb-2 ${
            darkMode ? 'text-white' : 'text-gray-800'
          }`}>Mentneo</h1>
          <div className={`h-1 w-20 mx-auto rounded-full ${
            darkMode ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-blue-600'
          }`}></div>
          <p className={`mt-3 ${
            darkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>Education Management Dashboard</p>
        </div>
        
        {error && (
          <div className={`mb-6 p-4 rounded-lg border-l-4 ${
            darkMode 
              ? 'bg-red-900/30 border-red-500 text-red-200' 
              : 'bg-red-50 border-red-500 text-red-700'
          }`}>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className={`block text-sm font-medium ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`} htmlFor="email">
              Email
            </label>
            <div className="relative">
              <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                <FaEnvelope />
              </div>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`pl-10 w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 transition-all duration-300 ${
                  darkMode 
                    ? 'bg-gray-700/50 border-gray-600 text-white focus:border-blue-500 focus:ring-blue-500' 
                    : 'bg-gray-50 border border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500'
                }`}
                placeholder="name@example.com"
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className={`block text-sm font-medium ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`} htmlFor="password">
              Password
            </label>
            <div className="relative">
              <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                <FaLock />
              </div>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`pl-10 w-full px-4 py-3 rounded-lg focus:outline-none focus:ring-2 transition-all duration-300 ${
                  darkMode 
                    ? 'bg-gray-700/50 border-gray-600 text-white focus:border-blue-500 focus:ring-blue-500' 
                    : 'bg-gray-50 border border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-blue-500'
                }`}
                placeholder="••••••••"
                required
              />
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className={`w-full flex items-center justify-center px-4 py-3 rounded-lg transition-all duration-300 ${
              darkMode 
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white' 
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50`}
          >
            {loading ? (
              'Signing in...'
            ) : (
              <>
                <FaSignInAlt className="mr-2" />
                Sign In
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
