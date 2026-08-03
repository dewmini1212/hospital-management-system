import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Modal } from '../components/Modal';
import { apiFetch } from '../api/client';
import { Search, Plus, DollarSign, CreditCard, ShieldCheck, Trash2, Eye, FileText, CheckCircle } from 'lucide-react';

export const BillingManagement = () => {
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Form State - Create Invoice
  const [createFormData, setCreateFormData] = useState({
    patientId: '',
    paymentMethod: 'CASH',
    insuranceClaim: false,
    insuranceProvider: '',
    claimAmount: '',
    paidAmount: 0,
    items: [
      { description: 'Consultation Fee', category: 'CONSULTATION', quantity: 1, unitPrice: 150 }
    ]
  });

  // Form State - Record Payment
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CARD');

  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchInvoices();
    fetchPatients();
  }, [search, statusFilter]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const data = await apiFetch(`/billing?${params.toString()}`);
      setInvoices(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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

  const handleOpenCreateModal = () => {
    setCreateFormData({
      patientId: patients[0]?.id || '',
      paymentMethod: 'CASH',
      insuranceClaim: false,
      insuranceProvider: '',
      claimAmount: '',
      paidAmount: 0,
      items: [
        { description: 'Consultation Fee', category: 'CONSULTATION', quantity: 1, unitPrice: 150 }
      ]
    });
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const handleAddItemRow = () => {
    setCreateFormData({
      ...createFormData,
      items: [
        ...createFormData.items,
        { description: '', category: 'PROCEDURE', quantity: 1, unitPrice: 0 }
      ]
    });
  };

  const handleRemoveItemRow = (index) => {
    const updated = [...createFormData.items];
    updated.splice(index, 1);
    setCreateFormData({ ...createFormData, items: updated });
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...createFormData.items];
    updated[index][field] = value;
    setCreateFormData({ ...createFormData, items: updated });
  };

  const calculateTotal = () => {
    return createFormData.items.reduce((sum, item) => {
      const qty = parseFloat(item.quantity) || 0;
      const price = parseFloat(item.unitPrice) || 0;
      return sum + (qty * price);
    }, 0);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      await apiFetch('/billing', {
        method: 'POST',
        body: JSON.stringify(createFormData)
      });
      setIsCreateModalOpen(false);
      fetchInvoices();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleOpenPaymentModal = (invoice) => {
    setSelectedInvoice(invoice);
    const dueAmount = invoice.totalAmount - invoice.paidAmount;
    setPaymentAmount(dueAmount.toString());
    setPaymentMethod('CARD');
    setFormError('');
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      await apiFetch(`/billing/${selectedInvoice.id}/payment`, {
        method: 'PUT',
        body: JSON.stringify({
          amount: parseFloat(paymentAmount),
          paymentMethod
        })
      });
      setIsPaymentModalOpen(false);
      fetchInvoices();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDeleteInvoice = async (id) => {
    if (!window.confirm('Are you sure you want to delete this invoice record?')) return;
    try {
      await apiFetch(`/billing/${id}`, { method: 'DELETE' });
      fetchInvoices();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <Navbar 
        title="Billing & Invoicing Center" 
        subtitle="Manage consultation charges, procedure fees, insurance claims, and payment settlements" 
      />

      <div className="content-area">
        {/* Toolbar */}
        <div className="toolbar">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
            <div className="search-input-group">
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search invoice number, patient name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Payment Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PARTIAL">Partial</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>

          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} />
            <span>Generate New Invoice</span>
          </button>
        </div>

        {/* Invoice Table */}
        <div className="card" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Patient Name</th>
                  <th>Total Amount</th>
                  <th>Paid Amount</th>
                  <th>Balance Due</th>
                  <th>Payment Method</th>
                  <th>Insurance Claim</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '24px' }}>Loading billing records...</td>
                  </tr>
                ) : invoices.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>No invoices found.</td>
                  </tr>
                ) : (
                  invoices.map(inv => {
                    const due = inv.totalAmount - inv.paidAmount;
                    return (
                      <tr key={inv.id}>
                        <td style={{ fontWeight: 700, color: '#7c3aed' }}>{inv.invoiceNumber}</td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{inv.patient?.name}</div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Code: {inv.patient?.patientCode}</div>
                        </td>
                        <td style={{ fontWeight: 700 }}>${inv.totalAmount.toFixed(2)}</td>
                        <td style={{ color: '#10b981', fontWeight: 600 }}>${inv.paidAmount.toFixed(2)}</td>
                        <td style={{ color: due > 0 ? '#ef4444' : '#64748b', fontWeight: 600 }}>
                          ${due > 0 ? due.toFixed(2) : '0.00'}
                        </td>
                        <td>{inv.paymentMethod || 'N/A'}</td>
                        <td>
                          {inv.insuranceClaim ? (
                            <span className="badge badge-info">{inv.insuranceProvider || 'Yes'}</span>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>None</span>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${
                            inv.status === 'PAID' ? 'badge-success' :
                            inv.status === 'PARTIAL' ? 'badge-warning' : 'badge-danger'
                          }`}>
                            {inv.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                            {inv.status !== 'PAID' && (
                              <button 
                                className="btn btn-secondary btn-sm"
                                style={{ color: '#047857', backgroundColor: '#d1fae5' }}
                                onClick={() => handleOpenPaymentModal(inv)}
                              >
                                <DollarSign size={14} /> Pay
                              </button>
                            )}
                            <button 
                              className="btn btn-secondary btn-sm"
                              onClick={() => { setSelectedInvoice(inv); setIsDetailModalOpen(true); }}
                            >
                              <Eye size={14} /> View
                            </button>
                            <button 
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteInvoice(inv.id)}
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

      {/* Create Invoice Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Generate New Patient Invoice"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsCreateModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreateSubmit}>Issue Invoice</button>
          </>
        }
      >
        {formError && (
          <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '6px', marginBottom: '16px', fontSize: '0.85rem' }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleCreateSubmit} className="form-grid">
          <div className="form-group full-width">
            <label>Select Patient *</label>
            <select
              className="form-control"
              value={createFormData.patientId}
              onChange={(e) => setCreateFormData({ ...createFormData, patientId: e.target.value })}
              required
            >
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.patientCode}) - {p.status}</option>
              ))}
            </select>
          </div>

          <div className="form-group full-width">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontWeight: 700 }}>Line Items (Services / Medicines / Room)</label>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddItemRow}>
                <Plus size={14} /> Add Item
              </button>
            </div>

            {createFormData.items.map((item, index) => (
              <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1.5fr 1fr 1fr 40px', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Item Description"
                  value={item.description}
                  onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  required
                />

                <select
                  className="form-control"
                  value={item.category}
                  onChange={(e) => handleItemChange(index, 'category', e.target.value)}
                >
                  <option value="CONSULTATION">Consultation</option>
                  <option value="PROCEDURE">Procedure</option>
                  <option value="ROOM">Room Charge</option>
                  <option value="LAB_TEST">Lab Test</option>
                  <option value="MEDICINE">Medicine</option>
                </select>

                <input
                  type="number"
                  className="form-control"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                  required
                />

                <input
                  type="number"
                  className="form-control"
                  placeholder="Unit Price $"
                  value={item.unitPrice}
                  onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                  required
                />

                {createFormData.items.length > 1 && (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleRemoveItemRow(index)}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="form-group full-width" style={{ padding: '12px', background: '#e0f2fe', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: '#0369a1' }}>Calculated Total Amount:</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0284c7' }}>${calculateTotal().toFixed(2)}</span>
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <select
              className="form-control"
              value={createFormData.paymentMethod}
              onChange={(e) => setCreateFormData({ ...createFormData, paymentMethod: e.target.value })}
            >
              <option value="CASH">Cash</option>
              <option value="CARD">Credit / Debit Card</option>
              <option value="INSURANCE">Insurance Claim</option>
              <option value="ONLINE">Online Transfer</option>
            </select>
          </div>

          <div className="form-group">
            <label>Initial Payment Received ($)</label>
            <input
              type="number"
              className="form-control"
              value={createFormData.paidAmount}
              onChange={(e) => setCreateFormData({ ...createFormData, paidAmount: parseFloat(e.target.value) || 0 })}
            />
          </div>

          <div className="form-group full-width" style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px', marginTop: '8px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={createFormData.insuranceClaim}
                onChange={(e) => setCreateFormData({ ...createFormData, insuranceClaim: e.target.checked })}
              />
              Enable Insurance Claim File
            </label>

            {createFormData.insuranceClaim && (
              <div className="form-grid" style={{ marginTop: '10px' }}>
                <div className="form-group">
                  <label>Insurance Provider Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. BlueCross, Aetna"
                    value={createFormData.insuranceProvider}
                    onChange={(e) => setCreateFormData({ ...createFormData, insuranceProvider: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Claim Amount ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Claimed amount"
                    value={createFormData.claimAmount}
                    onChange={(e) => setCreateFormData({ ...createFormData, claimAmount: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          title={`Record Payment for ${selectedInvoice.invoiceNumber}`}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setIsPaymentModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handlePaymentSubmit}>Submit Payment</button>
            </>
          }
        >
          {formError && (
            <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '6px', marginBottom: '16px', fontSize: '0.85rem' }}>
              {formError}
            </div>
          )}

          <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>
            <div>Total Bill: <strong>${selectedInvoice.totalAmount.toFixed(2)}</strong></div>
            <div>Already Paid: <strong style={{ color: '#10b981' }}>${selectedInvoice.paidAmount.toFixed(2)}</strong></div>
            <div>Remaining Due: <strong style={{ color: '#ef4444' }}>${(selectedInvoice.totalAmount - selectedInvoice.paidAmount).toFixed(2)}</strong></div>
          </div>

          <form onSubmit={handlePaymentSubmit} className="form-grid">
            <div className="form-group full-width">
              <label>Payment Amount Received ($) *</label>
              <input
                type="number"
                className="form-control"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Payment Method *</label>
              <select
                className="form-control"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="CARD">Credit / Debit Card</option>
                <option value="CASH">Cash</option>
                <option value="INSURANCE">Insurance Settlement</option>
                <option value="ONLINE">Online Transfer</option>
              </select>
            </div>
          </form>
        </Modal>
      )}

      {/* Itemized Receipt Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={`Itemized Invoice: ${selectedInvoice.invoiceNumber}`}
          footer={<button className="btn btn-secondary" onClick={() => setIsDetailModalOpen(false)}>Close</button>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #e2e8f0' }}>
              <div>
                <h4 style={{ fontWeight: 800 }}>{selectedInvoice.patient?.name}</h4>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Patient Code: {selectedInvoice.patient?.patientCode}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className={`badge ${selectedInvoice.status === 'PAID' ? 'badge-success' : 'badge-warning'}`}>
                  {selectedInvoice.status}
                </span>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>
                  {new Date(selectedInvoice.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <table className="custom-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.items?.map(item => (
                  <tr key={item.id}>
                    <td>{item.description}</td>
                    <td><span className="badge badge-secondary">{item.category}</span></td>
                    <td>{item.quantity}</td>
                    <td>${item.unitPrice.toFixed(2)}</td>
                    <td style={{ fontWeight: 600 }}>${item.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ borderTop: '2px solid #0f172a', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
              <div>Subtotal / Total: <strong>${selectedInvoice.totalAmount.toFixed(2)}</strong></div>
              <div style={{ color: '#10b981' }}>Amount Paid: <strong>${selectedInvoice.paidAmount.toFixed(2)}</strong></div>
              <div style={{ color: '#ef4444', fontWeight: 800 }}>
                Balance Due: ${(selectedInvoice.totalAmount - selectedInvoice.paidAmount).toFixed(2)}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};
