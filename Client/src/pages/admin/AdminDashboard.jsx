import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart3, UtensilsCrossed, Receipt, ShieldCheck, Coffee, LogOut } from 'lucide-react';
import './adminDashboard.css';
import AnalyticsTab from './tabs/AnalyticsTab';
import StockMenuTab from './tabs/StockMenuTab';
import OrdersTab from './tabs/OrdersTab';
import AccessRequestsTab from './tabs/AccessRequestsTab';

const tabs = [
  { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
  { id: 'stock',     label: 'Stock & menu', Icon: UtensilsCrossed },
  { id: 'orders',    label: 'Orders', Icon: Receipt },
  { id: 'access',    label: 'Access requests', Icon: ShieldCheck },
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('analytics');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'analytics': return <AnalyticsTab />;
      case 'stock':     return <StockMenuTab />;
      case 'orders':    return <OrdersTab />;
      case 'access':    return <AccessRequestsTab />;
      default:          return null;
    }
  };

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="brand">
          <div className="brand-logo">
            <Coffee className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <div className="brand-name">Mellow Café</div>
            <div className="brand-sub">Staff portal</div>
          </div>
        </div>

        <div className="admin-header-actions">
          {user && (
            <span className="admin-user-meta">
              <span>
                Signed in as <strong>{user.name || user.email}</strong>
              </span>
              <span className="admin-role-pill">{user.role}</span>
            </span>
          )}
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="tab-bar" aria-label="Admin sections">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={activeTab === id ? 'active' : ''}
            onClick={() => setActiveTab(id)}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="tab-content">{renderTab()}</main>
    </div>
  );
};

export default AdminDashboard;
