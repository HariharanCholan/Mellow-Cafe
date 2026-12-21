import React, { useEffect, useState } from 'react';
import API_BASE_URL, { authFetch } from '@/config/api';
import { Plus, Trash2, X, Loader2, UtensilsCrossed, AlertTriangle } from 'lucide-react';

const CATEGORIES = [
  { id: 'hot-cold', name: 'Hot & Cold Beverages' },
  { id: 'starters', name: 'Starters' },
  { id: 'sandwiches', name: 'Sandwiches' },
  { id: 'pizzas', name: 'Pizzas' },
  { id: 'cakes', name: 'Cakes' },
  { id: 'pies', name: 'Pies' },
  { id: 'pastries', name: 'Pastries' },
  { id: 'snacks', name: 'Snacks' },
  { id: 'cakes-brownies', name: 'Cakes & Brownies' },
  { id: 'dry-cakes', name: 'Dry Cakes' },
  { id: 'cookies', name: 'Cookies' },
  { id: 'doughnuts-rolls', name: 'Doughnuts & Rolls' },
  { id: 'breads', name: 'Breads' },
];

const StockMenuTab = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [edits, setEdits] = useState({});
  const [saving, setSaving] = useState({});
  const [search, setSearch] = useState('');
  const [saveMsg, setSaveMsg] = useState({});

  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    categoryId: 'hot-cold',
    price: '',
    stock: 50,
    size: '',
    options: '',
  });
  const [addingItem, setAddingItem] = useState(false);
  const [addError, setAddError] = useState(null);

  const fetchMenu = () => {
    setLoading(true);
    authFetch(`${API_BASE_URL}/api/admin/menu`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setItems(data.items || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Menu fetch error:', err);
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleEdit = (itemId, field, value) => {
    setEdits((prev) => ({ ...prev, [itemId]: { ...prev[itemId], [field]: value } }));
  };

  const handleSave = async (item) => {
    const changes = edits[item.itemId];
    if (!changes) return;
    setSaving((prev) => ({ ...prev, [item.itemId]: true }));
    try {
      const res = await authFetch(`${API_BASE_URL}/api/admin/menu/${item.itemId}`, {
        method: 'PUT',
        body: JSON.stringify(changes),
      });
      if (res.ok) {
        setEdits((prev) => {
          const e = { ...prev };
          delete e[item.itemId];
          return e;
        });
        setSaveMsg((prev) => ({ ...prev, [item.itemId]: 'Saved' }));
        setTimeout(() => {
          setSaveMsg((prev) => {
            const m = { ...prev };
            delete m[item.itemId];
            return m;
          });
        }, 2000);
        fetchMenu();
      } else {
        const err = await res.json();
        setSaveMsg((prev) => ({ ...prev, [item.itemId]: `Error: ${err.message}` }));
      }
    } catch (err) {
      setSaveMsg((prev) => ({ ...prev, [item.itemId]: 'Error' }));
    } finally {
      setSaving((prev) => ({ ...prev, [item.itemId]: false }));
    }
  };

  const handleDeleteItem = async (itemId, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the menu?`)) {
      return;
    }
    try {
      const res = await authFetch(`${API_BASE_URL}/api/admin/menu/${itemId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchMenu();
      } else {
        const err = await res.json();
        alert(`Failed to delete: ${err.message}`);
      }
    } catch (err) {
      alert(`Delete error: ${err.message}`);
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    if (!newItem.name || !newItem.categoryId || !newItem.price) {
      setAddError('Please fill in Name, Category, and Price.');
      return;
    }
    setAddingItem(true);
    setAddError(null);
    try {
      const res = await authFetch(`${API_BASE_URL}/api/admin/menu`, {
        method: 'POST',
        body: JSON.stringify(newItem),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to add item');
      }
      setShowAddModal(false);
      setNewItem({
        name: '',
        categoryId: 'hot-cold',
        price: '',
        stock: 50,
        size: '',
        options: '',
      });
      fetchMenu();
    } catch (err) {
      setAddError(err.message);
    } finally {
      setAddingItem(false);
    }
  };

  const filtered = items.filter(
    (i) =>
      i.name?.toLowerCase().includes(search.toLowerCase()) ||
      i.categoryId?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="admin-loading">Loading menu…</div>;
  if (error) {
    return (
      <div className="admin-empty">
        <AlertTriangle className="h-6 w-6 text-status-danger" />
        <p>Could not load menu items: {error}</p>
        <p className="admin-cell-muted">Make sure the database has been seeded.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Top action bar */}
      <div className="admin-toolbar">
        <h1 className="admin-page-title">
          Stock &amp; menu
          <span className="admin-count-note">({filtered.length} items)</span>
        </h1>

        <div className="admin-toolbar-controls">
          <input
            type="text"
            placeholder="Search items or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-search-input"
          />

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add item
          </button>
        </div>
      </div>

      {/* Add New Item Modal */}
      {showAddModal && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-item-title">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3 id="add-item-title">Add menu item</h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAddModal(false)}
                className="btn-icon-danger"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="admin-modal-body">
              {addError && <div className="admin-error-banner">{addError}</div>}

              <div className="admin-field">
                <label htmlFor="new-item-name">Item name *</label>
                <input
                  id="new-item-name"
                  type="text"
                  required
                  placeholder="e.g. Hazelnut Frappe"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="new-item-category">Category *</label>
                <select
                  id="new-item-category"
                  value={newItem.categoryId}
                  onChange={(e) => setNewItem({ ...newItem, categoryId: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field-grid">
                <div className="admin-field">
                  <label htmlFor="new-item-price">Price (₹) *</label>
                  <input
                    id="new-item-price"
                    type="number"
                    required
                    min={0}
                    step={0.5}
                    placeholder="120"
                    value={newItem.price}
                    onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="new-item-stock">Stock</label>
                  <input
                    id="new-item-stock"
                    type="number"
                    min={0}
                    placeholder="50"
                    value={newItem.stock}
                    onChange={(e) => setNewItem({ ...newItem, stock: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-field-grid">
                <div className="admin-field">
                  <label htmlFor="new-item-size">Size (optional)</label>
                  <input
                    id="new-item-size"
                    type="text"
                    placeholder="e.g. 1/2 Kg, Large"
                    value={newItem.size}
                    onChange={(e) => setNewItem({ ...newItem, size: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="new-item-options">Options / flavours</label>
                  <input
                    id="new-item-options"
                    type="text"
                    placeholder="Comma-separated e.g. Vanilla, Chocolate"
                    value={newItem.options}
                    onChange={(e) => setNewItem({ ...newItem, options: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-ghost"
                >
                  Cancel
                </button>
                <button type="submit" disabled={addingItem} className="btn-primary">
                  {addingItem ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Menu Table */}
      {items.length === 0 ? (
        <div className="section-card">
          <div className="admin-empty">
            <UtensilsCrossed className="h-7 w-7 text-rule-strong" strokeWidth={1.5} />
            <p>No menu items found in the database.</p>
          </div>
        </div>
      ) : (
        <div className="section-card section-card--flush">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Item name</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="admin-empty">
                    No items match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const edit = edits[item.itemId] || {};
                  const isDirty = !!edits[item.itemId];
                  return (
                    <tr key={item.itemId}>
                      <td className="admin-cell-mono">{item.itemId}</td>
                      <td>
                        <strong>{item.name}</strong>
                        {item.size && (
                          <span className="admin-cell-muted"> ({item.size})</span>
                        )}
                      </td>
                      <td>
                        <span className="badge-category">{item.categoryId || '—'}</span>
                      </td>
                      <td>
                        <input
                          type="number"
                          aria-label={`Price for ${item.name}`}
                          value={edit.price !== undefined ? edit.price : item.price}
                          min={0}
                          step={0.5}
                          onChange={(e) => handleEdit(item.itemId, 'price', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          aria-label={`Stock for ${item.name}`}
                          value={edit.stock !== undefined ? edit.stock : item.stock}
                          min={0}
                          onChange={(e) => handleEdit(item.itemId, 'stock', e.target.value)}
                        />
                      </td>
                      <td>
                        <div className="admin-actions-row">
                          <button
                            type="button"
                            className="btn-primary"
                            disabled={!isDirty || saving[item.itemId]}
                            onClick={() => handleSave(item)}
                          >
                            {saving[item.itemId] ? 'Saving…' : 'Save'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.itemId, item.name)}
                            title="Delete item"
                            aria-label={`Delete ${item.name}`}
                            className="btn-icon-danger"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          {saveMsg[item.itemId] && (
                            <span
                              className={
                                saveMsg[item.itemId] === 'Saved'
                                  ? 'status-msg-ok'
                                  : 'status-msg-err'
                              }
                            >
                              {saveMsg[item.itemId]}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StockMenuTab;
