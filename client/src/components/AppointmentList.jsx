import React, { useState } from 'react';

export default function AppointmentList({ appointments, patients, doctors, onDelete, onStatusUpdate, onBookNew, userRole }) {
  const [patientFilter, setPatientFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Filter appointments locally
  const filteredAppointments = appointments.filter((app) => {
    const matchesPatient = patientFilter === '' || app.patientId?._id === patientFilter;
    const matchesDoctor = doctorFilter === '' || app.doctorId?._id === doctorFilter;
    const matchesStatus = statusFilter === '' || app.status === statusFilter;
    return matchesPatient && matchesDoctor && matchesStatus;
  });

  return (
    <div className="panel">
      <div className="filter-bar">
        <div className="filter-item">
          <select
            className="form-control"
            value={patientFilter}
            onChange={(e) => setPatientFilter(e.target.value)}
          >
            <option value="">All Patients</option>
            {patients.map((pat) => (
              <option key={pat._id} value={pat._id}>{pat.name}</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <select
            className="form-control"
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
          >
            <option value="">All Doctors</option>
            {doctors.map((doc) => (
              <option key={doc._id} value={doc._id}>Dr. {doc.name} ({doc.specialisation})</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={onBookNew}>
          + Book Appointment
        </button>
      </div>

      <div className="table-container">
        {filteredAppointments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            No appointments booked matching the filters.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Assigned Doctor</th>
                <th>Date</th>
                <th>Time Slot</th>
                <th>Reason for Visit</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((app) => (
                <tr key={app._id}>
                  <td style={{ fontWeight: 600 }}>{app.patientId?.name || <span style={{ color: 'var(--text-muted)' }}>Deleted Patient</span>}</td>
                  <td>
                    {app.doctorId ? (
                      <div>
                        <div style={{ fontWeight: 500 }}>Dr. {app.doctorId.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{app.doctorId.specialisation}</div>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>Deleted Doctor</span>
                    )}
                  </td>
                  <td>{new Date(app.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</td>
                  <td style={{ fontWeight: 500 }}>{app.time}</td>
                  <td style={{ fontStyle: 'italic', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {app.reason || '—'}
                  </td>
                  <td>
                    <span className={`badge ${app.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                      {app.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                      {app.status === 'scheduled' && (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => onStatusUpdate(app._id, 'completed')}
                        >
                          Complete
                        </button>
                      )}
                      {app.status === 'completed' && (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => onStatusUpdate(app._id, 'scheduled')}
                        >
                          Reopen
                        </button>
                      )}
                      {/* Cancel: visible to all roles — blocked for non-admin in handler */}
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => onDelete(app._id)}
                      >
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
