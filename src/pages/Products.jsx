
import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Package,
  X,
} from 'lucide-react';

import {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct,
} from '../services/productService';

import './Products.css';

const initialForm = {
  name: '',
  brand: '',
  category: '',
  description: '',
  price: '',
  wholesalePrice: '',
  stock: '',
  imageUrl: '',
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await getAllProducts();
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const text = search.toLowerCase();

    return (
      product.name?.toLowerCase().includes(text) ||
      product.brand?.toLowerCase().includes(text) ||
      product.category?.toLowerCase().includes(text)
    );
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || '',
      brand: product.brand || '',
      category: product.category || '',
      description: product.description || '',
      price: product.price ?? '',
      wholesalePrice: product.wholesalePrice ?? '',
      stock: product.stock ?? '',
      imageUrl: product.imageUrl || '',
    });

    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.brand.trim() ||
      !form.category.trim() ||
      !form.description.trim() ||
      !form.imageUrl.trim()
    ) {
      setError('Please fill in all product details.');
      return;
    }

    if (
      form.price === '' ||
      form.wholesalePrice === '' ||
      form.stock === ''
    ) {
      setError('Please enter price, wholesale price and stock.');
      return;
    }

    const price = Number(form.price);
    const wholesalePrice = Number(form.wholesalePrice);
    const stock = Number(form.stock);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(wholesalePrice) ||
      !Number.isInteger(stock) ||
      price <= 0 ||
      wholesalePrice <= 0 ||
      stock < 0 ||
      wholesalePrice > price
    ) {
      setError(
        'Enter valid prices and stock. Wholesale price cannot exceed retail price.'
      );
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      if (editingId) {
        await updateProduct(editingId, form);
        setSuccess('Product updated successfully.');
      } else {
        await addProduct(form);
        setSuccess('Product added successfully.');
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      await loadProducts();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await deleteProduct(product.id);

      setSuccess('Product deleted successfully.');
      await loadProducts();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Unable to delete product.');
    }
  };

  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <h2>Product Management</h2>
          <p>Manage your Pure Water products and inventory.</p>
        </div>

        <button className="add-product-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="products-summary">
        <div className="product-summary-card">
          <Package size={23} />
          <div>
            <h3>{products.length}</h3>
            <p>Total Products</p>
          </div>
        </div>

        <div className="product-summary-card">
          <Package size={23} />
          <div>
            <h3>
              {products.filter((p) => p.isActive !== false).length}
            </h3>
            <p>Active Products</p>
          </div>
        </div>

        <div className="product-summary-card">
          <Package size={23} />
          <div>
            <h3>
              {products.filter((p) => Number(p.stock) <= 10).length}
            </h3>
            <p>Low Stock Items</p>
          </div>
        </div>
      </div>

      {error && <div className="product-message error">{error}</div>}
      {success && <div className="product-message success">{success}</div>}

      <div className="products-container">
        <div className="products-toolbar">
          <h3>All Products</h3>

          <div className="products-toolbar-actions">
            <div className="product-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              className="product-refresh-btn"
              onClick={loadProducts}
              disabled={loading}
              title="Refresh products"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="products-empty">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            No products found. Add your first product.
          </div>
        ) : (
          <div className="products-table-scroll">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Retail Price</th>
                  <th>Wholesale Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-info">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                          />
                        ) : (
                          <div className="product-image-placeholder">
                            <Package size={20} />
                          </div>
                        )}

                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.brand || 'N/A'}</td>
                    <td>{product.category || 'N/A'}</td>
                    <td>₹{Number(product.price || 0).toFixed(2)}</td>
                    <td>
                      ₹{Number(product.wholesalePrice || 0).toFixed(2)}
                    </td>
                    <td>
                      <span
                        className={`product-stock ${
                          Number(product.stock) <= 10 ? 'low' : ''
                        }`}
                      >
                        {product.stock ?? 0}
                      </span>
                    </td>

                    <td>
                      <div className="product-actions">
                        <button
                          className="edit-product-btn"
                          onClick={() => openEditForm(product)}
                          title="Edit product"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="delete-product-btn"
                          onClick={() => handleDelete(product)}
                          title="Delete product"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="product-modal-overlay">
          <div className="product-modal">
            <div className="product-modal-header">
              <div>
                <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>
                <p>Enter the product information below.</p>
              </div>

              <button
                type="button"
                className="close-product-modal"
                onClick={() => {
                  setShowForm(false);
                  setError('');
                }}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="product-form-grid">
                <div className="product-form-group">
                  <label>Product Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="20L Water Can"
                    required
                  />
                </div>

                <div className="product-form-group">
                  <label>Brand *</label>
                  <input
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                    placeholder="Pure Water"
                    required
                  />
                </div>

                <div className="product-form-group">
                  <label>Category *</label>
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="Drinking Water"
                    required
                  />
                </div>

                <div className="product-form-group">
                  <label>Retail Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="product-form-group">
                  <label>Wholesale Price (₹) *</label>
                  <input
                    type="number"
                    name="wholesalePrice"
                    min="0.01"
                    step="0.01"
                    value={form.wholesalePrice}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="product-form-group">
                  <label>Available Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="product-form-group full-width">
                  <label>Product Image URL *</label>
                  <input
                    type="url"
                    name="imageUrl"
                    value={form.imageUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/product.jpg"
                    required
                  />
                </div>

                <div className="product-form-group full-width">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Enter product description..."
                    rows="4"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="product-message error">{error}</div>
              )}

              <div className="product-form-actions">
                <button
                  type="button"
                  className="cancel-product-btn"
                  onClick={() => {
                    setShowForm(false);
                    setError('');
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId
                    ? 'Update Product'
                    : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
