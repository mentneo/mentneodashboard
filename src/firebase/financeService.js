import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  deleteDoc, 
  doc, 
  updateDoc,
  startAfter,
  limit,
  getDoc
} from 'firebase/firestore';
import { db } from './config';

/**
 * Add a new financial entry to Firestore
 */
export const addFinancialEntry = async (entryData) => {
  try {
    const docRef = await addDoc(collection(db, 'financials'), {
      ...entryData,
      createdAt: serverTimestamp()
    });
    return { id: docRef.id, ...entryData };
  } catch (error) {
    console.error('Error adding financial entry:', error);
    throw error;
  }
};

/**
 * Get all financial entries with optional filtering
 */
export const getFinancialEntries = async (filters = {}, pageSize = 50, lastDoc = null) => {
  try {
    let q = collection(db, 'financials');
    const queryConstraints = [];
    
    // Add filters
    if (filters.type) {
      queryConstraints.push(where('type', '==', filters.type));
    }
    
    if (filters.startDate && filters.endDate) {
      queryConstraints.push(where('date', '>=', filters.startDate));
      queryConstraints.push(where('date', '<=', filters.endDate));
    }
    
    if (filters.category) {
      queryConstraints.push(where('category', '==', filters.category));
    }
    
    // Add sorting
    queryConstraints.push(orderBy('date', 'desc'));
    
    // Create the query with all constraints
    q = query(db, 'financials', ...queryConstraints);
    
    // Add pagination if needed
    if (lastDoc) {
      q = query(q, startAfter(lastDoc), limit(pageSize));
    } else {
      q = query(q, limit(pageSize));
    }
    
    const querySnapshot = await getDocs(q);
    const entries = [];
    
    querySnapshot.forEach((doc) => {
      entries.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    const lastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];
    
    return { entries, lastVisible };
  } catch (error) {
    console.error('Error getting financial entries:', error);
    throw error;
  }
};

/**
 * Update an existing financial entry
 */
export const updateFinancialEntry = async (id, data) => {
  try {
    const entryRef = doc(db, 'financials', id);
    await updateDoc(entryRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
    return { id, ...data };
  } catch (error) {
    console.error('Error updating financial entry:', error);
    throw error;
  }
};

/**
 * Delete a financial entry
 */
export const deleteFinancialEntry = async (id) => {
  try {
    await deleteDoc(doc(db, 'financials', id));
    return { success: true, id };
  } catch (error) {
    console.error('Error deleting financial entry:', error);
    throw error;
  }
};

/**
 * Get financial statistics
 */
export const getFinancialStats = async (period = 'all') => {
  try {
    let q;
    const now = new Date();
    
    // Filter by time period if needed
    if (period === 'month') {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      q = query(
        collection(db, 'financials'),
        where('date', '>=', startOfMonth)
      );
    } else if (period === 'year') {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      q = query(
        collection(db, 'financials'),
        where('date', '>=', startOfYear)
      );
    } else {
      q = collection(db, 'financials');
    }
    
    const querySnapshot = await getDocs(q);
    const entries = [];
    
    querySnapshot.forEach((doc) => {
      entries.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    // Calculate statistics
    const totalRevenue = entries
      .filter(entry => entry.type === 'revenue')
      .reduce((sum, entry) => sum + (entry.amount || 0), 0);
      
    const totalExpenses = entries
      .filter(entry => entry.type === 'expense')
      .reduce((sum, entry) => sum + (entry.amount || 0), 0);
      
    const totalProfits = entries
      .filter(entry => entry.type === 'profit')
      .reduce((sum, entry) => sum + (entry.amount || 0), 0);
    
    return {
      totalRevenue,
      totalExpenses,
      totalProfits,
      netIncome: totalRevenue + totalProfits - totalExpenses
    };
  } catch (error) {
    console.error('Error getting financial stats:', error);
    throw error;
  }
};
