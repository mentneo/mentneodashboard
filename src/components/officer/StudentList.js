import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { FaSearch, FaEdit, FaCheck } from 'react-icons/fa';

const StudentList = () => {
  const { currentUser } = useAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function fetchStudents() {
      if (!currentUser) return;
      
      try {
        const q = query(
          collection(db, 'students'),
          where('addedBy', '==', currentUser.uid)
        );
        
        const querySnapshot = await getDocs(q);
        const studentsData = querySnapshot.docs.map(doc => ({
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
  }, [currentUser]);

  const handleUpdatePayment = async () => {
    if (!currentStudent) return;
    
    try {
      const studentRef = doc(db, 'students', currentStudent.id);
      const newStatus = currentStudent.paymentStatus === 'paid' ? 'pending' : 'paid';
      
      await updateDoc(studentRef, {
        paymentStatus: newStatus
      });
      
      // Update local state
      setStudents(prev => 
        prev.map(student => 
          student.id === currentStudent.id 
            ? { ...student, paymentStatus: newStatus }
            : student
        )
      );
      
      setSuccess(`Payment status updated to ${newStatus}`);
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess('');
        setCurrentStudent(null);
      }, 2000);
    } catch (error) {
      console.error("Error updating payment status:", error);
    }
  };

  const filteredStudents = students.filter(student => {
    return (
      student.name?.toLowerCase().includes(search.toLowerCase()) || 
      student.email?.toLowerCase().includes(search.toLowerCase()) ||
      student.course?.toLowerCase().includes(search.toLowerCase())
    );
  });

  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading students data...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-8">My Students</h1>
      
      {/* Search Bar */}
      <div className="mb-6">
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
      </div>
      
      {/* Students Table */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p>No students found. Add a student to get started.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined On</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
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
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button 
                      onClick={() => {
                        setCurrentStudent(student);
                        setIsModalOpen(true);
                      }}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <FaEdit />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Update Payment Modal */}
      {isModalOpen && currentStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Update Payment Status</h2>
            
            {success && (
              <div className="mb-4 p-2 bg-green-100 text-green-700 rounded flex items-center">
                <FaCheck className="mr-2" />
                {success}
              </div>
            )}
            
            <p className="mb-4">
              Change payment status for <strong>{currentStudent.name}</strong>:
            </p>
            
            <p className="mb-6">
              Current Status: 
              <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                currentStudent.paymentStatus === 'paid' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {currentStudent.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
              </span>
            </p>
            
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setCurrentStudent(null);
                }}
                className="px-4 py-2 border text-gray-600 rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdatePayment}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                {currentStudent.paymentStatus === 'paid' ? 'Mark as Pending' : 'Mark as Paid'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
