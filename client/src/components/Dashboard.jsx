import React from 'react';

export default function Dashboard({ stats, recentPatients, recentAppointments, setPage }) {
  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon primary">👥</div>
          <div className="stat-info">
            <span className="stat-value">{stats.patientsCount}</span>
            <span className="stat-label">Total Patients</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon info">🩺</div>
          <div className="stat-info">
            <span className="stat-value">{stats.doctorsActive} <span style={{ fontSize: '0.9rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>/ {stats.doctorsCount}</span></span>
            <span className="stat-label">Active Doctors</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon warning">📅</div>
          <div className="stat-info">
            <span className="stat-value">{stats.appointmentsScheduled}</span>
            <span className="stat-label">Scheduled</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon success">✓</div>
          <div className="stat-info">
            <span className="stat-value">{stats.appointmentsCompleted}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Recent Appointments */}
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Recent Appointments</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => setPage('appointments')}>View All</button>
          </div>
          {recentAppointments.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>No recent appointments booked.</p>
          ) : (
            <div className="recent-item-list">
              {recentAppointments.slice(0, 5).map((app) => (
                <div key={app._id} className="recent-item">
                  <div className="recent-item-info">
                    <span className="recent-item-title">{app.patientId?.name || 'Unknown Patient'}</span>
                    <span className="recent-item-sub">
                      with Dr. {app.doctorId?.name || 'Unknown Doctor'} — {new Date(app.date).toLocaleDateString()} at {app.time}
                    </span>
                  </div>
                  <span className={`badge ${app.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Registered Patients */}
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '600' }}>New Patients</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => setPage('patients')}>View All</button>
          </div>
          {recentPatients.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>No patients registered yet.</p>
          ) : (
            <div className="recent-item-list">
              {recentPatients.slice(0, 5).map((patient) => (
                <div key={patient._id} className="recent-item">
                  <div className="recent-item-info">
                    <span className="recent-item-title">{patient.name}</span>
                    <span className="recent-item-sub">
                      Age: {patient.age} | {patient.gender} | {patient.phone}
                    </span>
                  </div>
                  <span className="badge badge-info">
                    {patient.bloodGroup || 'N/A'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
