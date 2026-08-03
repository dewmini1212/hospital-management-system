import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { StatCard } from '../components/StatCard';
import { apiFetch } from '../api/client';
import { 
  DollarSign, 
  Bed, 
  AlertTriangle, 
  Users, 
  Calendar, 
  FileText,
  CheckCircle,
  Clock
} from 'lucide-react';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/dashboard/stats');
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '32px', textAlign: 'center' }}>
        <p>Loading hospital dashboard analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '32px', color: '#ef4444' }}>
        <h3>Error loading dashboard</h3>
        <p>{error}</p>
      </div>
    );
  }

  const { metrics, todayAppointments, recentInvoices } = stats;

  return (
    <>
      <Navbar 
        title="Hospital Executive Dashboard" 
        subtitle="Real-time operational metrics, occupancy, revenue, and inventory alerts" 
      />

      <div className="content-area">
        {/* Metric Cards Grid */}
        <div className="stats-grid">
          <StatCard
            title="Total Revenue"
            value={`$${metrics.revenue.total.toLocaleString()}`}
            subtext={`Paid: $${metrics.revenue.paid.toLocaleString()} | Pending: $${metrics.revenue.pending.toLocaleString()}`}
            icon={DollarSign}
            color="green"
          />

          <StatCard
            title="Bed Occupancy"
            value={`${metrics.patients.occupancyRate}%`}
            subtext={`${metrics.patients.admitted} Admitted / ${metrics.patients.totalBeds} Total Beds`}
            icon={Bed}
            color="blue"
          />

          <StatCard
            title="Low-Stock Alerts"
            value={metrics.inventory.lowStockCount}
            subtext={`${metrics.inventory.totalItems} Total Inventory Items`}
            icon={AlertTriangle}
            color={metrics.inventory.lowStockCount > 0 ? 'amber' : 'green'}
          />

          <StatCard
            title="Active Staff on Duty"
            value={metrics.staff.total}
            subtext={`Morning: ${metrics.staff.morningOnDuty} | Eve: ${metrics.staff.eveningOnDuty} | Night: ${metrics.staff.nightOnDuty}`}
            icon={Users}
            color="purple"
          />
        </div>

        {/* Dashboard Main Content Columns */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
          
          {/* Today's Appointments */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={20} color="#0284c7" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Today&apos;s Scheduled Appointments</h3>
              </div>
              <span className="badge badge-info">{todayAppointments.length} Today</span>
            </div>

            {todayAppointments.length === 0 ? (
              <p style={{ fontSize: '0.88rem', color: '#64748b', fontStyle: 'italic' }}>No appointments scheduled for today.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {todayAppointments.map(app => (
                  <div 
                    key={app.id}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '8px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{app.patient.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        Doctor: <strong>{app.doctor.name}</strong> ({app.doctor.department?.name || 'General'})
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#0284c7', marginTop: '2px' }}>
                        Reason: {app.reason}
                      </div>
                    </div>
                    <div>
                      <span className={`badge ${app.status === 'COMPLETED' ? 'badge-success' : app.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'}`}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low Stock Alerts */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={20} color="#d97706" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Critical Inventory Warnings</h3>
              </div>
              <span className="badge badge-warning">{metrics.inventory.lowStockItems.length} Low Stock</span>
            </div>

            {metrics.inventory.lowStockItems.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '0.9rem' }}>
                <CheckCircle size={18} />
                <span>All inventory stock levels are healthy.</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {metrics.inventory.lowStockItems.map(item => (
                  <div 
                    key={item.id}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      backgroundColor: '#fef3c7',
                      border: '1px solid #fcd34d',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#92400e' }}>{item.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#b45309' }}>
                        Supplier: {item.supplierName} ({item.supplierContact || 'N/A'})
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#b91c1c' }}>
                        {item.stockQuantity} {item.unit}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#92400e' }}>
                        Threshold: {item.reorderThreshold}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Invoices */}
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={20} color="#7c3aed" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Patient Invoices</h3>
              </div>
            </div>

            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Patient Name</th>
                    <th>Total Amount</th>
                    <th>Paid Amount</th>
                    <th>Payment Method</th>
                    <th>Insurance Claim</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map(inv => (
                    <tr key={inv.id}>
                      <td style={{ fontWeight: 600 }}>{inv.invoiceNumber}</td>
                      <td>{inv.patient?.name} ({inv.patient?.patientCode})</td>
                      <td style={{ fontWeight: 700 }}>${inv.totalAmount.toFixed(2)}</td>
                      <td style={{ color: '#10b981' }}>${inv.paidAmount.toFixed(2)}</td>
                      <td>{inv.paymentMethod || 'N/A'}</td>
                      <td>
                        {inv.insuranceClaim ? (
                          <span className="badge badge-info">{inv.insuranceProvider || 'Claimed'}</span>
                        ) : (
                          <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>None</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${inv.status === 'PAID' ? 'badge-success' : inv.status === 'PARTIAL' ? 'badge-warning' : 'badge-danger'}`}>
                          {inv.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};
