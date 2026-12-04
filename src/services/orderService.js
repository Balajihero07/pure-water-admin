
import {
  collection,
  getDocs,
  doc,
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

// UPDATE ORDER STATUS + CREATE CUSTOMER NOTIFICATION
export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const admin = auth.currentUser;

    if (!admin) {
      throw new Error('Administrator login required.');
    }

    const statusMessages = {
      placed: {
        title: 'Order Placed',
        message: 'Your order has been placed successfully.',
      },
      confirmed: {
        title: 'Order Confirmed!',
        message: 'Your order has been confirmed by PURE WATER.',
      },
      processing: {
        title: 'Order Processing',
        message: 'Your order is now being processed.',
      },
      shipped: {
        title: 'Order Shipped!',
        message: 'Your order has been shipped.',
      },
      out_for_delivery: {
        title: 'Out for Delivery!',
        message: 'Your order is out for delivery. Please be available to receive it.',
      },
      delivered: {
        title: 'Order Delivered!',
        message: 'Your order has been delivered successfully. Thank you for choosing PURE WATER!',
      },
      cancelled: {
        title: 'Order Cancelled',
        message: 'Your order has been cancelled.',
      },
    };

    if (!statusMessages[newStatus]) {
      throw new Error('Invalid order status.');
    }

    const orderRef = doc(db, 'orders', orderId);

    const notificationRef = doc(
      db,
      'notifications',
      `${orderId}_${newStatus}`
    );

    await runTransaction(db, async (transaction) => {
      const orderSnapshot = await transaction.get(orderRef);

      if (!orderSnapshot.exists()) {
        throw new Error('Order not found.');
      }

      const order = orderSnapshot.data();

      if (!order.customerId) {
        throw new Error('Customer information not found for this order.');
      }

      // Avoid duplicate notification when status has not changed.
      if (order.orderStatus === newStatus) {
        return;
      }

      const notification = statusMessages[newStatus];

      // Update order status.
      transaction.update(orderRef, {
        orderStatus: newStatus,
      });

      // Create customer notification in the same transaction.
      transaction.set(notificationRef, {
        userId: order.customerId,
        orderId,
        title: notification.title,
        message: notification.message,
        type: newStatus,
        isRead: false,
        createdAt: serverTimestamp(),
      });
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

      if (order.paymentVerified === true || order.paymentStatus === 'paid') {
        throw new Error('This payment has already been verified.');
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
