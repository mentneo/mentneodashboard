import React, { useState, useEffect } from 'react';
import { collection, addDoc, doc, deleteDoc, getDocs, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, auth } from '../../firebase/config';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';

const OfficerManagement = () => {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentOfficerId, setCurrentOfficerId] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Fetch officers
  useEffect(() => {
    async function fetchOfficers() {
      try {
        const querySnapshot = await getDocs(collection(db, 'users'));
        const officersData = [];
        
        querySnapshot.forEach((doc) => {
          if (doc.data().role === 'officer') {
            officersData.push({
              id: doc.id,
              ...doc.data()
            });
          }
        });
        
        setOfficers(officersData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching officers:", error);
        setLoading(false);
      }
    }
    
    fetchOfficers();
  }, []);
  
  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Open modal for adding new officer
  const openAddModal = () => {
    setFormData({ name: '', email: '', password: '' });
    setIsEditing(false);
    setIsModalOpen(true);
    setError('');
    setSuccess('');
  };
  
  // Open modal for editing officer
  const openEditModal = async (officer) => {
    setIsEditing(true);
    setCurrentOfficerId(officer.id);
    setFormData({
      name: officer.name || '',
      email: officer.email || '',
      password: '' // Don't populate password for security
    });
    setIsModalOpen(true);
    setError('');
    setSuccess('');
  };
  
  // Add new officer
  const addOfficer = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      // Create auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      
      // Add user to Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        name: formData.name,
        email: formData.email,
        role: 'officer',
        createdAt: new Date()
      });
      
      // Update local state
      setOfficers(prev => [...prev, {
        id: userCredential.user.uid,
        name: formData.name,
        email: formData.email,
        role: 'officer'
      }]);
      
      setSuccess('Officer added successfully!');
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess('');
      }, 2000);
    } catch (error) {
      console.error("Error adding officer:", error);
      setError(error.message);
    }
  };
  
  // Update officer details
  const updateOfficer = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      const officerRef = doc(db, 'users', currentOfficerId);
      
      // Update only name (email change would require auth changes too)
      await updateDoc(officerRef, {
        name: formData.name
      });
      
      // Update local state
      setOfficers(prev => 
        prev.map(officer => 
          officer.id === currentOfficerId 
            ? { ...officer, name: formData.name }
            : officer
        )
      );
      
      setSuccess('Officer updated successfully!');
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess('');
      }, 2000);
    } catch (error) {
      console.error("Error updating officer:", error);
      setError(error.message);
    }
  };
  
  // Delete officer
  const deleteOfficer = async (id) => {
    if (window.confirm("Are you sure you want to delete this officer?")) {
      try {
        await deleteDoc(doc(db, 'users', id));
        setOfficers(prev => prev.filter(officer => officer.id !== id));
      } catch (error) {
        console.error("Error deleting officer:", error);
        alert("Failed to delete officer. Please try again.");
      }
    }
  };
  
  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading officers data...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Manage Officers</h1>
        <button 
          onClick={openAddModal}
          className="bg-blue-600 text-white px-4 py-2 rounded-md flex items-center"
        >
          <FaPlus className="mr-2" /> Add Officer
        </button>
      </div>
      
      {officers.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p>No officers found. Add your first officer to get started.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {officers.map((officer) => (
                <tr key={officer.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{officer.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{officer.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button 
                      onClick={() => openEditModal(officer)} 
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      <FaEdit />
                    </button>
                    <button 
                      onClick={() => deleteOfficer(officer.id)} 
                      className="text-red-600 hover:text-red-900"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Add/Edit Officer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">
              {isEditing ? 'Edit Officer' : 'Add New Officer'}
            </h2>
            
            {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>}
            {success && <div className="mb-4 p-2 bg-green-100 text-green-700 rounded">{success}</div>}
            
            <form onSubmit={isEditing ? updateOfficer : addOfficer}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-2" htmlFor="name">Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 mb-2" htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md"
                  disabled={isEditing}
                  required
                />
              </div>
              
              {!isEditing && (
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2" htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border rounded-md"
                    required
                  />
                </div>
              )}
              
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border text-gray-600 rounded-md hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  {isEditing ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficerManagement;
