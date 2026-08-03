import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Modal } from '../components/Modal';
import { apiFetch } from '../api/client';
import { Search, Plus, Calendar, Eye, Edit3, Trash2, Bed, CheckCircle, Clock } from 'lucide-react';

export const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const [editingPatient, setEditingPatient] = useState(null);
  const [selectedPatientDetails, setSelectedPatientDetails] = useState(null);

  // Forms
  const [patientFormData, setPatientFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    email: '',
    address: '',
    medicalHistory: '',
    status: 'OUTPATIENT',
    roomNumber: ''
  });

  const [appointmentFormData, setAppointmentFormData] = useState({
    patientId: '',
    doctorId: '',
    date: new Date().toISOString().slice(0, 16),
    reason: '',
    notes: ''
  });

  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchPatients();
    fetchDoctors();
  }, [search, statusFilter]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const data = await apiFetch(`/patients?${params.toString()}`);
      setPatients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const data = await apiFetch('/staff?role=DOCTOR');
      setDoctors(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenAddPatient = () => {
    setEditingPatient(null);
    setPatientFormData({
      name: '',
      age: '',
      gender: 'Male',
      phone: '',
      email: '',
      address: '',
      medicalHistory: '',
      status: 'OUTPATIENT',
      roomNumber: ''
    });
    setFormError('');
    setIsPatientModalOpen(true);
  };

  const handleOpenEditPatient = (patient) => {
    setEditingPatient(patient);
    setPatientFormData({
      name: patient.name,
      age: patient.age.toString(),
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email || '',
      address: patient.address || '',
      medicalHistory: patient.medicalHistory || '',
      status: patient.status,
      roomNumber: patient.roomNumber || ''
    });
    setFormError('');
    setIsPatientModalOpen(true);
  };

  const handleOpenAppointmentModal = (patient) => {
    setAppointmentFormData({
      patientId: patient.id,
      patientName: patient.name,
      doctorId: doctors[0]?.id || '',
      date: new Date().toISOString().slice(0, 16),
      reason: 'General Consultation',
      notes: ''
    });
    setFormError('');
    setIsAppointmentModalOpen(true);
  };

  const handleOpenDetailsModal = async (patientId) => {
    try {
      const details = await apiFetch(`/patients/${patientId}`);
      setSelectedPatientDetails(details);
      setIsDetailsModalOpen(true);
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePatientSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      if (editingPatient) {
        await apiFetch(`/patients/${editingPatient.id}`, {
          method: 'PUT',
          body: JSON.stringify(patientFormData)
        });
      } else {
        await apiFetch('/patients', {
          method: 'POST',
          body: JSON.stringify(patientFormData)
        });
      }
      setIsPatientModalOpen(false);
      fetchPatients();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleAppointmentSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    try {
      await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify(appointmentFormData)
      });
      setIsAppointmentModalOpen(false);
      alert('Appointment scheduled successfully!');
      fetchPatients();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDeletePatient = async (id) => {
    if (!window.confirm('Are you sure you want to delete this patient record?')) return;
    try {
      await apiFetch(`/patients/${id}`, { method: 'DELETE' });
      fetchPatients();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      <Navbar 
        title="Patient Care & Registration Management" 
        subtitle="Patient admissions, clinical history notes, status tracking, and appointment scheduling" 
      />

      <div className="content-area">
        {/* Toolbar */}
        <div className="toolbar">
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', flex: 1 }}>
            <div className="search-input-group">
              <Search size={18} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search patient code, name, phone, room..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="select-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Patient Statuses</option>
              <option value="OUTPATIENT">Outpatient</option>
              <option value="ADMITTED">Admitted (Inpatient)</option>
              <option value="DISCHARGED">Discharged</option>
            </select>
          </div>

          <button className="btn btn-primary" onClick={handleOpenAddPatient}>
            <Plus size={18} />
            <span>Register New Patient</span>
          </button>
        </div>

        {/* Patients Table */}
        <div className="card" style={{ padding: 0 }}>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patient Code</th>
                  <th>Patient Name & Info</th>
                  <th>Contact</th>
                  <th>Status & Room</th>
                  <th>Medical History Notes</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '24px' }}>Loading patient records...</td>
                  </tr>
                ) : patients.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>No patient records found matching search.</td>
                  </tr>
                ) : (
                  patients.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 700, color: '#0284c7' }}>{p.patientCode}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {p.age} yrs | {p.gender}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.88rem' }}>{p.phone}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{p.email || 'No Email'}</div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span className={`badge ${
                            p.status === 'ADMITTED' ? 'badge-danger' :
                            p.status === 'OUTPATIENT' ? 'badge-info' : 'badge-secondary'
                          }`} style={{ width: 'fit-content' }}>
                            {p.status}
                          </span>
                          {p.roomNumber && (
                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Bed size={12} color="#0284c7" /> Room: {p.roomNumber}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div style={{
                          fontSize: '0.82rem',
                          color: '#475569',
                          maxWidth: '260px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {p.medicalHistory || 'No history logged'}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                          <button 
                            className="btn btn-secondary btn-sm"
                            title="Schedule Appointment"
                            onClick={() => handleOpenAppointmentModal(p)}
                          >
                            <Calendar size={14} /> Schedule
                          </button>
                          <button 
                            className="btn btn-secondary btn-sm"
                            title="View Full Profile"
                            onClick={() => handleOpenDetailsModal(p.id)}
                          >
                            <Eye size={14} /> View
                          </button>
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenEditPatient(p)}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button 
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeletePatient(p.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Register / Edit Patient Modal */}
      <Modal
        isOpen={isPatientModalOpen}
        onClose={() => setIsPatientModalOpen(false)}
        title={editingPatient ? 'Update Patient Details' : 'Register New Patient'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsPatientModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handlePatientSubmit}>
              {editingPatient ? 'Save Patient Info' : 'Complete Registration'}
            </button>
          </>
        }
      >
        {formError && (
          <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '6px', marginBottom: '16px', fontSize: '0.85rem' }}>
            {formError}
          </div>
        )}

        <form onSubmit={handlePatientSubmit} className="form-grid">
          <div className="form-group full-width">
            <label>Full Patient Name *</label>
            <input
              type="text"
              className="form-control"
              value={patientFormData.name}
              onChange={(e) => setPatientFormData({ ...patientFormData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Age *</label>
            <input
              type="number"
              className="form-control"
              value={patientFormData.age}
              onChange={(e) => setPatientFormData({ ...patientFormData, age: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Gender *</label>
            <select
              className="form-control"
              value={patientFormData.gender}
              onChange={(e) => setPatientFormData({ ...patientFormData, gender: e.target.value })}
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Phone Number *</label>
            <input
              type="text"
              className="form-control"
              value={patientFormData.phone}
              onChange={(e) => setPatientFormData({ ...patientFormData, phone: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              className="form-control"
              value={patientFormData.email}
              onChange={(e) => setPatientFormData({ ...patientFormData, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Patient Status</label>
            <select
              className="form-control"
              value={patientFormData.status}
              onChange={(e) => setPatientFormData({ ...patientFormData, status: e.target.value })}
            >
              <option value="OUTPATIENT">Outpatient</option>
              <option value="ADMITTED">Admitted (Inpatient)</option>
              <option value="DISCHARGED">Discharged</option>
            </select>
          </div>

          {patientFormData.status === 'ADMITTED' && (
            <div className="form-group">
              <label>Assigned Bed / Room Number</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. ICU-302, WARD-105"
                value={patientFormData.roomNumber}
                onChange={(e) => setPatientFormData({ ...patientFormData, roomNumber: e.target.value })}
              />
            </div>
          )}

          <div className="form-group full-width">
            <label>Address</label>
            <input
              type="text"
              className="form-control"
              value={patientFormData.address}
              onChange={(e) => setPatientFormData({ ...patientFormData, address: e.target.value })}
            />
          </div>

          <div className="form-group full-width">
            <label>Medical History / Clinical Notes / Allergies</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="Enter pre-existing conditions, allergies, or past procedures..."
              value={patientFormData.medicalHistory}
              onChange={(e) => setPatientFormData({ ...patientFormData, medicalHistory: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Schedule Appointment Modal */}
      <Modal
        isOpen={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
        title={`Schedule Appointment for ${appointmentFormData.patientName}`}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsAppointmentModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleAppointmentSubmit}>Confirm Appointment</button>
          </>
        }
      >
        {formError && (
          <div style={{ padding: '10px', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '6px', marginBottom: '16px', fontSize: '0.85rem' }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleAppointmentSubmit} className="form-grid">
          <div className="form-group full-width">
            <label>Select Attending Doctor *</label>
            <select
              className="form-control"
              value={appointmentFormData.doctorId}
              onChange={(e) => setAppointmentFormData({ ...appointmentFormData, doctorId: e.target.value })}
              required
            >
              {doctors.map(doc => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} ({doc.department?.name || 'General'}) - {doc.specialization || 'Doctor'}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group full-width">
            <label>Appointment Date & Time *</label>
            <input
              type="datetime-local"
              className="form-control"
              value={appointmentFormData.date}
              onChange={(e) => setAppointmentFormData({ ...appointmentFormData, date: e.target.value })}
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Reason for Visit *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Annual Checkup, ECG consultation, Follow-up"
              value={appointmentFormData.reason}
              onChange={(e) => setAppointmentFormData({ ...appointmentFormData, reason: e.target.value })}
              required
            />
          </div>

          <div className="form-group full-width">
            <label>Additional Clinical Notes</label>
            <textarea
              className="form-control"
              rows={2}
              value={appointmentFormData.notes}
              onChange={(e) => setAppointmentFormData({ ...appointmentFormData, notes: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* Patient Detailed Profile Modal */}
      {selectedPatientDetails && (
        <Modal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          title={`Patient Record: ${selectedPatientDetails.name} (${selectedPatientDetails.patientCode})`}
          footer={<button className="btn btn-secondary" onClick={() => setIsDetailsModalOpen(false)}>Close</button>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '8px' }}>
              <div><strong>Age/Gender:</strong> {selectedPatientDetails.age} yrs / {selectedPatientDetails.gender}</div>
              <div><strong>Status:</strong> {selectedPatientDetails.status}</div>
              <div><strong>Phone:</strong> {selectedPatientDetails.phone}</div>
              <div><strong>Room #:</strong> {selectedPatientDetails.roomNumber || 'N/A'}</div>
              <div><strong>Admission Date:</strong> {selectedPatientDetails.admissionDate ? new Date(selectedPatientDetails.admissionDate).toLocaleDateString() : 'N/A'}</div>
              <div><strong>Discharge Date:</strong> {selectedPatientDetails.dischargeDate ? new Date(selectedPatientDetails.dischargeDate).toLocaleDateString() : 'N/A'}</div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>Medical History & Allergies</h4>
              <p style={{ fontSize: '0.88rem', color: '#475569', background: '#fff', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                {selectedPatientDetails.medicalHistory || 'No medical history notes registered.'}
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '8px' }}>Appointment History ({selectedPatientDetails.appointments?.length || 0})</h4>
              {selectedPatientDetails.appointments?.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>No appointments on record.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedPatientDetails.appointments?.map(app => (
                    <div key={app.id} style={{ padding: '8px 12px', background: '#f1f5f9', borderRadius: '6px', fontSize: '0.85rem' }}>
                      <strong>{new Date(app.date).toLocaleString()}</strong> - Doctor: {app.doctor.name} ({app.reason})
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '8px' }}>Billing Invoices ({selectedPatientDetails.invoices?.length || 0})</h4>
              {selectedPatientDetails.invoices?.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>No invoices generated.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedPatientDetails.invoices?.map(inv => (
                    <div key={inv.id} style={{ padding: '8px 12px', background: '#f1f5f9', borderRadius: '6px', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span><strong>{inv.invoiceNumber}</strong> (${inv.totalAmount.toFixed(2)})</span>
                      <span className={`badge ${inv.status === 'PAID' ? 'badge-success' : 'badge-warning'}`}>{inv.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};
