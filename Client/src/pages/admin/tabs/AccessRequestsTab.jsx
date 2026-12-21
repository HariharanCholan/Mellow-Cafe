import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle2, ShieldCheck, AlertTriangle } from 'lucide-react';
import API_BASE_URL, { authFetch } from '@/config/api';

const VALID_ROLES = ['worker', 'staff', 'admin', 'super_admin'];

const AccessRequestsTab = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [roleMap, setRoleMap] = useState({});
  const [historyRoleMap, setHistoryRoleMap] = useState({});
  const [working, setWorking] = useState({});
  const [actionMsg, setActionMsg] = useState({});

  const fetchRequests = () => {
    setLoading(true);
    authFetch(`${API_BASE_URL}/api/admin/requests`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} – you may not have super_admin access`);
        return r.json();
      })
      .then((data) => {
        const reqs = data.requests || [];
        setRequests(reqs);
        const hMap = {};
        reqs.forEach((r) => {
          if (r.assignedRole) hMap[r._id] = r.assignedRole;
        });
        setHistoryRoleMap(hMap);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Requests fetch error:', err);
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id, action, customBody = null) => {
    setWorking((prev) => ({ ...prev, [id]: true }));
    try {
      let body = customBody;
      if (!body) {
        if (action === 'approve') body = { role: roleMap[id] || 'staff' };
        else body = {};
      }

      const res = await authFetch(`${API_BASE_URL}/api/admin/requests/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        setActionMsg((prev) => ({ ...prev, [id]: { ok: true, text: data.message } }));
        fetchRequests();
      } else {
        setActionMsg((prev) => ({ ...prev, [id]: { ok: false, text: data.message } }));
      }
    } catch (err) {
      setActionMsg((prev) => ({ ...prev, [id]: { ok: false, text: 'Network error' } }));
    } finally {
      setWorking((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleChangeRole = (id) => {
    const newRole = historyRoleMap[id];
    if (!newRole) return;
    handleAction(id, 'change-role', { role: newRole });
  };

  const handleRevoke = (id, email) => {
    if (window.confirm(`Are you sure you want to revoke access and remove ${email} from the database?`)) {
      handleAction(id, 'revoke');
    }
  };

  const fmt = (ts) => {
    if (!ts) return '—';
    return new Date(ts).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  };

  if (loading) return <div className="admin-loading">Loading requests…</div>;
  if (error) {
    return (
      <div className="admin-empty">
        <AlertTriangle className="h-6 w-6 text-status-danger" />
        <span>{error}</span>
      </div>
    );
  }

  const pending = requests.filter((r) => r.status === 'pending');
  const others = requests.filter((r) => r.status !== 'pending');

  return (
    <div>
      <div className="admin-toolbar">
        <h1 className="admin-page-title">
          Access requests &amp; roles
          {pending.length > 0 && (
            <span className="admin-role-pill">{pending.length} pending</span>
          )}
        </h1>
      </div>

      {/* Pending requests */}
      {pending.length === 0 ? (
        <div className="section-card">
          <div className="admin-empty">
            <CheckCircle2 className="h-6 w-6 text-status-success" strokeWidth={1.75} />
            <p>No pending access requests.</p>
          </div>
        </div>
      ) : (
        <section className="section-card">
          <h2>
            <Clock className="h-4 w-4" strokeWidth={1.75} />
            Pending requests
          </h2>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Reason</th>
                  <th>Requested</th>
                  <th>Assign role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((req) => (
                  <tr key={req._id}>
                    <td><strong>{req.name}</strong></td>
                    <td className="admin-cell-muted">{req.email}</td>
                    <td className="admin-cell-muted">{req.reason || '—'}</td>
                    <td className="admin-cell-muted">{fmt(req.createdAt)}</td>
                    <td>
                      <select
                        aria-label={`Assign role for ${req.name}`}
                        value={roleMap[req._id] || 'staff'}
                        onChange={(e) =>
                          setRoleMap((prev) => ({ ...prev, [req._id]: e.target.value }))
                        }
                        className="admin-select"
                      >
                        {VALID_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="admin-actions-row">
                        <button
                          type="button"
                          className="btn-primary"
                          disabled={working[req._id]}
                          onClick={() => handleAction(req._id, 'approve')}
                        >
                          {working[req._id] ? '…' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          className="btn-danger"
                          disabled={working[req._id]}
                          onClick={() => handleAction(req._id, 'reject')}
                        >
                          Reject
                        </button>
                        {actionMsg[req._id] && (
                          <span
                            className={
                              actionMsg[req._id].ok ? 'status-msg-ok' : 'status-msg-err'
                            }
                          >
                            {actionMsg[req._id].text}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* History & Active Admins/Staff */}
      <section className="section-card">
        <h2>
          <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
          Staff access control &amp; history
        </h2>
        {others.length === 0 ? (
          <div className="admin-empty">No past requests or active staff records.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Current role</th>
                  <th>Setup status</th>
                  <th>Manage</th>
                </tr>
              </thead>
              <tbody>
                {others.map((req) => {
                  const isApproved = req.status === 'approved';
                  return (
                    <tr key={req._id}>
                      <td><strong>{req.name}</strong></td>
                      <td className="admin-cell-muted">{req.email}</td>
                      <td>
                        <span className={`badge badge-${req.status}`}>{req.status}</span>
                      </td>
                      <td>
                        {isApproved ? (
                          <select
                            aria-label={`Role for ${req.name}`}
                            value={historyRoleMap[req._id] || req.assignedRole || 'staff'}
                            onChange={(e) =>
                              setHistoryRoleMap((prev) => ({
                                ...prev,
                                [req._id]: e.target.value,
                              }))
                            }
                            className="admin-select"
                          >
                            {VALID_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="admin-cell-muted">
                            {req.assignedRole || '—'}
                          </span>
                        )}
                      </td>
                      <td>
                        {isApproved ? (
                          req.isPasswordSet ? (
                            <span className="status-msg-ok">Active (password set)</span>
                          ) : (
                            <span className="badge badge-pending">Invite sent</span>
                          )
                        ) : (
                          <span className="admin-cell-muted">—</span>
                        )}
                      </td>
                      <td>
                        {isApproved ? (
                          <div className="admin-actions-row">
                            <button
                              type="button"
                              className="btn-primary"
                              disabled={
                                working[req._id] ||
                                historyRoleMap[req._id] === req.assignedRole
                              }
                              onClick={() => handleChangeRole(req._id)}
                            >
                              Update role
                            </button>
                            <button
                              type="button"
                              className="btn-danger"
                              disabled={working[req._id]}
                              onClick={() => handleRevoke(req._id, req.email)}
                            >
                              Revoke
                            </button>
                            {actionMsg[req._id] && (
                              <span
                                className={
                                  actionMsg[req._id].ok ? 'status-msg-ok' : 'status-msg-err'
                                }
                              >
                                {actionMsg[req._id].text}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="admin-cell-muted">
                            {fmt(req.updatedAt || req.createdAt)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AccessRequestsTab;
