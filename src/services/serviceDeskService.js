
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from './firebase';

// GET ALL CUSTOMER SUPPORT TICKETS
export const getAllSupportTickets = async () => {
  try {
    if (!auth.currentUser) {
      throw new Error('Administrator login required.');
    }

    const ticketsRef = collection(db, 'supportTickets');
    const snapshot = await getDocs(ticketsRef);

    const tickets = snapshot.docs.map((ticketDoc) => ({
      id: ticketDoc.id,
      ...ticketDoc.data(),
    }));

    tickets.sort((a, b) => {
      const dateA = a.createdAt?.toMillis?.() || 0;
      const dateB = b.createdAt?.toMillis?.() || 0;
      return dateB - dateA;
    });

    return tickets;
  } catch (error) {
    console.error('Get Support Tickets Error:', error);
    throw error;
  }
};

// UPDATE TICKET STATUS
export const updateTicketStatus = async (ticketId, status) => {
  try {
    if (!auth.currentUser) {
      throw new Error('Administrator login required.');
    }

    const allowedStatuses = [
      'Open',
      'In Progress',
      'Resolved',
      'Closed',
    ];

    if (!allowedStatuses.includes(status)) {
      throw new Error('Invalid ticket status.');
    }

    await updateDoc(doc(db, 'supportTickets', ticketId), {
      status,
      updatedAt: serverTimestamp(),
    });

    return { success: true };
  } catch (error) {
    console.error('Update Ticket Status Error:', error);
    throw error;
  }
};

// UPDATE TICKET PRIORITY
export const updateTicketPriority = async (ticketId, priority) => {
  try {
    if (!auth.currentUser) {
      throw new Error('Administrator login required.');
    }

    const allowedPriorities = [
      'Low',
      'Medium',
      'High',
      'Critical',
    ];

    if (!allowedPriorities.includes(priority)) {
      throw new Error('Invalid ticket priority.');
    }

    await updateDoc(doc(db, 'supportTickets', ticketId), {
      priority,
      updatedAt: serverTimestamp(),
    });

    return { success: true };
  } catch (error) {
    console.error('Update Ticket Priority Error:', error);
    throw error;
  }
};
