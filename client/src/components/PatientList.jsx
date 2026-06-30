import React, { useState } from 'react';

export default function PatientList({ patients, onDelete, onEdit, onAddNew, userRole }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState('');

  // Get unique blood groups for filter dropdown
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // Filter patients locally
  const filteredPatients = patients.filter((patient) => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          patient.phone.includes(searchTerm);
    const matchesBloodGroup = bloodGroupFilter === '' || patient.bloodGroup === bloodGroupFilter;
    return matchesSearch && matchesBloodGroup;
  });

  return (
    <div className="panel">
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name or phone..."
          className="form-control search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        <div className="filter-item">
          <select
            className="form-control"
            value={bloodGroupFilter}
            onChange={(e) => setBloodGroupFilter(e.target.value)}
          >
            <option value="">All Blood Groups</option>
            {bloodGroups.map((bg) => (
              <option key={bg} value={bg}>{bg}</option>
            ))}
          </select>
        </div>

        {/* Register Patient button: patient, staff, admin only */}
        {(userRole === 'patient' || userRole === 'staff' || userRole === 'admin') && (
          <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={onAddNew}>
            + Register Patient
          </button>
        )}
      </div>

      <div className="table-container">
        {filteredPatients.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            No patients match the search criteria.
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Contact</th>
                <th>Blood Group</th>
                <th>Address</th>
                <th>Registered Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((patient) => (
                <tr key={patient._id}>
                  <td style={{ fontWeight: 600 }}>{patient.name}</td>
                  <td>{patient.age} yrs</td>
                  <td>
                    <span className={`badge ${patient.gender === 'Male' ? 'badge-info' : patient.gender === 'Female' ? 'badge-success' : 'badge-warning'}`}>
                      {patient.gender}
                    </span>
                  </td>
                  <td>{patient.phone}</td>
                  <td style={{ fontWeight: 500 }}>
                    {patient.bloodGroup ? (
                      <span className="badge badge-secondary" style={{ background: 'rgba(255,255,255,0.06)' }}>
                        {patient.bloodGroup}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-secondary)' }}>—</span>
                    )}
                  </td>
                  <td>{patient.address || <span style={{ color: 'var(--text-secondary)' }}>—</span>}</td>
                  <td>{new Date(patient.registeredDate || patient.createdAt).toLocaleDateString()}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                      <button 
                        className="btn btn-secondary btn-sm" 
                        onClick={() => onEdit(patient)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-sm" 
                        onClick={() => onDelete(patient._id)}
                      >
                        Delete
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
