
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  getDoc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from './firebase';

// GET ALL CUSTOMER ORDERS
export const getAllOrders = async () => {
  try {
    if (!auth.currentUser) {
      throw new Error('Administrator login required.');
    }

    const ordersRef = collection(db, 'orders');
    const snapshot = await getDocs(ordersRef);

    const orders = snapshot.docs.map((orderDoc) => ({
      id: orderDoc.id,
      ...orderDoc.data(),
    }));

    // Newest orders first
    orders.sort((a, b) => {
      const dateA = a.createdAt?.toMillis?.() || 0;
      const dateB = b.createdAt?.toMillis?.() || 0;
      return dateB - dateA;
    });

    return orders;
  } catch (error) {
    console.error('Get All Orders Error:', error);
    throw error;
  }
};

// UPDATE ORDER STATUS
export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    if (!auth.currentUser) {
      throw new Error('Administrator login required.');
    }

    const allowedStatuses = [
      'placed',
      'processing',
      'delivered',
      'cancelled',
    ];

    if (!allowedStatuses.includes(newStatus)) {
      throw new Error('Invalid order status.');
    }

    const orderRef = doc(db, 'orders', orderId);

    await updateDoc(orderRef, {
      orderStatus: newStatus,
    });

    return { success: true };
  } catch (error) {
    console.error('Update Order Status Error:', error);
    throw error;
  }
};
// VERIFY CUSTOMER UPI PAYMENT
export const verifyUPIPayment = async (orderId) => {
  try {
    const admin = auth.currentUser;

    if (!admin) {
      throw new Error('Administrator login required.');
    }

    if (!orderId) {
      throw new Error('Invalid order ID.');
    }

    const orderRef = doc(db, 'orders', orderId);

    await runTransaction(db, async (transaction) => {
      const orderSnapshot = await transaction.get(orderRef);

      if (!orderSnapshot.exists()) {
        throw new Error('Order not found.');
      }

      const order = orderSnapshot.data();

      if (order.paymentMethod !== 'UPI_QR') {
        throw new Error('This order does not use UPI QR payment.');
      }

      if (order.paymentVerified === true) {
        throw new Error('This payment has already been verified.');
      }

      if (order.paymentStatus === 'paid') {
        throw new Error('This payment is already marked as paid.');
      }

      transaction.update(orderRef, {
        paymentStatus: 'paid',
        paymentVerified: true,
        paymentVerifiedAt: serverTimestamp(),
        paymentVerifiedBy: admin.uid,
        paymentNote: 'Payment manually marked as verified by administrator.',
      });
    });

    return { success: true };

  } catch (error) {
    console.error('UPI Payment Verification Error:', error);
    throw error;
  }
};