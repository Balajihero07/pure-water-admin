
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, app } from './firebase';

export const loginAdmin = async (email, password) => {
  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim().toLowerCase(),
      password
    );

    const user = credential.user;

    console.log('Logged-in UID:', user.uid);
    console.log('Firebase Project:', app.options.projectId);

    const userRef = doc(db, 'users', user.uid);
    const userSnapshot = await getDoc(userRef);

    console.log('Document exists:', userSnapshot.exists());

    if (!userSnapshot.exists()) {
      await signOut(auth);
      throw new Error('Admin profile not found in Firestore.');
    }

    const profile = userSnapshot.data();
    console.log('Admin profile:', profile);

    if (profile.role !== 'admin') {
      await signOut(auth);
      throw new Error('Access denied. Administrator account required.');
    }

    return { success: true, user, profile };

  } catch (error) {
    console.error('Admin Login Error:', error.code, error.message);
    throw error;
  }
};

export const logoutAdmin = async () => {
  await signOut(auth);
};
