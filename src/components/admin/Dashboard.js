import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useTheme } from '../../context/ThemeContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { FaUserGraduate, FaChartLine, FaMoneyBillWave, 
  FaUserTie, FaCalendarAlt, FaInfoCircle, FaArrowRight } from 'react-icons/fa';
import { Link } from 'react-router-dom';

// Format date function to replace date-fns dependency
const formatDate = (date) => {
  const options = { year: 'numeric', month: 'short', day: '2-digit' };
  return date.toLocaleDateString('en-US', options);
};

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalStudents: 0,
    totalOfficers: 0,
    profitMargin: 0,
    monthlyRevenue: [],
    courseDistribution: [],
    enrollmentTrend: [],
    revenueByCategory: [],
    recentActivity: []
  });

  const { darkMode } = useTheme();
  const PIE_COLORS = ['#3b82f6', '#8b5cf6', '#f97316', '#10b981', '#f59e0b', '#ef4444'];

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        // Fetch students
        const studentsSnapshot = await getDocs(collection(db, 'students'));
        const students = studentsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Fetch officers
        const officersQuery = query(collection(db, 'users'), where('role', '==', 'officer'));
        const officersSnapshot = await getDocs(officersQuery);
        const officers = officersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Calculate total revenue and student count
        const totalRevenue = students.reduce((sum, student) => {
          return sum + (student.paymentStatus === 'paid' ? student.paymentAmount || 0 : 0);
        }, 0);
        
        // Calculate monthly revenue and student enrollment
        const monthlyData = {};
        const last6Months = [];
        
        // Generate last 6 months
        for (let i = 5; i >= 0; i--) {
          const date = new Date();
          date.setMonth(date.getMonth() - i);
          const monthYear = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
          last6Months.push(monthYear);
          monthlyData[monthYear] = { month: monthYear, revenue: 0, students: 0 };
        }
        
        // Process student data for charts
        students.forEach(student => {
          if (student.joiningDate) {
            const date = new Date(student.joiningDate.seconds * 1000);
            const monthYear = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            
            if (monthlyData[monthYear]) {
              if (student.paymentStatus === 'paid') {
                monthlyData[monthYear].revenue += student.paymentAmount || 0;
              }
              monthlyData[monthYear].students += 1;
            }
          }
        });
        
        // Course distribution for pie chart
        const courseMap = {};
        students.forEach(student => {
          if (student.course) {
            if (!courseMap[student.course]) {
              courseMap[student.course] = { name: student.course, value: 0, count: 0 };
            }
            courseMap[student.course].value += student.paymentAmount || 0;
            courseMap[student.course].count += 1;
          }
        });

        // Recent activity
        const recentActivity = students
          .sort((a, b) => {
            const dateA = a.joiningDate ? a.joiningDate.seconds : 0;
            const dateB = b.joiningDate ? b.joiningDate.seconds : 0;
            return dateB - dateA;
          })
          .slice(0, 5)
          .map(student => {
            const officerName = officers.find(o => o.id === student.addedBy)?.name || 'Unknown';
            return {
              studentName: student.name,
              course: student.course,
              amount: student.paymentAmount || 0,
              status: student.paymentStatus,
              date: student.joiningDate ? new Date(student.joiningDate.seconds * 1000) : new Date(),
              officerName
            };
          });

        // Revenue by category (simulated)
        const revenueCategories = [
          { name: 'Tuition', value: totalRevenue * 0.75 },
          { name: 'Materials', value: totalRevenue * 0.15 },
          { name: 'Registration', value: totalRevenue * 0.08 },
          { name: 'Other', value: totalRevenue * 0.02 }
        ];

        // Set final stats
        setStats({
          totalRevenue,
          totalStudents: students.length,
          totalOfficers: officers.length,
          profitMargin: Math.round(totalRevenue * 0.35), // 35% profit margin (simulated)
          monthlyRevenue: Object.values(monthlyData),
          courseDistribution: Object.values(courseMap).slice(0, 6), // Limit to 6 categories
          enrollmentTrend: Object.values(monthlyData),
          revenueByCategory: revenueCategories,
          recentActivity
        });
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setLoading(false);
      }
    }
    
    fetchDashboardData();
  }, []);

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Chart tooltip formatters
  const revenueTooltipFormatter = (value) => [`${formatCurrency(value)}`, 'Revenue'];
  const studentsTooltipFormatter = (value) => [`${value} students`, 'Enrollments'];

  if (loading) {
    return (
      <div className={`flex justify-center items-center h-full ${
        darkMode ? 'text-gray-200' : 'text-gray-700'
      }`}>
        <div className="text-center">
          <div className={`animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mx-auto mb-4 ${
            darkMode ? 'border-blue-500' : 'border-blue-600'
          }`}></div>
          <p className="text-lg">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
          Admin Dashboard
        </h1>
        <p className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Overview of key performance metrics and statistics
        </p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Revenue */}
        <div className={`rounded-xl overflow-hidden ${
            darkMode 
              ? 'bg-gradient-to-br from-blue-900/20 to-blue-800/30 border border-blue-700/30 backdrop-blur-sm shadow-xl shadow-blue-900/10' 
              : 'bg-white/80 border border-blue-100 shadow-lg shadow-blue-100/30'
          }`}
        >
          <div className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-sm ${darkMode ? 'text-blue-300' : 'text-blue-600'}`}>
                  Total Revenue
                </p>
                <h3 className="text-2xl font-bold mt-2">
                  {formatCurrency(stats.totalRevenue)}
                </h3>
              </div>
              <div className={`p-3 rounded-full ${
                darkMode ? 'bg-blue-800/50 text-blue-300' : 'bg-blue-100 text-blue-600'
              }`}>
                <FaMoneyBillWave size={20} />
              </div>
            </div>
            <div className={`text-xs mt-4 ${
              darkMode ? 'text-blue-300' : 'text-blue-600'
            }`}>
              <span className="inline-flex items-center">
                <FaChartLine className="mr-1" /> 
                <span>+12% from last month</span>
              </span>
            </div>
            <Link to="/admin/finance" className={`flex items-center justify-end mt-3 text-xs ${
              darkMode ? 'text-blue-300 hover:text-blue-200' : 'text-blue-600 hover:text-blue-700'
            }`}>
              <span className="mr-1">View detailed finances</span>
              <FaArrowRight size={10} />
            </Link>
          </div>
        </div>

        {/* Total Students */}
        <div className={`rounded-xl overflow-hidden ${
            darkMode 
              ? 'bg-gradient-to-br from-purple-900/20 to-purple-800/30 border border-purple-700/30 backdrop-blur-sm shadow-xl shadow-purple-900/10' 
              : 'bg-white/80 border border-purple-100 shadow-lg shadow-purple-100/30'
          }`}
        >
          <div className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-sm ${darkMode ? 'text-purple-300' : 'text-purple-600'}`}>
                  Total Students
                </p>
                <h3 className="text-2xl font-bold mt-2">
                  {stats.totalStudents.toLocaleString()}
                </h3>
              </div>
              <div className={`p-3 rounded-full ${
                darkMode ? 'bg-purple-800/50 text-purple-300' : 'bg-purple-100 text-purple-600'
              }`}>
                <FaUserGraduate size={20} />
              </div>
            </div>
            <div className={`text-xs mt-4 ${
              darkMode ? 'text-purple-300' : 'text-purple-600'
            }`}>
              <span className="inline-flex items-center">
                <FaChartLine className="mr-1" /> 
                <span>+8% from last month</span>
              </span>
            </div>
          </div>
        </div>

        {/* Profit Margin */}
        <div className={`rounded-xl overflow-hidden ${
            darkMode 
              ? 'bg-gradient-to-br from-green-900/20 to-green-800/30 border border-green-700/30 backdrop-blur-sm shadow-xl shadow-green-900/10' 
              : 'bg-white/80 border border-green-100 shadow-lg shadow-green-100/30'
          }`}
        >
          <div className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-sm ${darkMode ? 'text-green-300' : 'text-green-600'}`}>
                  Profit Margin
                </p>
                <h3 className="text-2xl font-bold mt-2">
                  {formatCurrency(stats.profitMargin)}
                </h3>
              </div>
              <div className={`p-3 rounded-full ${
                darkMode ? 'bg-green-800/50 text-green-300' : 'bg-green-100 text-green-600'
              }`}>
                <FaChartLine size={20} />
              </div>
            </div>
            <div className={`text-xs mt-4 ${
              darkMode ? 'text-green-300' : 'text-green-600'
            }`}>
              <span className="inline-flex items-center">
                <FaInfoCircle className="mr-1" /> 
                <span>35% of total revenue</span>
              </span>
            </div>
          </div>
        </div>

        {/* Total Officers */}
        <div className={`rounded-xl overflow-hidden ${
            darkMode 
              ? 'bg-gradient-to-br from-orange-900/20 to-orange-800/30 border border-orange-700/30 backdrop-blur-sm shadow-xl shadow-orange-900/10' 
              : 'bg-white/80 border border-orange-100 shadow-lg shadow-orange-100/30'
          }`}
        >
          <div className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-sm ${darkMode ? 'text-orange-300' : 'text-orange-600'}`}>
                  Total Officers
                </p>
                <h3 className="text-2xl font-bold mt-2">
                  {stats.totalOfficers}
                </h3>
              </div>
              <div className={`p-3 rounded-full ${
                darkMode ? 'bg-orange-800/50 text-orange-300' : 'bg-orange-100 text-orange-600'
              }`}>
                <FaUserTie size={20} />
              </div>
            </div>
            <div className={`text-xs mt-4 ${
              darkMode ? 'text-orange-300' : 'text-orange-600'
            }`}>
              <span className="inline-flex items-center">
                <FaCalendarAlt className="mr-1" /> 
                <span>Active this month</span>
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Revenue Chart */}
        <div className={`rounded-xl overflow-hidden ${
            darkMode 
              ? 'bg-dark-800/50 border border-gray-700/50 backdrop-blur-sm shadow-xl' 
              : 'bg-white/80 border border-gray-200 shadow-lg'
          }`}
        >
          <div className="p-6">
            <h2 className={`text-lg font-medium mb-4 ${
              darkMode ? 'text-white' : 'text-gray-800'
            }`}>Monthly Revenue</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.monthlyRevenue} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={darkMode ? "#3b82f6" : "#60a5fa"} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={darkMode ? "#3b82f6" : "#60a5fa"} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    stroke={darkMode ? "#374151" : "#e5e7eb"} 
                  />
                  <XAxis 
                    dataKey="month" 
                    stroke={darkMode ? "#9ca3af" : "#6b7280"} 
                  />
                  <YAxis 
                    stroke={darkMode ? "#9ca3af" : "#6b7280"} 
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                      borderColor: darkMode ? "#374151" : "#e5e7eb",
                      color: darkMode ? "#f9fafb" : "#111827",
                    }}
                    formatter={revenueTooltipFormatter}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke={darkMode ? "#3b82f6" : "#2563eb"} 
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* Course Distribution Pie Chart */}
        <div className={`rounded-xl overflow-hidden ${
            darkMode 
              ? 'bg-dark-800/50 border border-gray-700/50 backdrop-blur-sm shadow-xl' 
              : 'bg-white/80 border border-gray-200 shadow-lg'
          }`}
        >
          <div className="p-6">
            <h2 className={`text-lg font-medium mb-4 ${
              darkMode ? 'text-white' : 'text-gray-800'
            }`}>Revenue by Course</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.courseDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {stats.courseDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                      borderColor: darkMode ? "#374151" : "#e5e7eb",
                      color: darkMode ? "#f9fafb" : "#111827",
                    }}
                    formatter={revenueTooltipFormatter}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
      
      {/* Student Enrollment & Revenue Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Student Enrollment Trend */}
        <div className={`rounded-xl overflow-hidden ${
            darkMode 
              ? 'bg-dark-800/50 border border-gray-700/50 backdrop-blur-sm shadow-xl' 
              : 'bg-white/80 border border-gray-200 shadow-lg'
          }`}
        >
          <div className="p-6">
            <h2 className={`text-lg font-medium mb-4 ${
              darkMode ? 'text-white' : 'text-gray-800'
            }`}>Student Enrollment Trend</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.enrollmentTrend} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    stroke={darkMode ? "#374151" : "#e5e7eb"} 
                  />
                  <XAxis 
                    dataKey="month" 
                    stroke={darkMode ? "#9ca3af" : "#6b7280"} 
                  />
                  <YAxis 
                    stroke={darkMode ? "#9ca3af" : "#6b7280"} 
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                      borderColor: darkMode ? "#374151" : "#e5e7eb",
                      color: darkMode ? "#f9fafb" : "#111827",
                    }}
                    formatter={studentsTooltipFormatter}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="students" 
                    stroke={darkMode ? "#10b981" : "#34d399"} 
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* Revenue by Category */}
        <div className={`rounded-xl overflow-hidden ${
            darkMode 
              ? 'bg-dark-800/50 border border-gray-700/50 backdrop-blur-sm shadow-xl' 
              : 'bg-white/80 border border-gray-200 shadow-lg'
          }`}
        >
          <div className="p-6">
            <h2 className={`text-lg font-medium mb-4 ${
              darkMode ? 'text-white' : 'text-gray-800'
            }`}>Revenue Breakdown</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.revenueByCategory} layout="vertical">
                  <CartesianGrid 
                    strokeDasharray="3 3"
                    stroke={darkMode ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis 
                    type="number" 
                    stroke={darkMode ? "#9ca3af" : "#6b7280"} 
                  />
                  <YAxis 
                    dataKey="name" 
                    type="category"
                    stroke={darkMode ? "#9ca3af" : "#6b7280"}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? "#1f2937" : "#ffffff",
                      borderColor: darkMode ? "#374151" : "#e5e7eb",
                      color: darkMode ? "#f9fafb" : "#111827",
                    }}
                    formatter={revenueTooltipFormatter}
                  />
                  <Bar dataKey="value" fill={darkMode ? "#3b82f6" : "#2563eb"} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className={`rounded-xl overflow-hidden ${
          darkMode 
            ? 'bg-dark-800/50 border border-gray-700/50 backdrop-blur-sm shadow-xl' 
            : 'bg-white/80 border border-gray-200 shadow-lg'
        } mb-6`}
      >
        <div className="p-6">
          <h2 className={`text-lg font-medium mb-4 ${
            darkMode ? 'text-white' : 'text-gray-800'
          }`}>Recent Student Activity</h2>
          
          <div className="overflow-x-auto">
            <table className={`min-w-full ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              <thead>
                <tr className={darkMode ? 'border-b border-gray-700' : 'border-b border-gray-200'}>
                  <th className="py-3 px-4 text-left">Student</th>
                  <th className="py-3 px-4 text-left">Course</th>
                  <th className="py-3 px-4 text-left">Date</th>
                  <th className="py-3 px-4 text-left">Amount</th>
                  <th className="py-3 px-4 text-left">Status</th>
                  <th className="py-3 px-4 text-left">Added By</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentActivity.map((activity, index) => (
                  <tr key={index} className={darkMode ? 'border-b border-gray-700/50' : 'border-b border-gray-200'}>
                    <td className="py-3 px-4">{activity.studentName}</td>
                    <td className="py-3 px-4">{activity.course}</td>
                    <td className="py-3 px-4">{formatDate(activity.date)}</td>
                    <td className="py-3 px-4">{formatCurrency(activity.amount)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        activity.status === 'paid' 
                          ? darkMode ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-800'
                          : darkMode ? 'bg-yellow-900/30 text-yellow-300' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {activity.status === 'paid' ? 'Paid' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4">{activity.officerName}</td>
                  </tr>
                ))}
                
                {stats.recentActivity.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-4 px-4 text-center">
                      No recent activity found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
