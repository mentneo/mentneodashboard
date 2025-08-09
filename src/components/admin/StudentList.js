import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { FaSearch, FaFilter } from 'react-icons/fa';

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, paid, pending
  const [officerData, setOfficerData] = useState({});

  useEffect(() => {
    async function fetchStudents() {
      try {
        // First, get all officer data to map to students
        const officersSnapshot = await getDocs(collection(db, 'users'));
        const officersMap = {};
        
        officersSnapshot.forEach(doc => {
          if (doc.data().role === 'officer') {
            officersMap[doc.id] = doc.data().name;
          }
        });
        
        setOfficerData(officersMap);
        
        // Then fetch all students
        const studentsSnapshot = await getDocs(
          query(collection(db, 'students'), orderBy('joiningDate', 'desc'))
        );
        
        const studentsData = studentsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          joiningDateFormatted: doc.data().joiningDate ? 
            new Date(doc.data().joiningDate.seconds * 1000).toLocaleDateString() : 
            'N/A'
        }));
        
        setStudents(studentsData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching students:", error);
        setLoading(false);
      }
    }
    
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(student => {
    // Apply search filter
    const searchMatch = 
      student.name?.toLowerCase().includes(search.toLowerCase()) || 
      student.email?.toLowerCase().includes(search.toLowerCase()) ||
      student.course?.toLowerCase().includes(search.toLowerCase());
    
    // Apply payment status filter
    const statusMatch = 
      filter === 'all' || 
      (filter === 'paid' && student.paymentStatus === 'paid') ||
      (filter === 'pending' && student.paymentStatus === 'pending');
    
    return searchMatch && statusMatch;
  });

  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading students data...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-8">All Students</h1>
      
      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 border rounded-md w-full md:w-80"
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </div>
        
        <div className="flex items-center">
          <FaFilter className="mr-2 text-gray-600" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border rounded-md px-3 py-2"
          >
            <option value="all">All Students</option>
            <option value="paid">Paid Only</option>
            <option value="pending">Pending Payment</option>
          </select>
        </div>
      </div>
      
      {/* Students Table */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p>No students found matching your criteria.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email/Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined On</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Added By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{student.name}</td>
                  <td className="px-6 py-4">
                    <div>{student.email}</div>
                    <div className="text-sm text-gray-500">{student.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{student.course}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{student.joiningDateFormatted}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {officerData[student.addedBy] || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    ${student.paymentAmount?.toLocaleString() || 0}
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
        </div>
      )}
    </div>
  );
};

export default StudentList;
