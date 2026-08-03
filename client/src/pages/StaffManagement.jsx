import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Modal } from '../components/Modal';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Search, Plus, UserCheck, Shield, Trash2, Edit3, Phone, Mail } from 'lucide-react';

export const StaffManagement = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    role: 'DOCTOR',
    departmentId: '',
    specialization: '',
    phone: '',
    email: '',
    shift: 'MORNING',
    createUserAccount: false,
    password: ''
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchStaff();
    fetchDepartments();
  }, [search, roleFilter, deptFilter]);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (roleFilter) params.append('role', roleFilter);
      if (deptFilter) params.append('departmentId', deptFilter);

      const data = await apiFetch(`/staff?${params.toString()}`);
      setStaff(data);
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

  const handleOpenAddModal = () => {
    setEditingStaff(null);
    setFormData({
      name: '',
      role: 'DOCTOR',
      departmentId: departments[0]?.id || '',
      specialization: '',
      phone: '',
      email: '',
      shift: 'MORNING',
      createUserAccount: true,
      password: 'password123'
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (member) => {
    setEditingStaff(member);
    setFormData({
      name: member.name,
      role: member.role,
      departmentId: member.departmentId || '',
      specialization: member.specialization || '',
      phone: member.phone,
      email: member.email,
      shift: member.shift,
      isAvailable: member.isAvailable,
      createUserAccount: false,
      password: ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      if (editingStaff) {
        await apiFetch(`/staff/${editingStaff.id}`, {
          method: 'PUT',
          body: JSON.stringify(formData)
        });
      } else {
        await apiFetch('/staff', {
          method: 'POST',
          body: JSON.stringify(formData)
        });
      }
      setIsModalOpen(false);
      fetchStaff();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this staff member?')) return;
    try {
      await apiFetch(`/staff/${id}`, { method: 'DELETE' });
      fetchStaff();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <Navbar 
        title="Staff & Medical Personnel Directory" 
        subtitle="Manage hospital doctors, nurses, administration, departments & shift rosters" 
      />

      <div className="content-area">
        {/* Toolbar Header */}
        <div className="toolbar">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
            <div className="search-input-group">
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search staff name, email, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="DOCTOR">Doctor</option>
              <option value="NURSE">Nurse</option>
              <option value="RECEPTIONIST">Receptionist</option>
              <option value="BILLING_STAFF">Billing Staff</option>
              <option value="SUPPORT">Support Staff</option>
            </select>

            <select
              className="select-filter"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          {isAdmin && (
            <button className="btn btn-primary" onClick={handleOpenAddModal}>
              <Plus size={18} />
              <span>Add New Staff</span>
            </button>
          )}
        </div>

        {/* Staff Directory Table */}
        <div className="card" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Role</th>
                  <th>Department & Specialization</th>
                  <th>Shift Schedule</th>
                  <th>Contact Info</th>
                  <th>Login Account</th>
                  {isAdmin && <th style={{ textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '24px' }}>Loading staff records...</td>
                  </tr>
                ) : staff.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>No staff members found matching criteria.</td>
                  </tr>
                ) : (
                  staff.map(member => (
                    <tr key={member.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{member.name}</div>
                      </td>
                      <td>
                        <span className={`badge ${
                          member.role === 'ADMIN' ? 'badge-danger' :
                          member.role === 'DOCTOR' ? 'badge-info' :
                          member.role === 'NURSE' ? 'badge-success' : 'badge-secondary'
                        }`}>
                          {member.role}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{member.department?.name || 'Unassigned'}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{member.specialization || 'General Care'}</div>
                      </td>
                      <td>
                        <span className={`badge ${
                          member.shift === 'MORNING' ? 'badge-warning' :
                          member.shift === 'EVENING' ? 'badge-info' : 'badge-secondary'
                        }`}>
                          {member.shift} SHIFT
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem' }}>
                          <Mail size={12} color="#64748b" />
                          <span>{member.email}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: '#64748b' }}>
                          <Phone size={12} color="#64748b" />
                          <span>{member.phone}</span>
                        </div>
                      </td>
                      <td>
                        {member.user ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>
                            <UserCheck size={14} /> Active User
                          </div>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>No Login</span>
                        )}
                      </td>
                      {isAdmin && (
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => handleOpenEditModal(member)}>
                              <Edit3 size={14} /> Edit
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(member.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Staff Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingStaff ? 'Edit Staff Member' : 'Register New Staff Member'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingStaff ? 'Save Changes' : 'Create Staff Record'}
            </button>
          </>
        }
      >
        {formError && (
          <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '6px', marginBottom: '16px', fontSize: '0.85rem' }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-group full-width">
            <label>Full Name *</label>
            <input
              type="text"
              className="form-control"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Role *</label>
            <select
              className="form-control"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="ADMIN">Admin</option>
              <option value="DOCTOR">Doctor</option>
              <option value="NURSE">Nurse</option>
              <option value="RECEPTIONIST">Receptionist</option>
              <option value="BILLING_STAFF">Billing Staff</option>
              <option value="SUPPORT">Support Staff</option>
            </select>
          </div>

          <div className="form-group">
            <label>Department</label>
            <select
              className="form-control"
              value={formData.departmentId}
              onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            >
              <option value="">Select Department</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Specialization / Title</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Cardiology, Critical Care"
              value={formData.specialization}
              onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Shift Schedule *</label>
            <select
              className="form-control"
              value={formData.shift}
              onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
            >
              <option value="MORNING">Morning (08:00 - 16:00)</option>
              <option value="EVENING">Evening (16:00 - 00:00)</option>
              <option value="NIGHT">Night (00:00 - 08:00)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              className="form-control"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              type="text"
              className="form-control"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>

          {!editingStaff && (
            <div className="form-group full-width" style={{ marginTop: '12px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={formData.createUserAccount}
                  onChange={(e) => setFormData({ ...formData, createUserAccount: e.target.checked })}
                />
                Create Login Account for this Staff Member
              </label>

              {formData.createUserAccount && (
                <div style={{ marginTop: '10px' }}>
                  <label>Account Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter default password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={formData.createUserAccount}
                  />
                </div>
              )}
            </div>
          )}
        </form>
      </Modal>
    </>
  );
};
