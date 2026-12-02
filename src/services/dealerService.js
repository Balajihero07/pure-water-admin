
import {
  collection,
  getDocs,
  doc,
  writeBatch,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from './firebase';

// Get all dealer registration requests
export const getDealerRequests = async () => {
  try {
    const snapshot = await getDocs(collection(db, 'dealerRequests'));

    const requests = snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));

    return requests.sort((a, b) => {
      const dateA = a.createdAt?.toMillis?.() || 0;
      const dateB = b.createdAt?.toMillis?.() || 0;
      return dateB - dateA;
    });
  } catch (error) {
    console.error('Get Dealer Requests Error:', error);
    throw error;
  }
};

// Approve dealer registration
export const approveDealer = async (uid, request) => {
  try {
    const batch = writeBatch(db);

    const userRef = doc(db, 'users', uid);
    const requestRef = doc(db, 'dealerRequests', uid);

    // Create approved dealer profile
    batch.set(userRef, {
      uid,
      name: request.name || '',
      email: request.email || '',
      phone: request.phone || '',
      role: 'dealer',
      dealerStatus: 'approved',
      createdAt: serverTimestamp(),
    });

    // Update registration request
    batch.update(requestRef, {
      status: 'approved',
    });

    await batch.commit();

    return true;
  } catch (error) {
    console.error('Approve Dealer Error:', error);
    throw error;
  }
};

// Reject dealer registration
export const rejectDealer = async (uid) => {
  try {
    const requestRef = doc(db, 'dealerRequests', uid);

    await updateDoc(requestRef, {
      status: 'rejected',
    });

    return true;
  } catch (error) {
    console.error('Reject Dealer Error:', error);
    throw error;
  }
};
