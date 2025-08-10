import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { 
  addFinancialEntry, 
  getFinancialEntries, 
  updateFinancialEntry, 
  deleteFinancialEntry 
} from '../../firebase/financeService';
import { FaPlus, FaEdit, FaTrash, FaFilter, FaDownload, FaSearch } from 'react-icons/fa';
import { toast } from 'react-hot-toast';

const FinanceManagement = () => {
  const { darkMode } = useTheme();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEntry, setCurrentEntry] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    type: '',
    startDate: '',
    endDate: '',
    category: ''
  });
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0
  });

  // Form state
  const [entryData, setEntryData] = useState({
    type: 'revenue',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: '',
    description: '',
    paymentMethod: 'cash'
  });

  // Categories based on type
  const categories = {
    revenue: ['Tuition Fees', 'Certification Fees', 'Consultancy', 'Sponsorships', 'Other Income'],
    expense: ['Salaries', 'Rent', 'Utilities', 'Marketing', 'Equipment', 'Software', 'Travel', 'Other Expenses']
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      // Format dates for Firebase queries if present
      const formattedFilters = { ...filters };
      if (formattedFilters.startDate) {
        formattedFilters.startDate = new Date(formattedFilters.startDate);
      }
      if (formattedFilters.endDate) {
        formattedFilters.endDate = new Date(formattedFilters.endDate);
      }
      
      const { entries } = await getFinancialEntries(formattedFilters);
      setEntries(entries);
      calculateStats(entries);
    } catch (error) {
      toast.error('Failed to load financial data');
      console.error('Error fetching entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (entries) => {
    const totalRevenue = entries
      .filter(entry => entry.type === 'revenue')
      .reduce((sum, entry) => sum + Number(entry.amount), 0);
    
    const totalExpenses = entries
      .filter(entry => entry.type === 'expense')
      .reduce((sum, entry) => sum + Number(entry.amount), 0);
    
    setStats({
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEntryData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!entryData.amount || !entryData.date || !entryData.category) {
      toast.error('Please fill all required fields');
      return;
    }
    
    try {
      setLoading(true);
      
      const finalData = {
        ...entryData,
        amount: Number(entryData.amount)
      };
      
      if (isEditing && currentEntry) {
        await updateFinancialEntry(currentEntry.id, finalData);
        toast.success('Entry updated successfully');
      } else {
        await addFinancialEntry(finalData);
        toast.success('Entry added successfully');
      }
      
      resetForm();
      fetchEntries();
    } catch (error) {
      toast.error(isEditing ? 'Failed to update entry' : 'Failed to add entry');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (entry) => {
    setCurrentEntry(entry);
    setEntryData({
      type: entry.type,
      amount: entry.amount,
      date: entry.date,
      category: entry.category,
      description: entry.description || '',
      paymentMethod: entry.paymentMethod || 'cash'
    });
    setIsEditing(true);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      try {
        setLoading(true);
        await deleteFinancialEntry(id);
        toast.success('Entry deleted successfully');
        fetchEntries();
      } catch (error) {
        toast.error('Failed to delete entry');
        console.error('Error deleting entry:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const resetForm = () => {
    setEntryData({
      type: 'revenue',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      category: '',
      description: '',
      paymentMethod: 'cash'
    });
    setCurrentEntry(null);
    setIsEditing(false);
    setShowForm(false);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = (e) => {
    e.preventDefault();
    fetchEntries();
    setFilterOpen(false);
  };

  const resetFilters = () => {
    setFilters({
      type: '',
      startDate: '',
      endDate: '',
      category: ''
    });
  };

  const exportToCSV = () => {
    if (entries.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = ['Type', 'Amount', 'Date', 'Category', 'Description', 'Payment Method'];
    const csvRows = [];
    
    // Add headers
    csvRows.push(headers.join(','));
    
    // Add data rows
    entries.forEach(entry => {
      const values = [
        entry.type,
        entry.amount,
        entry.date,
        entry.category,
        `"${entry.description || ''}"`, // Wrap description in quotes to handle commas
        entry.paymentMethod || 'cash'
      ];
      csvRows.push(values.join(','));
    });
    
    // Create CSV content
    const csvContent = csvRows.join('\n');
    
    // Create a Blob and download link
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `finance_data_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="px-4 py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h1 className={`text-2xl font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
          Finance Management
        </h1>
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              darkMode 
                ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            <FaFilter /> Filters
          </button>
          <button
            onClick={exportToCSV}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              darkMode 
                ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            <FaDownload /> Export
          </button>
          <button
            onClick={() => {
              setShowForm(!showForm);
              if (isEditing) resetForm();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              darkMode 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            <FaPlus /> {isEditing ? 'Cancel' : 'Add Entry'}
          </button>
        </div>
      </div>

      {/* Financial Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className={`p-6 rounded-lg shadow-md ${
          darkMode ? 'bg-dark-700' : 'bg-white'
        }`}>
          <h3 className={`text-lg font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Total Revenue
          </h3>
          <p className="text-2xl font-bold text-green-500">
            ₹{stats.totalRevenue.toLocaleString()}
          </p>
        </div>
        <div className={`p-6 rounded-lg shadow-md ${
          darkMode ? 'bg-dark-700' : 'bg-white'
        }`}>
          <h3 className={`text-lg font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Total Expenses
          </h3>
          <p className="text-2xl font-bold text-red-500">
            ₹{stats.totalExpenses.toLocaleString()}
          </p>
        </div>
        <div className={`p-6 rounded-lg shadow-md ${
          darkMode ? 'bg-dark-700' : 'bg-white'
        }`}>
          <h3 className={`text-lg font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Net Profit/Loss
          </h3>
          <p className={`text-2xl font-bold ${stats.netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            ₹{stats.netProfit.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filter Panel */}
      {filterOpen && (
        <div className={`mb-6 p-4 rounded-lg shadow-md ${
          darkMode ? 'bg-dark-700' : 'bg-white'
        }`}>
          <h3 className={`text-lg font-medium mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            Filter Entries
          </h3>
          <form onSubmit={applyFilters} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Type
              </label>
              <select
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                className={`w-full p-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="">All Types</option>
                <option value="revenue">Revenue</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Start Date
              </label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className={`w-full p-2 rounded-lg border ${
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
                End Date
              </label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className={`w-full p-2 rounded-lg border ${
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
                Category
              </label>
              <select
                name="category"
                value={filters.category}
                onChange={handleFilterChange}
                className={`w-full p-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="">All Categories</option>
                <optgroup label="Revenue">
                  {categories.revenue.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </optgroup>
                <optgroup label="Expenses">
                  {categories.expense.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </optgroup>
              </select>
            </div>
            <div className="md:col-span-2 lg:col-span-4 flex gap-2 justify-end">
              <button
                type="button"
                onClick={resetFilters}
                className={`px-4 py-2 rounded-lg ${
                  darkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                Reset
              </button>
              <button
                type="submit"
                className={`px-4 py-2 rounded-lg ${
                  darkMode 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                Apply Filters
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Entry Form */}
      {showForm && (
        <div className={`mb-6 p-6 rounded-lg shadow-md ${
          darkMode ? 'bg-dark-700' : 'bg-white'
        }`}>
          <h3 className={`text-lg font-medium mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            {isEditing ? 'Edit Entry' : 'Add New Entry'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Type *
              </label>
              <select
                name="type"
                value={entryData.type}
                onChange={handleInputChange}
                className={`w-full p-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                required
              >
                <option value="revenue">Revenue</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Amount (₹) *
              </label>
              <input
                type="number"
                name="amount"
                value={entryData.amount}
                onChange={handleInputChange}
                className={`w-full p-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="Enter amount"
                required
              />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Date *
              </label>
              <input
                type="date"
                name="date"
                value={entryData.date}
                onChange={handleInputChange}
                className={`w-full p-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                required
              />
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Category *
              </label>
              <select
                name="category"
                value={entryData.category}
                onChange={handleInputChange}
                className={`w-full p-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                required
              >
                <option value="">Select Category</option>
                {categories[entryData.type].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Payment Method
              </label>
              <select
                name="paymentMethod"
                value={entryData.paymentMethod}
                onChange={handleInputChange}
                className={`w-full p-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="cash">Cash</option>
                <option value="bank">Bank Transfer</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="cheque">Cheque</option>
              </select>
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <label className={`block mb-2 text-sm font-medium ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Description
              </label>
              <textarea
                name="description"
                value={entryData.description}
                onChange={handleInputChange}
                rows="3"
                className={`w-full p-2 rounded-lg border ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                placeholder="Enter description"
              ></textarea>
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex gap-2 justify-end">
              <button
                type="button"
                onClick={resetForm}
                className={`px-4 py-2 rounded-lg ${
                  darkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`px-4 py-2 rounded-lg ${
                  darkMode 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                } ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isEditing ? 'Update Entry' : 'Add Entry'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Entries Table */}
      <div className={`rounded-lg shadow-md overflow-hidden ${
        darkMode ? 'bg-dark-700' : 'bg-white'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-full">
            <thead className={darkMode ? 'bg-gray-800' : 'bg-gray-50'}>
              <tr>
                <th className={`px-6 py-3 text-left text-xs font-medium ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                } uppercase tracking-wider`}>
                  Type
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                } uppercase tracking-wider`}>
                  Amount
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                } uppercase tracking-wider`}>
                  Date
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                } uppercase tracking-wider`}>
                  Category
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                } uppercase tracking-wider`}>
                  Description
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium ${
                  darkMode ? 'text-gray-300' : 'text-gray-700'
                } uppercase tracking-wider`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                    </div>
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan="6" className={`px-6 py-4 text-center ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    No financial entries found
                  </td>
                </tr>
              ) : (
                entries.map(entry => (
                  <tr key={entry.id} className={darkMode ? 'hover:bg-gray-750' : 'hover:bg-gray-50'}>
                    <td className={`px-6 py-4 whitespace-nowrap ${
                      entry.type === 'revenue' 
                        ? 'text-green-500' 
                        : 'text-red-500'
                    }`}>
                      {entry.type === 'revenue' ? 'Revenue' : 'Expense'}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap font-medium ${
                      entry.type === 'revenue' 
                        ? 'text-green-500' 
                        : 'text-red-500'
                    }`}>
                      ₹{entry.amount.toLocaleString()}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap ${
                      darkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {entry.date && typeof entry.date === 'object' && entry.date.toDate 
                        ? new Date(entry.date.toDate()).toLocaleDateString('en-IN')
                        : entry.date instanceof Date 
                          ? entry.date.toLocaleDateString('en-IN')
                          : typeof entry.date === 'string'
                            ? new Date(entry.date).toLocaleDateString('en-IN')
                            : 'Invalid date'}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap ${
                      darkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {entry.category}
                    </td>
                    <td className={`px-6 py-4 ${
                      darkMode ? 'text-gray-300' : 'text-gray-700'
                    }`}>
                      {entry.description || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(entry)}
                          className={`p-1 rounded-full ${
                            darkMode 
                              ? 'text-blue-400 hover:bg-gray-700' 
                              : 'text-blue-600 hover:bg-gray-100'
                          }`}
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className={`p-1 rounded-full ${
                            darkMode 
                              ? 'text-red-400 hover:bg-gray-700' 
                              : 'text-red-600 hover:bg-gray-100'
                          }`}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinanceManagement;
