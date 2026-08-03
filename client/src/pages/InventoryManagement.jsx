import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Modal } from '../components/Modal';
import { apiFetch } from '../api/client';
import { Search, Plus, AlertTriangle, Package, ArrowDownRight, Edit3, Trash2, Phone, Building } from 'lucide-react';

export const InventoryManagement = () => {
  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockFilter, setLowStockFilter] = useState(false);

  // Modals
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isUsageModalOpen, setIsUsageModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [selectedItemForUsage, setSelectedItemForUsage] = useState(null);

  // Forms
  const [itemFormData, setItemFormData] = useState({
    name: '',
    category: 'MEDICINE',
    stockQuantity: 100,
    reorderThreshold: 20,
    unit: 'boxes',
    unitPrice: 15.00,
    supplierName: '',
    supplierContact: ''
  });

  const [usageFormData, setUsageFormData] = useState({
    itemId: '',
    quantityUsed: 1,
    departmentId: '',
    patientId: '',
    notes: ''
  });

  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchInventory();
    fetchDepartments();
    fetchPatients();
  }, [search, categoryFilter, lowStockFilter]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (categoryFilter) params.append('category', categoryFilter);
      if (lowStockFilter) params.append('lowStock', 'true');

      const data = await apiFetch(`/inventory?${params.toString()}`);
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const data = await apiFetch('/departments');
      setDepartments(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchPatients = async () => {
    try {
      const data = await apiFetch('/patients');
      setPatients(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAddItem = () => {
    setEditingItem(null);
    setItemFormData({
      name: '',
      category: 'MEDICINE',
      stockQuantity: 100,
      reorderThreshold: 20,
      unit: 'boxes',
      unitPrice: 15.00,
      supplierName: '',
      supplierContact: ''
    });
    setFormError('');
    setIsItemModalOpen(true);
  };

  const handleOpenEditItem = (item) => {
    setEditingItem(item);
    setItemFormData({
      name: item.name,
      category: item.category,
      stockQuantity: item.stockQuantity,
      reorderThreshold: item.reorderThreshold,
      unit: item.unit,
      unitPrice: item.unitPrice,
      supplierName: item.supplierName,
      supplierContact: item.supplierContact || ''
    });
    setFormError('');
    setIsItemModalOpen(true);
  };

  const handleOpenUsageModal = (item) => {
    setSelectedItemForUsage(item);
    setUsageFormData({
      itemId: item.id,
      quantityUsed: 1,
      departmentId: departments[0]?.id || '',
      patientId: '',
      notes: ''
    });
    setFormError('');
    setIsUsageModalOpen(true);
  };

  const handleItemSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      if (editingItem) {
        await apiFetch(`/inventory/${editingItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(itemFormData)
        });
      } else {
        await apiFetch('/inventory', {
          method: 'POST',
          body: JSON.stringify(itemFormData)
        });
      }
      setIsItemModalOpen(false);
      fetchInventory();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleUsageSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      await apiFetch('/inventory/usage', {
        method: 'POST',
        body: JSON.stringify(usageFormData)
      });
      setIsUsageModalOpen(false);
      alert('Usage logged and stock deducted!');
      fetchInventory();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Delete this inventory item?')) return;
    try {
      await apiFetch(`/inventory/${id}`, { method: 'DELETE' });
      fetchInventory();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <Navbar 
        title="Pharmacy & Equipment Inventory" 
        subtitle="Track stock levels of medicines, equipment, and medical supplies across departments" 
      />

      <div className="content-area">
        {/* Toolbar */}
        <div className="toolbar">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', flex: 1, alignItems: 'center' }}>
            <div className="search-input-group">
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search item name, supplier..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              <option value="MEDICINE">Medicines</option>
              <option value="EQUIPMENT">Equipment</option>
              <option value="SUPPLY">Medical Supplies</option>
            </select>

            <button 
              className={`btn ${lowStockFilter ? 'btn-danger' : 'btn-secondary'}`}
              onClick={() => setLowStockFilter(!lowStockFilter)}
            >
              <AlertTriangle size={16} />
              <span>{lowStockFilter ? 'Showing Low Stock Only' : 'Filter Low Stock'}</span>
            </button>
          </div>

          <button className="btn btn-primary" onClick={handleOpenAddItem}>
            <Plus size={18} />
            <span>Add Inventory Item</span>
          </button>
        </div>

        {/* Inventory Items Table */}
        <div className="card" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Category</th>
                  <th>Stock Quantity</th>
                  <th>Reorder Threshold</th>
                  <th>Unit Price</th>
                  <th>Supplier Info</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '24px' }}>Loading inventory items...</td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>No inventory items found.</td>
                  </tr>
                ) : (
                  items.map(item => {
                    const isLow = item.stockQuantity <= item.reorderThreshold;
                    return (
                      <tr key={item.id} style={{ backgroundColor: isLow ? '#fffbeb' : 'transparent' }}>
                        <td>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.name}</div>
                        </td>
                        <td>
                          <span className={`badge ${
                            item.category === 'MEDICINE' ? 'badge-info' :
                            item.category === 'EQUIPMENT' ? 'badge-purple' : 'badge-secondary'
                          }`}>
                            {item.category}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '1.05rem', fontWeight: 800, color: isLow ? '#dc2626' : '#0f172a' }}>
                              {item.stockQuantity} {item.unit}
                            </span>
                            {isLow && (
                              <span className="badge badge-warning" style={{ fontSize: '0.68rem' }}>LOW STOCK</span>
                            )}
                          </div>
                        </td>
                        <td style={{ color: '#64748b' }}>{item.reorderThreshold} {item.unit}</td>
                        <td style={{ fontWeight: 600 }}>${item.unitPrice.toFixed(2)}</td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{item.supplierName}</div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{item.supplierContact || 'N/A'}</div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                            <button 
                              className="btn btn-secondary btn-sm"
                              title="Log Stock Usage"
                              onClick={() => handleOpenUsageModal(item)}
                            >
                              <ArrowDownRight size={14} /> Log Usage
                            </button>
                            <button 
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleOpenEditItem(item)}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button 
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteItem(item.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Inventory Modal */}
      <Modal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        title={editingItem ? 'Update Inventory Item' : 'Add New Inventory Item'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsItemModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleItemSubmit}>
              {editingItem ? 'Save Changes' : 'Add Item'}
            </button>
          </>
        }
      >
        {formError && (
          <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '6px', marginBottom: '16px', fontSize: '0.85rem' }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleItemSubmit} className="form-grid">
          <div className="form-group full-width">
            <label>Item Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Amoxicillin 500mg, Surgical Gloves"
              value={itemFormData.name}
              onChange={(e) => setItemFormData({ ...itemFormData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Category *</label>
            <select
              className="form-control"
              value={itemFormData.category}
              onChange={(e) => setItemFormData({ ...itemFormData, category: e.target.value })}
            >
              <option value="MEDICINE">Medicine</option>
              <option value="EQUIPMENT">Equipment</option>
              <option value="SUPPLY">Medical Supply</option>
            </select>
          </div>

          <div className="form-group">
            <label>Unit of Measure *</label>
            <input
              type="text"
              className="form-control"
              placeholder="boxes, bottles, pieces, packs"
              value={itemFormData.unit}
              onChange={(e) => setItemFormData({ ...itemFormData, unit: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Stock Quantity *</label>
            <input
              type="number"
              className="form-control"
              value={itemFormData.stockQuantity}
              onChange={(e) => setItemFormData({ ...itemFormData, stockQuantity: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Reorder Warning Threshold *</label>
            <input
              type="number"
              className="form-control"
              value={itemFormData.reorderThreshold}
              onChange={(e) => setItemFormData({ ...itemFormData, reorderThreshold: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Unit Price ($) *</label>
            <input
              type="number"
              step="0.01"
              className="form-control"
              value={itemFormData.unitPrice}
              onChange={(e) => setItemFormData({ ...itemFormData, unitPrice: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Supplier Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. PharmaCore Global"
              value={itemFormData.supplierName}
              onChange={(e) => setItemFormData({ ...itemFormData, supplierName: e.target.value })}
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Supplier Contact Info</label>
            <input
              type="text"
              className="form-control"
              placeholder="Phone or email contact..."
              value={itemFormData.supplierContact}
              onChange={(e) => setItemFormData({ ...itemFormData, supplierContact: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Log Usage Modal */}
      {selectedItemForUsage && (
        <Modal
          isOpen={isUsageModalOpen}
          onClose={() => setIsUsageModalOpen(false)}
          title={`Log Usage: ${selectedItemForUsage.name}`}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setIsUsageModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleUsageSubmit}>Record & Deduct Stock</button>
            </>
          }
        >
          {formError && (
            <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '6px', marginBottom: '16px', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}

          <div style={{ padding: '12px', background: '#e0f2fe', borderRadius: '8px', marginBottom: '16px', fontSize: '0.88rem' }}>
            Current Stock: <strong>{selectedItemForUsage.stockQuantity} {selectedItemForUsage.unit}</strong>
          </div>

          <form onSubmit={handleUsageSubmit} className="form-grid">
            <div className="form-group full-width">
              <label>Quantity Used *</label>
              <input
                type="number"
                min="1"
                max={selectedItemForUsage.stockQuantity}
                className="form-control"
                value={usageFormData.quantityUsed}
                onChange={(e) => setUsageFormData({ ...usageFormData, quantityUsed: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Department Assigned</label>
              <select
                className="form-control"
                value={usageFormData.departmentId}
                onChange={(e) => setUsageFormData({ ...usageFormData, departmentId: e.target.value })}
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Patient Assigned (Optional)</label>
              <select
                className="form-control"
                value={usageFormData.patientId}
                onChange={(e) => setUsageFormData({ ...usageFormData, patientId: e.target.value })}
              >
                <option value="">None / General Stock</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.patientCode})</option>
                ))}
              </select>
            </div>

            <div className="form-group full-width">
              <label>Notes / Purpose</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Procedure supplies for Surgery OR-2"
                value={usageFormData.notes}
                onChange={(e) => setUsageFormData({ ...usageFormData, notes: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}
    </>
  );
};
