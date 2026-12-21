import React, { useEffect, useState } from 'react';
import { Receipt, AlertTriangle } from 'lucide-react';
import API_BASE_URL, { authFetch } from '@/config/api';

const OrdersTab = () => {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = (p = 1) => {
    setLoading(true);
    authFetch(`${API_BASE_URL}/api/admin/orders?page=${p}&limit=15`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setOrders(data.orders || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Orders fetch error:', err);
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders(page);
  }, [page]);

  const fmt = (ts) => {
    if (!ts) return '—';
    return new Date(ts).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  if (loading) return <div className="admin-loading">Loading orders…</div>;
  if (error) {
    return (
      <div className="admin-empty">
        <AlertTriangle className="h-6 w-6 text-status-danger" />
        <span>Could not load orders: {error}</span>
      </div>
    );
  }

  return (
    <div>
      <div className="admin-toolbar">
        <h1 className="admin-page-title">
          Orders
          <span className="admin-count-note">({total} total)</span>
        </h1>
      </div>

      {orders.length === 0 ? (
        <div className="section-card">
          <div className="admin-empty">
            <Receipt className="h-7 w-7 text-rule-strong" strokeWidth={1.5} />
            <p>No orders yet.</p>
            <p className="admin-cell-muted">Orders placed by customers will appear here.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="section-card section-card--flush">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td className="admin-cell-mono">
                      #{order._id?.slice(-8)?.toUpperCase()}
                    </td>
                    <td>{order.userEmail || '—'}</td>
                    <td className="admin-cell-muted">
                      {fmt(order.timestamp || order.createdAt)}
                    </td>
                    <td>
                      {(order.items || []).slice(0, 2).map((item, i) => (
                        <div key={i} className="text-xs text-ink">
                          {item.name} × {item.quantity || 1}
                        </div>
                      ))}
                      {order.items?.length > 2 && (
                        <div className="admin-cell-muted">
                          +{order.items.length - 2} more
                        </div>
                      )}
                    </td>
                    <td className="admin-cell-num">
                      ₹{(order.total || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          order.paymentStatus === 'paid' ? 'badge-paid' : 'badge-pending'
                        }`}
                      >
                        {order.paymentStatus || 'pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default OrdersTab;
