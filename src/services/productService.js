
import {
  collection,
  getDocs,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from './firebase';

const productsRef = collection(db, 'products');

// Get all products
export const getAllProducts = async () => {
  try {
    const snapshot = await getDocs(productsRef);

    return snapshot.docs.map((item) => ({
      id: item.id,
      ...item.data(),
    }));
  } catch (error) {
    console.error('Get Products Error:', error);
    throw error;
  }
};

// Add a new product
export const addProduct = async (productData) => {
  try {
    const docRef = await addDoc(productsRef, {
      ...productData,
      price: Number(productData.price),
      wholesalePrice: Number(productData.wholesalePrice),
      stock: Number(productData.stock),
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    console.error('Add Product Error:', error);
    throw error;
  }
};

// Update an existing product
export const updateProduct = async (productId, productData) => {
  try {
    const productRef = doc(db, 'products', productId);

    await updateDoc(productRef, {
      ...productData,
      price: Number(productData.price),
      wholesalePrice: Number(productData.wholesalePrice),
      stock: Number(productData.stock),
      updatedAt: serverTimestamp(),
    });

    return true;
  } catch (error) {
    console.error('Update Product Error:', error);
    throw error;
  }
};

// Delete a product
export const deleteProduct = async (productId) => {
  try {
    const productRef = doc(db, 'products', productId);

    await deleteDoc(productRef);

    return true;
  } catch (error) {
    console.error('Delete Product Error:', error);
    throw error;
  }
};
