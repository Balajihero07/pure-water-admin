
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  Headset,
  LogOut,
  Menu,
  Droplets,
  Package,
  IndianRupee,
  TrendingUp,
  Clock,
  RefreshCw,
  AlertTriangle,
  ArrowRight,
  Truck,
  CheckCircle,
  XCircle,
} from 'lucide-react';

import { logoutAdmin } from '../services/adminAuthService';
import { getAllOrders } from '../services/orderService';
import { getAllProducts } from '../services/productService';
import { getDealerRequests } from '../services/dealerService';

import Orders from './Orders';
import DealerRequests from './DealerRequests';
import Products from './Products';
import ServiceDesk from './ServiceDesk';

import './Dashboard.css';

const formatAmount = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const formatDate = (timestamp) => {
  if (!timestamp?.toDate) return 'Date unavailable';

  return timestamp.toDate().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const statusLabels = {
  placed: 'Placed',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function Dashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState('Dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [dealerRequests, setDealerRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Orders', icon: ShoppingBag },
    { name: 'Dealer Requests', icon: Users },
    { name: 'Products', icon: Package },
    { name: 'Service Desk', icon: Headset },
  ];

  // LOAD DASHBOARD DATA
  const loadDashboardData = useCallback(async () => {
    try {
      setDashboardError('');

      const [ordersData, productsData, dealerData] =
        await Promise.all([
          getAllOrders(),
          getAllProducts(),
          getDealerRequests(),
        ]);

      setOrders(ordersData || []);
      setProducts(productsData || []);
      setDealerRequests(dealerData || []);
    } catch (error) {
      console.error('Dashboard Data Error:', error);
      setDashboardError(
        error.message || 'Unable to load dashboard information.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // LOGOUT
  const handleLogout = async () => {
    try {
      await logoutAdmin();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      alert(error.message || 'Unable to logout.');
    }
  };

  // NAVIGATION
  const openSection = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  // DASHBOARD STATISTICS
  const pendingDealerCount = dealerRequests.filter(
    (request) => request.status === 'pending'
  ).length;

  const activeProducts = products.filter(
    (product) => product.isActive !== false
  );

  const lowStockProducts = products.filter(
    (product) =>
      product.isActive !== false &&
      Number(product.stock || 0) <= 10
  );

  const outOfStockCount = products.filter(
    (product) =>
      product.isActive !== false &&
      Number(product.stock || 0) <= 0
  ).length;

  const paidOrders = orders.filter(
    (order) =>
      !order.isDemoPayment &&
      order.paymentMethod !== 'DEMO' &&
      (order.paymentVerified === true ||
        order.paymentStatus === 'paid')
  );

  const totalRevenue = paidOrders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  const placedOrders = orders.filter(
    (order) => order.orderStatus === 'placed'
  ).length;

  const processingOrders = orders.filter(
    (order) =>
      ['confirmed', 'processing', 'shipped', 'out_for_delivery'].includes(
        order.orderStatus
      )
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === 'delivered'
  ).length;

  const recentOrders = [...orders]
    .sort((a, b) => {
      const dateA = a.createdAt?.toMillis?.() || 0;
      const dateB = b.createdAt?.toMillis?.() || 0;
      return dateB - dateA;
    })
    .slice(0, 5);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <Droplets size={28} />

          <div>
            <h2>Pure Water</h2>
            <span>ADMIN PORTAL</span>
          </div>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`sidebar-link ${
                  activeSection === item.name ? 'active' : ''
                }`}
                onClick={() => openSection(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <header className="admin-header">
          <button
            className="mobile-menu-button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle menu"
          >
            <Menu size={23} />
          </button>

          <div>
            <h1>{activeSection}</h1>
            <p>Welcome to Pure Water Administration</p>
          </div>

          <div className="admin-profile">
            <div className="profile-avatar">A</div>

            <div>
              <strong>Administrator</strong>
              <span>Admin</span>
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          {activeSection === 'Dashboard' ? (
            <div className="dashboard-overview">

              {/* WELCOME SECTION */}
              <div className="welcome-card">
                <div>
                  <h2>Welcome to Pure Water Admin</h2>
                  <p>
                    Manage your orders, products, dealer registrations
                    and daily business activities from one place.
                  </p>
                </div>

                <Droplets size={55} />
              </div>

              {/* REFRESH AND ERROR */}
              <div className="dashboard-toolbar">
                <div>
                  <h2>Business Overview</h2>
                  <p>Live information from your store.</p>
                </div>

                <button
                  className="dashboard-refresh-btn"
                  onClick={handleRefresh}
                  disabled={refreshing}
                >
                  <RefreshCw
                    size={16}
                    className={refreshing ? 'refresh-spinning' : ''}
                  />
                  {refreshing ? 'Refreshing...' : 'Refresh Data'}
                </button>
              </div>

              {dashboardError && (
                <div className="dashboard-error">
                  {dashboardError}
                  <button onClick={handleRefresh}>Try again</button>
                </div>
              )}

              {/* STATISTICS */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon blue">
                      <ShoppingBag size={22} />
                    </div>
                    <span className="stat-tag">Orders</span>
                  </div>

                  <p>Total Orders</p>
                  <h3>{loading ? '...' : orders.length}</h3>
                  <span>All customer orders</span>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon green">
                      <Package size={22} />
                    </div>
                    <span className="stat-tag">Inventory</span>
                  </div>

                  <p>Active Products</p>
                  <h3>{loading ? '...' : activeProducts.length}</h3>
                  <span>Products available in store</span>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon orange">
                      <Users size={22} />
                    </div>
                    <span className="stat-tag">Approvals</span>
                  </div>

                  <p>Pending Dealer Requests</p>
                  <h3>{loading ? '...' : pendingDealerCount}</h3>
                  <span>Waiting for admin approval</span>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon purple">
                      <IndianRupee size={22} />
                    </div>
                    <span className="stat-tag">Payments</span>
                  </div>

                  <p>Verified Revenue</p>
                  <h3>{loading ? '...' : formatAmount(totalRevenue)}</h3>
                  <span>Paid orders excluding demo payments</span>
                </div>
              </div>

              {/* ORDER OVERVIEW */}
              <h2 className="section-heading">Order Overview</h2>

              <div className="order-overview-grid">
                <div className="overview-card">
                  <div className="overview-icon orange">
                    <Clock size={21} />
                  </div>
                  <div>
                    <span>New Orders</span>
                    <strong>{loading ? '...' : placedOrders}</strong>
                  </div>
                </div>

                <div className="overview-card">
                  <div className="overview-icon blue">
                    <Truck size={21} />
                  </div>
                  <div>
                    <span>In Progress</span>
                    <strong>{loading ? '...' : processingOrders}</strong>
                  </div>
                </div>

                <div className="overview-card">
                  <div className="overview-icon green">
                    <CheckCircle size={21} />
                  </div>
                  <div>
                    <span>Delivered</span>
                    <strong>{loading ? '...' : deliveredOrders}</strong>
                  </div>
                </div>

                <div className="overview-card">
                  <div className="overview-icon red">
                    <XCircle size={21} />
                  </div>
                  <div>
                    <span>Out of Stock</span>
                    <strong>{loading ? '...' : outOfStockCount}</strong>
                  </div>
                </div>
              </div>

              {/* RECENT ORDERS */}
              <div className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Recent Orders</h2>
                    <p>Latest customer orders</p>
                  </div>

                  <button
                    className="dashboard-link-btn"
                    onClick={() => openSection('Orders')}
                  >
                    View All <ArrowRight size={16} />
                  </button>
                </div>

                {loading ? (
                  <div className="dashboard-empty">
                    Loading recent orders...
                  </div>
                ) : recentOrders.length === 0 ? (
                  <div className="dashboard-empty">
                    <ShoppingBag size={30} />
                    <p>No customer orders found yet.</p>
                  </div>
                ) : (
                  <div className="dashboard-table-scroll">
                    <table className="dashboard-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Date</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {recentOrders.map((order) => (
                          <tr key={order.id}>
                            <td className="dashboard-order-id">
                              #{order.id.slice(0, 8).toUpperCase()}
                            </td>

                            <td>{order.customerName || 'Customer'}</td>

                            <td>{formatDate(order.createdAt)}</td>

                            <td>
                              {formatAmount(order.totalAmount)}
                            </td>

                            <td>
                              <span
                                className={`dashboard-status status-${order.orderStatus || 'placed'}`}
                              >
                                {statusLabels[order.orderStatus] ||
                                  order.orderStatus ||
                                  'Placed'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* LOW STOCK PRODUCTS */}
              <div className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Low Stock Products</h2>
                    <p>Active products with 10 or fewer units remaining</p>
                  </div>

                  <button
                    className="dashboard-link-btn"
                    onClick={() => openSection('Products')}
                  >
                    Manage Products <ArrowRight size={16} />
                  </button>
                </div>

                {loading ? (
                  <div className="dashboard-empty">
                    Loading inventory...
                  </div>
                ) : lowStockProducts.length === 0 ? (
                  <div className="dashboard-empty stock-good">
                    <CheckCircle size={30} />
                    <p>All active products have sufficient stock.</p>
                  </div>
                ) : (
                  <div className="low-stock-list">
                    {lowStockProducts.slice(0, 6).map((product) => (
                      <div className="low-stock-item" key={product.id}>
                        <div className="low-stock-product-icon">
                          <Package size={20} />
                        </div>

                        <div className="low-stock-product-info">
                          <strong>{product.name || 'Unnamed Product'}</strong>
                          <span>{product.brand || 'Pure Water Product'}</span>
                        </div>

                        <div
                          className={`stock-quantity ${
                            Number(product.stock || 0) <= 0
                              ? 'out'
                              : 'low'
                          }`}
                        >
                          {Number(product.stock || 0) <= 0
                            ? 'Out of stock'
                            : `${product.stock} left`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {lowStockProducts.length > 6 && (
                  <p className="stock-more">
                    +{lowStockProducts.length - 6} more products need attention.
                  </p>
                )}
              </div>

              {/* QUICK ACTIONS */}
              <h2 className="section-heading">Quick Actions</h2>

              <div className="quick-actions-grid">
                <button
                  className="quick-action-card"
                  onClick={() => openSection('Orders')}
                >
                  <ShoppingBag size={22} />
                  <span>
                    <strong>Manage Orders</strong>
                    <small>View and update customer orders</small>
                  </span>
                  <ArrowRight size={18} />
                </button>

                <button
                  className="quick-action-card"
                  onClick={() => openSection('Products')}
                >
                  <Package size={22} />
                  <span>
                    <strong>Manage Products</strong>
                    <small>Add, edit and manage products</small>
                  </span>
                  <ArrowRight size={18} />
                </button>

                <button
                  className="quick-action-card"
                  onClick={() => openSection('Dealer Requests')}
                >
                  <Users size={22} />
                  <span>
                    <strong>Dealer Approvals</strong>
                    <small>Review dealer registrations</small>
                  </span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          ) : activeSection === 'Orders' ? (
            <Orders />
          ) : activeSection === 'Dealer Requests' ? (
            <DealerRequests />
          ) : activeSection === 'Products' ? (
            <Products />
          ) : activeSection === 'Service Desk' ? (
            <ServiceDesk />
          ) : (
            <div className="dashboard-info section-placeholder">
              <h2>{activeSection}</h2>
              <p>
                The {activeSection} module will be implemented in the next
                development step.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
