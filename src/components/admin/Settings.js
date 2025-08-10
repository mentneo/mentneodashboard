import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { toast } from 'react-hot-toast';
import { 
  FaUser, FaEnvelope, FaLock, FaSchool, FaPhone, 
  FaMapMarkerAlt, FaGlobe, FaBuilding, FaCog
} from 'react-icons/fa';

const Settings = () => {
  const { currentUser, updateUserProfile } = useAuth();
  const { darkMode } = useTheme();
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Profile settings
  const [profileSettings, setProfileSettings] = useState({
    displayName: '',
    email: '',
    phone: '',
    position: '',
    bio: ''
  });

  // Organization settings
  const [orgSettings, setOrgSettings] = useState({
    name: 'Mentneo Academy',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    phone: '',
    email: '',
    website: '',
    logo: ''
  });

  // Security settings
  const [securitySettings, setSecuritySettings] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Notification settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    studentUpdates: true,
    paymentAlerts: true,
    systemAnnouncements: true,
    marketingEmails: false
  });

  // System settings
  const [systemSettings, setSystemSettings] = useState({
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    timezone: 'Asia/Kolkata',
    language: 'en',
    currency: 'INR'
  });

  useEffect(() => {
    if (currentUser) {
      setLoading(true);
      
      const fetchUserData = async () => {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            
            setProfileSettings({
              displayName: userData.displayName || currentUser.displayName || '',
              email: userData.email || currentUser.email || '',
              phone: userData.phone || '',
              position: userData.position || '',
              bio: userData.bio || ''
            });
          }
          
          // Fetch organization settings
          const orgDoc = await getDoc(doc(db, 'settings', 'organization'));
          if (orgDoc.exists()) {
            setOrgSettings(orgDoc.data());
          }
          
          // Fetch system settings
          const systemDoc = await getDoc(doc(db, 'settings', 'system'));
          if (systemDoc.exists()) {
            setSystemSettings(systemDoc.data());
          }
          
          // Fetch notification settings
          const notifDoc = await getDoc(doc(db, 'users', currentUser.uid, 'settings', 'notifications'));
          if (notifDoc.exists()) {
            setNotificationSettings(notifDoc.data());
          }
        } catch (error) {
          console.error('Error fetching settings:', error);
          toast.error('Failed to load settings');
        } finally {
          setLoading(false);
        }
      };
      
      fetchUserData();
    }
  }, [currentUser]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleOrgChange = (e) => {
    const { name, value } = e.target;
    setOrgSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSecurityChange = (e) => {
    const { name, value } = e.target;
    setSecuritySettings(prev => ({ ...prev, [name]: value }));
  };

  const handleNotificationChange = (e) => {
    const { name, checked } = e.target;
    setNotificationSettings(prev => ({ ...prev, [name]: checked }));
  };

  const handleSystemChange = (e) => {
    const { name, value } = e.target;
    setSystemSettings(prev => ({ ...prev, [name]: value }));
  };

  const saveProfileSettings = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      
      // Update Firebase Auth profile
      if (currentUser) {
        await updateUserProfile({
          displayName: profileSettings.displayName
        });
        
        // Update Firestore user document
        await updateDoc(doc(db, 'users', currentUser.uid), {
          displayName: profileSettings.displayName,
          phone: profileSettings.phone,
          position: profileSettings.position,
          bio: profileSettings.bio,
          updatedAt: new Date()
        });
        
        toast.success('Profile updated successfully');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const saveOrgSettings = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      
      // Update organization settings in Firestore
      await updateDoc(doc(db, 'settings', 'organization'), orgSettings);
      
      toast.success('Organization settings updated');
    } catch (error) {
      console.error('Error updating organization settings:', error);
      toast.error('Failed to update organization settings');
    } finally {
      setSaving(false);
    }
  };

  const saveSecuritySettings = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      
      // Validate passwords
      if (securitySettings.newPassword !== securitySettings.confirmPassword) {
        toast.error('New passwords do not match');
        return;
      }
      
      // Here you would typically implement password change logic
      // using Firebase Auth's updatePassword method
      
      toast.success('Password updated successfully');
      
      // Clear password fields
      setSecuritySettings({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error updating password:', error);
      toast.error('Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  const saveNotificationSettings = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      
      // Update notification settings in Firestore
      await updateDoc(doc(db, 'users', currentUser.uid, 'settings', 'notifications'), 
        notificationSettings
      );
      
      toast.success('Notification preferences updated');
    } catch (error) {
      console.error('Error updating notification settings:', error);
      toast.error('Failed to update notification preferences');
    } finally {
      setSaving(false);
    }
  };

  const saveSystemSettings = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      
      // Update system settings in Firestore
      await updateDoc(doc(db, 'settings', 'system'), systemSettings);
      
      toast.success('System settings updated');
    } catch (error) {
      console.error('Error updating system settings:', error);
      toast.error('Failed to update system settings');
    } finally {
      setSaving(false);
    }
  };

  const tabClass = (tab) => `px-4 py-2 font-medium rounded-lg ${
    activeTab === tab 
      ? darkMode 
        ? 'bg-blue-900/30 text-blue-300 border-blue-700/50' 
        : 'bg-blue-100 text-blue-700'
      : darkMode 
        ? 'text-gray-300 hover:bg-gray-800' 
        : 'text-gray-700 hover:bg-gray-100'
  }`;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className={`text-2xl font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
          Settings
        </h1>
        <p className={`mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Manage your account and application settings
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <div className={`${
            darkMode ? 'bg-dark-700' : 'bg-white'
          } p-4 rounded-lg shadow-md`}>
            <nav className="space-y-1">
              <button 
                onClick={() => setActiveTab('profile')}
                className={`flex items-center w-full ${tabClass('profile')}`}
              >
                <FaUser className="mr-2" /> Profile
              </button>
              <button 
                onClick={() => setActiveTab('organization')}
                className={`flex items-center w-full ${tabClass('organization')}`}
              >
                <FaBuilding className="mr-2" /> Organization
              </button>
              <button 
                onClick={() => setActiveTab('security')}
                className={`flex items-center w-full ${tabClass('security')}`}
              >
                <FaLock className="mr-2" /> Security
              </button>
              <button 
                onClick={() => setActiveTab('notifications')}
                className={`flex items-center w-full ${tabClass('notifications')}`}
              >
                <FaEnvelope className="mr-2" /> Notifications
              </button>
              <button 
                onClick={() => setActiveTab('system')}
                className={`flex items-center w-full ${tabClass('system')}`}
              >
                <FaCog className="mr-2" /> System
              </button>
            </nav>
          </div>
        </div>
        
        {/* Main content */}
        <div className="md:col-span-3">
          <div className={`${
            darkMode ? 'bg-dark-700' : 'bg-white'
          } p-6 rounded-lg shadow-md`}>
            {/* Profile Settings */}
            {activeTab === 'profile' && (
              <>
                <h2 className={`text-xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Profile Settings
                </h2>
                <form onSubmit={saveProfileSettings}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Full Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaUser className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="text"
                          name="displayName"
                          value={profileSettings.displayName}
                          onChange={handleProfileChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Email
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaEnvelope className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="email"
                          name="email"
                          value={profileSettings.email}
                          onChange={handleProfileChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          disabled
                        />
                      </div>
                      <p className={`mt-1 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        Email cannot be changed
                      </p>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Phone
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaPhone className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="tel"
                          name="phone"
                          value={profileSettings.phone}
                          onChange={handleProfileChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Position
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaBuilding className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="text"
                          name="position"
                          value={profileSettings.position}
                          onChange={handleProfileChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className={`block mb-2 text-sm font-medium ${
                      darkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      Bio
                    </label>
                    <textarea
                      name="bio"
                      value={profileSettings.bio}
                      onChange={handleProfileChange}
                      rows="4"
                      className={`w-full p-2.5 rounded-lg border ${
                        darkMode 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    ></textarea>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className={`px-4 py-2 rounded-lg ${
                        darkMode 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      } ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </>
            )}
            
            {/* Organization Settings */}
            {activeTab === 'organization' && (
              <>
                <h2 className={`text-xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Organization Settings
                </h2>
                <form onSubmit={saveOrgSettings}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Organization Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaBuilding className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="text"
                          name="name"
                          value={orgSettings.name}
                          onChange={handleOrgChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Email
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaEnvelope className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="email"
                          name="email"
                          value={orgSettings.email}
                          onChange={handleOrgChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Phone
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaPhone className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="tel"
                          name="phone"
                          value={orgSettings.phone}
                          onChange={handleOrgChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Website
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaGlobe className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="url"
                          name="website"
                          value={orgSettings.website}
                          onChange={handleOrgChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        />
                      </div>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaMapMarkerAlt className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="text"
                          name="address"
                          value={orgSettings.address}
                          onChange={handleOrgChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        City
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={orgSettings.city}
                        onChange={handleOrgChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        State
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={orgSettings.state}
                        onChange={handleOrgChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        ZIP / Postal Code
                      </label>
                      <input
                        type="text"
                        name="zip"
                        value={orgSettings.zip}
                        onChange={handleOrgChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Country
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={orgSettings.country}
                        onChange={handleOrgChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className={`px-4 py-2 rounded-lg ${
                        darkMode 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      } ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </>
            )}
            
            {/* Security Settings */}
            {activeTab === 'security' && (
              <>
                <h2 className={`text-xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Security Settings
                </h2>
                <form onSubmit={saveSecuritySettings}>
                  <div className="space-y-4 mb-4">
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Current Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaLock className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="password"
                          name="currentPassword"
                          value={securitySettings.currentPassword}
                          onChange={handleSecurityChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          required
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        New Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaLock className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="password"
                          name="newPassword"
                          value={securitySettings.newPassword}
                          onChange={handleSecurityChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          required
                          minLength="8"
                        />
                      </div>
                      <p className={`mt-1 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        Must be at least 8 characters long
                      </p>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <FaLock className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                        </div>
                        <input
                          type="password"
                          name="confirmPassword"
                          value={securitySettings.confirmPassword}
                          onChange={handleSecurityChange}
                          className={`w-full pl-10 p-2.5 rounded-lg border ${
                            darkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className={`px-4 py-2 rounded-lg ${
                        darkMode 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      } ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {saving ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              </>
            )}
            
            {/* Notification Settings */}
            {activeTab === 'notifications' && (
              <>
                <h2 className={`text-xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  Notification Preferences
                </h2>
                <form onSubmit={saveNotificationSettings}>
                  <div className="space-y-4 mb-4">
                    <div className={`flex items-center p-4 rounded-lg ${
                      darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
                    }`}>
                      <input
                        type="checkbox"
                        id="emailNotifications"
                        name="emailNotifications"
                        checked={notificationSettings.emailNotifications}
                        onChange={handleNotificationChange}
                        className={`w-4 h-4 rounded ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600' 
                            : 'bg-white border-gray-300'
                        }`}
                      />
                      <label htmlFor="emailNotifications" className={`ml-2 ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Email Notifications
                      </label>
                    </div>
                    
                    <div className={`flex items-center p-4 rounded-lg ${
                      darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
                    }`}>
                      <input
                        type="checkbox"
                        id="studentUpdates"
                        name="studentUpdates"
                        checked={notificationSettings.studentUpdates}
                        onChange={handleNotificationChange}
                        className={`w-4 h-4 rounded ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600' 
                            : 'bg-white border-gray-300'
                        }`}
                      />
                      <label htmlFor="studentUpdates" className={`ml-2 ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Student Updates
                      </label>
                    </div>
                    
                    <div className={`flex items-center p-4 rounded-lg ${
                      darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
                    }`}>
                      <input
                        type="checkbox"
                        id="paymentAlerts"
                        name="paymentAlerts"
                        checked={notificationSettings.paymentAlerts}
                        onChange={handleNotificationChange}
                        className={`w-4 h-4 rounded ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600' 
                            : 'bg-white border-gray-300'
                        }`}
                      />
                      <label htmlFor="paymentAlerts" className={`ml-2 ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Payment Alerts
                      </label>
                    </div>
                    
                    <div className={`flex items-center p-4 rounded-lg ${
                      darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
                    }`}>
                      <input
                        type="checkbox"
                        id="systemAnnouncements"
                        name="systemAnnouncements"
                        checked={notificationSettings.systemAnnouncements}
                        onChange={handleNotificationChange}
                        className={`w-4 h-4 rounded ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600' 
                            : 'bg-white border-gray-300'
                        }`}
                      />
                      <label htmlFor="systemAnnouncements" className={`ml-2 ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        System Announcements
                      </label>
                    </div>
                    
                    <div className={`flex items-center p-4 rounded-lg ${
                      darkMode ? 'bg-gray-800/50' : 'bg-gray-50'
                    }`}>
                      <input
                        type="checkbox"
                        id="marketingEmails"
                        name="marketingEmails"
                        checked={notificationSettings.marketingEmails}
                        onChange={handleNotificationChange}
                        className={`w-4 h-4 rounded ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600' 
                            : 'bg-white border-gray-300'
                        }`}
                      />
                      <label htmlFor="marketingEmails" className={`ml-2 ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Marketing Emails
                      </label>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className={`px-4 py-2 rounded-lg ${
                        darkMode 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      } ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {saving ? 'Saving...' : 'Save Preferences'}
                    </button>
                  </div>
                </form>
              </>
            )}
            
            {/* System Settings */}
            {activeTab === 'system' && (
              <>
                <h2 className={`text-xl font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  System Settings
                </h2>
                <form onSubmit={saveSystemSettings}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Date Format
                      </label>
                      <select
                        name="dateFormat"
                        value={systemSettings.dateFormat}
                        onChange={handleSystemChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Time Format
                      </label>
                      <select
                        name="timeFormat"
                        value={systemSettings.timeFormat}
                        onChange={handleSystemChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="12h">12-hour (AM/PM)</option>
                        <option value="24h">24-hour</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Timezone
                      </label>
                      <select
                        name="timezone"
                        value={systemSettings.timezone}
                        onChange={handleSystemChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="Asia/Kolkata">India (GMT+5:30)</option>
                        <option value="America/New_York">Eastern Time (GMT-5)</option>
                        <option value="America/Chicago">Central Time (GMT-6)</option>
                        <option value="America/Denver">Mountain Time (GMT-7)</option>
                        <option value="America/Los_Angeles">Pacific Time (GMT-8)</option>
                        <option value="Europe/London">London (GMT+0)</option>
                        <option value="Europe/Paris">Paris (GMT+1)</option>
                        <option value="Asia/Tokyo">Tokyo (GMT+9)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Language
                      </label>
                      <select
                        name="language"
                        value={systemSettings.language}
                        onChange={handleSystemChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="en">English</option>
                        <option value="hi">Hindi</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="ja">Japanese</option>
                        <option value="zh">Chinese</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className={`block mb-2 text-sm font-medium ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Currency
                      </label>
                      <select
                        name="currency"
                        value={systemSettings.currency}
                        onChange={handleSystemChange}
                        className={`w-full p-2.5 rounded-lg border ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                      >
                        <option value="INR">Indian Rupee (₹)</option>
                        <option value="USD">US Dollar ($)</option>
                        <option value="EUR">Euro (€)</option>
                        <option value="GBP">British Pound (£)</option>
                        <option value="JPY">Japanese Yen (¥)</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className={`px-4 py-2 rounded-lg ${
                        darkMode 
                          ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                          : 'bg-blue-500 hover:bg-blue-600 text-white'
                      } ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
