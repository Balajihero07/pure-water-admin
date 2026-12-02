
import React, { useCallback, useEffect, useState } from 'react';

import {
  Search,
  RefreshCw,
  Package,
  Eye,
  X,
  MapPin,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  CheckCircle,
  ShieldCheck,
  UserRound,
  Truck,
} from 'lucide-react';

import {
  getAllOrders,
  updateOrderStatus,
  verifyUPIPayment,
} from '../services/orderService';

import './Orders.css';

// CUSTOMER TRACKING STATUSES
const statusOptions = [
  'placed',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const statusLabels = {
  placed: 'Order Placed',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const formatStatus = (status) =>
  statusLabels[status] || status || 'Order Placed';

const formatDate = (timestamp) => {
  if (!timestamp?.toDate) return 'Date unavailable';

  return timestamp.toDate().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatAmount = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const getPaymentMethod = (method) => {
  switch (method) {
    case 'COD':
      return 'Cash on Delivery';
    case 'UPI_QR':
      return 'UPI QR Payment';
    case 'DEMO':
      return 'Demo Online Payment';
    default:
      return method || 'Not specified';
  }
};

const isPaymentVerified = (order) =>
  order.paymentVerified === true || order.paymentStatus === 'paid';

const trackingSteps = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    try {
      setError('');

      const data = await getAllOrders();
      setOrders(data || []);
    } catch (err) {
      console.error(err);

      setError(
        err.code === 'permission-denied'
          ? 'Access denied. Check your Firestore admin security rules.'
          : err.message || 'Unable to load orders.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // UPDATE ORDER STATUS
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);

      await updateOrderStatus(orderId, newStatus);

      setOrders((previous) =>
        previous.map((order) =>
          order.id === orderId
            ? { ...order, orderStatus: newStatus }
            : order
        )
      );

      setSelectedOrder((previous) =>
        previous?.id === orderId
          ? { ...previous, orderStatus: newStatus }
          : previous
      );

      alert(`Order status updated to ${formatStatus(newStatus)}.`);
    } catch (err) {
      console.error('Status update failed:', err);

      alert(
        err.code === 'permission-denied'
          ? 'Permission denied. Check Firestore security rules.'
          : err.message || 'Unable to update order status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // VERIFY CUSTOMER UPI PAYMENT
  const handleVerifyPayment = async (order) => {
    if (
      order.paymentMethod !== 'UPI_QR' ||
      isPaymentVerified(order)
    ) {
      return;
    }

    const confirmed = window.confirm(
      'Have you checked the actual payment in your merchant UPI/bank records?\n\nOnly continue if the payment has genuinely been received.'
    );

    if (!confirmed) return;

    try {
      setVerifyingId(order.id);

      await verifyUPIPayment(order.id);

      const updatedOrders = await getAllOrders();
      setOrders(updatedOrders);

      const updatedOrder = updatedOrders.find(
        (item) => item.id === order.id
      );

      if (updatedOrder) {
        setSelectedOrder((previous) =>
          previous?.id === order.id ? updatedOrder : previous
        );
      }

      alert('Payment marked as verified successfully.');
    } catch (err) {
      console.error('Payment verification failed:', err);

      alert(
        err.code === 'permission-denied'
          ? 'Permission denied. Check Firestore security rules.'
          : err.message || 'Unable to verify payment.'
      );
    } finally {
      setVerifyingId(null);
    }
  };

  // SEARCH AND FILTER
  const filteredOrders = orders.filter((order) => {
    const term = search.toLowerCase().trim();

    const matchesSearch =
      !term ||
      order.id?.toLowerCase().includes(term) ||
      order.customerName?.toLowerCase().includes(term) ||
      order.customerEmail?.toLowerCase().includes(term) ||
      order.customerPhone?.toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === 'all' ||
      order.orderStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // ORDER COUNTS
  const statusCounts = {
    all: orders.length,
    placed: orders.filter((o) => o.orderStatus === 'placed').length,
    confirmed: orders.filter((o) => o.orderStatus === 'confirmed').length,
    processing: orders.filter((o) => o.orderStatus === 'processing').length,
    shipped: orders.filter((o) => o.orderStatus === 'shipped').length,
    out_for_delivery: orders.filter(
      (o) => o.orderStatus === 'out_for_delivery'
    ).length,
    delivered: orders.filter((o) => o.orderStatus === 'delivered').length,
    cancelled: orders.filter((o) => o.orderStatus === 'cancelled').length,
  };

  // STATUS TIMELINE IN ADMIN MODAL
  const renderTrackingTimeline = (status) => {
    if (status === 'cancelled') {
      return (
        <div className="admin-cancelled-notice">
          This order has been cancelled.
        </div>
      );
    }

    const currentIndex = trackingSteps.findIndex(
      (step) => step.key === status
    );

    return (
      <div className="admin-order-tracking">
        {trackingSteps.map((step, index) => {
          const completed = currentIndex >= index;
          const current = currentIndex === index;

          return (
            <div className="admin-tracking-step" key={step.key}>
              <div
                className={`admin-tracking-circle ${
                  completed ? 'completed' : ''
                } ${current ? 'current' : ''}`}
              >
                {completed ? '✓' : index + 1}
              </div>

              <div className="admin-tracking-label">
                <span>{step.label}</span>
                {current && <small>Current status</small>}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return <div className="orders-loading">Loading orders...</div>;
  }

  return (
    <div className="orders-page">

      {/* PAGE HEADER */}
      <div className="orders-page-heading">
        <div>
          <h2>Order Management</h2>
          <p>Manage customer orders and delivery tracking.</p>
        </div>

        <button
          className="refresh-orders-btn"
          onClick={() => {
            setRefreshing(true);
            loadOrders();
          }}
          disabled={refreshing}
        >
          <RefreshCw size={17} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && <div className="orders-error">{error}</div>}

      {/* ORDER SUMMARY */}
      <div className="order-summary-grid">
        <div className="order-summary-card">
          <span>Total Orders</span>
          <strong>{statusCounts.all}</strong>
        </div>

        <div className="order-summary-card">
          <span>Placed</span>
          <strong>{statusCounts.placed}</strong>
        </div>

        <div className="order-summary-card">
          <span>Confirmed</span>
          <strong>{statusCounts.confirmed}</strong>
        </div>

        <div className="order-summary-card">
          <span>Processing</span>
          <strong>{statusCounts.processing}</strong>
        </div>

        <div className="order-summary-card">
          <span>Shipped</span>
          <strong>{statusCounts.shipped}</strong>
        </div>

        <div className="order-summary-card">
          <span>Out for Delivery</span>
          <strong>{statusCounts.out_for_delivery}</strong>
        </div>

        <div className="order-summary-card">
          <span>Delivered</span>
          <strong>{statusCounts.delivered}</strong>
        </div>

        <div className="order-summary-card">
          <span>Cancelled</span>
          <strong>{statusCounts.cancelled}</strong>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="orders-toolbar">
        <div className="orders-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search order ID, customer or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Orders</option>

          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {formatStatus(status)}
            </option>
          ))}
        </select>
      </div>

      {/* ORDERS TABLE */}
      <div className="orders-table-container">
        <table className="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Payment</th>
              <th>Order Status</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td className="order-id-cell">
                  #{order.id.slice(0, 8).toUpperCase()}
                </td>

                <td>
                  <strong>{order.customerName || 'Customer'}</strong>
                  <small>{order.customerEmail || 'No email'}</small>
                </td>

                <td>{formatDate(order.createdAt)}</td>

                <td className="amount-cell">
                  {formatAmount(order.totalAmount)}
                </td>

                <td>
                  <span className="payment-method">
                    {getPaymentMethod(order.paymentMethod)}
                  </span>

                  <small>
                    {order.isDemoPayment
                      ? 'Demo transaction'
                      : isPaymentVerified(order)
                        ? 'Verified / Paid'
                        : order.paymentMethod === 'UPI_QR'
                          ? 'Pending verification'
                          : order.paymentStatus || 'pending'}
                  </small>

                  {order.paymentMethod === 'UPI_QR' &&
                    !isPaymentVerified(order) && (
                      <button
                        className="verify-payment-btn"
                        onClick={() => handleVerifyPayment(order)}
                        disabled={verifyingId === order.id}
                      >
                        <ShieldCheck size={15} />

                        {verifyingId === order.id
                          ? 'Verifying...'
                          : 'Verify Payment'}
                      </button>
                    )}
                </td>

                <td>
                  <select
                    className={`order-status-select status-${order.orderStatus}`}
                    value={order.orderStatus || 'placed'}
                    disabled={updatingId === order.id}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value)
                    }
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>

                  {updatingId === order.id && (
                    <small>Updating...</small>
                  )}
                </td>

                <td>
                  <button
                    className="view-order-btn"
                    onClick={() => setSelectedOrder(order)}
                    title="View order details"
                  >
                    <Eye size={17} />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredOrders.length === 0 && (
          <div className="orders-empty">
            <Package size={42} />
            <h3>No orders found</h3>

            <p>
              {orders.length === 0
                ? 'Customer orders will appear here when placed.'
                : 'Try changing your search or status filter.'}
            </p>
          </div>
        )}
      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="order-modal-header">
              <div>
                <h2>Order Details</h2>
                <p>#{selectedOrder.id}</p>
              </div>

              <button
                className="close-order-modal"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="order-modal-body">

              {/* CUSTOMER INFORMATION */}
              <h3>Customer Information</h3>

              <p>
                <UserRound size={17} />
                {selectedOrder.customerName || 'Customer'}
              </p>

              <p>
                <Mail size={17} />
                {selectedOrder.customerEmail || 'No email'}
              </p>

              <p>
                <Phone size={17} />
                {selectedOrder.customerPhone || 'No phone'}
              </p>

              <p>
                <MapPin size={17} />
                {selectedOrder.deliveryAddress || 'No address'}
              </p>

              <p>
                <Calendar size={17} />
                {formatDate(selectedOrder.createdAt)}
              </p>

              <div className="order-modal-divider" />

              {/* TRACKING */}
              <h3>
                <Truck size={18} />
                Delivery Tracking
              </h3>

              {renderTrackingTimeline(selectedOrder.orderStatus)}

              <div className="order-modal-divider" />

              {/* PRODUCTS */}
              <h3>Ordered Products</h3>

              {(selectedOrder.items || []).map((item, index) => (
                <div
                  className="modal-product-row"
                  key={`${item.productId}-${index}`}
                >
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.brand || 'Pure Water Product'}</small>
                    <small>Quantity: {item.quantity}</small>
                  </div>

                  <strong>{formatAmount(item.itemTotal)}</strong>
                </div>
              ))}

              <div className="order-modal-divider" />

              {/* PAYMENT */}
              <h3>Payment Information</h3>

              <p>
                <CreditCard size={17} />
                {getPaymentMethod(selectedOrder.paymentMethod)}
              </p>

              <p>
                Payment Status:{' '}
                {selectedOrder.isDemoPayment
                  ? 'Demo transaction (no real money transferred)'
                  : isPaymentVerified(selectedOrder)
                    ? 'Verified / Paid'
                    : selectedOrder.paymentStatus || 'pending'}
              </p>

              <p>{selectedOrder.paymentNote || ''}</p>

              {selectedOrder.paymentVerifiedAt && (
                <p>
                  <CheckCircle size={17} />
                  Verified on: {formatDate(selectedOrder.paymentVerifiedAt)}
                </p>
              )}

              {selectedOrder.paymentMethod === 'UPI_QR' &&
                !isPaymentVerified(selectedOrder) && (
                  <button
                    className="verify-payment-btn modal-verify-btn"
                    onClick={() => handleVerifyPayment(selectedOrder)}
                    disabled={verifyingId === selectedOrder.id}
                  >
                    <ShieldCheck size={17} />

                    {verifyingId === selectedOrder.id
                      ? 'Verifying Payment...'
                      : 'Verify UPI Payment'}
                  </button>
                )}

              <div className="order-modal-divider" />

              {/* TOTAL */}
              <div className="modal-total">
                <span>Total Amount</span>
                <strong>
                  {formatAmount(selectedOrder.totalAmount)}
                </strong>
              </div>

              {/* ADMIN STATUS CONTROL */}
              <label className="modal-status-label">
                Update Delivery Status
              </label>

              <select
                className="modal-status-select"
                value={selectedOrder.orderStatus || 'placed'}
                disabled={updatingId === selectedOrder.id}
                onChange={(e) =>
                  handleStatusChange(selectedOrder.id, e.target.value)
                }
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>

              {updatingId === selectedOrder.id && (
                <small>Saving order status...</small>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
