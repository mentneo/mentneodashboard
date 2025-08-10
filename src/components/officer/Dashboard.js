import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FaUserGraduate, FaMoneyBillWave, FaExclamationTriangle } from 'react-icons/fa';

const OfficerDashboard = () => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    recentStudents: [],
    monthlyData: []
  });

  useEffect(() => {
    async function fetchData() {
      if (!currentUser) return;
      
      try {
        // Query students added by this officer
        const q = query(
          collection(db, 'students'),
          where('addedBy', '==', currentUser.uid)
        );
        
        const querySnapshot = await getDocs(q);
        const students = [];
        let totalRevenue = 0;
        let pendingPayments = 0;
        
        // Group by month for chart
        const monthlyDataMap = {};
        
        querySnapshot.forEach((doc) => {
          const student = { id: doc.id, ...doc.data() };
          students.push(student);
          
          // Calculate revenue and pending payments
          if (student.paymentStatus === 'paid') {
            totalRevenue += student.paymentAmount || 0;
          } else {
            pendingPayments += student.paymentAmount || 0;
          }
          
          // Group by month for the chart
          if (student.joiningDate) {
            const date = new Date(student.joiningDate.seconds * 1000);
            const monthYear = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            
            if (!monthlyDataMap[monthYear]) {
              monthlyDataMap[monthYear] = { 
                month: monthYear, 
                students: 0,
                revenue: 0 
              };
            }
            
            monthlyDataMap[monthYear].students += 1;
            if (student.paymentStatus === 'paid') {
              monthlyDataMap[monthYear].revenue += student.paymentAmount || 0;
            }
          }
        });
        
        // Sort students by joining date for recent students
        students.sort((a, b) => {
          const dateA = a.joiningDate ? a.joiningDate.seconds : 0;
          const dateB = b.joiningDate ? b.joiningDate.seconds : 0;
          return dateB - dateA; // Descending order
        });
        
        setStats({
          totalStudents: students.length,
          totalRevenue,
          pendingPayments,
          recentStudents: students.slice(0, 5), // Get 5 most recent
          monthlyData: Object.values(monthlyDataMap)
        });
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setLoading(false);
      }
    }
    
    fetchData();
  }, [currentUser]);

  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading dashboard data...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-8">Officer Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6 flex items-center">
          <div className="rounded-full bg-blue-100 p-3 mr-4">
            <FaUserGraduate className="text-blue-600 text-xl" />
          </div>
          <div>
            <h3 className="text-gray-500 text-sm font-medium">Total Students</h3>
            <p className="text-2xl font-bold">{stats.totalStudents}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 flex items-center">
          <div className="rounded-full bg-green-100 p-3 mr-4">
            <FaMoneyBillWave className="text-green-600 text-xl" />
          </div>
          <div>
            <h3 className="text-gray-500 text-sm font-medium">Total Revenue</h3>
            <p className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</p>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 flex items-center">
          <div className="rounded-full bg-yellow-100 p-3 mr-4">
            <FaExclamationTriangle className="text-yellow-600 text-xl" />
          </div>
          <div>
            <h3 className="text-gray-500 text-sm font-medium">Pending Payments</h3>
            <p className="text-2xl font-bold">₹{stats.pendingPayments.toLocaleString()}</p>
          </div>
        </div>
      </div>
      
      {/* Monthly Performance Chart */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-lg font-medium mb-4">Monthly Performance</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
              <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
              <Tooltip />
              <Bar yAxisId="left" dataKey="students" name="Students" fill="#8884d8" />
              <Bar yAxisId="right" dataKey="revenue" name="Revenue ($)" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Recent Students */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-medium">Recent Students</h2>
        </div>
        
        {stats.recentStudents.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No students added yet. Add your first student to get started.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined On</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {stats.recentStudents.map((student) => (
                <tr key={student.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{student.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{student.course}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {student.joiningDate ? 
                      new Date(student.joiningDate.seconds * 1000).toLocaleDateString() : 
                      'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    ₹{student.paymentAmount?.toLocaleString() || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      student.paymentStatus === 'paid' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {student.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default OfficerDashboard;
