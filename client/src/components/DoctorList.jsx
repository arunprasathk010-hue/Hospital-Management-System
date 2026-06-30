import React, { useState } from 'react';

export default function DoctorList({ doctors, onDelete, onEdit, onAddNew, onToggleAvailability, userRole }) {
  const [specialisationFilter, setSpecialisationFilter] = useState('');
  const [searchName, setSearchName] = useState('');

  // Extract unique specialisations
  const specialisations = Array.from(
    new Set(doctors.map((doc) => doc.specialisation).filter(Boolean))
  );

  // Filter doctors locally
  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSpecialisation = specialisationFilter === '' || 
      doctor.specialisation.toLowerCase() === specialisationFilter.toLowerCase();
    
    const matchesName = doctor.name.toLowerCase().includes(searchName.toLowerCase()) ||
      doctor.qualification.toLowerCase().includes(searchName.toLowerCase());

    return matchesSpecialisation && matchesName;
  });

  // Get initials for doctor avatar placeholder
  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div>
      <div className="panel" style={{ marginBottom: '2rem' }}>
        <div className="filter-bar">
          <input
            type="text"
            placeholder="Search doctors by name or degree..."
            className="form-control search-input"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />

          <div className="filter-item">
            <select
              className="form-control"
              value={specialisationFilter}
              onChange={(e) => setSpecialisationFilter(e.target.value)}
            >
              <option value="">All Specialisations</option>
              {specialisations.map((spec) => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>

          {/* Add Doctor button: visible to all roles */}
          <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={onAddNew}>
            + Add Doctor
          </button>
        </div>
      </div>

      {filteredDoctors.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          No doctors found. Register a new clinician to get started.
        </div>
      ) : (
        <div className="doctors-grid">
          {filteredDoctors.map((doctor) => (
            <div key={doctor._id} className="doctor-card">
              <div className="doctor-header">
                <div className="doctor-avatar">{getInitials(doctor.name)}</div>
                <div>
                  <h3 className="doctor-title">Dr. {doctor.name}</h3>
                  <span className="doctor-specialty">{doctor.specialisation}</span>
                </div>
              </div>

              <div className="doctor-info-item">
                <span className="doctor-info-label">Degree</span>
                <span className="doctor-info-value">{doctor.qualification}</span>
              </div>

              <div className="doctor-info-item">
                <span className="doctor-info-label">Experience</span>
                <span className="doctor-info-value">
                  {doctor.experience ? `${doctor.experience} Years` : 'N/A'}
                </span>
              </div>

              <div className="doctor-info-item">
                <span className="doctor-info-label">Contact</span>
                <span className="doctor-info-value">{doctor.phone}</span>
              </div>

              <div className="doctor-info-item">
                <span className="doctor-info-label">Email</span>
                <span className="doctor-info-value" style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                  {doctor.email}
                </span>
              </div>

              <div className="doctor-info-item" style={{ marginTop: '0.5rem', paddingTop: '0.75rem', borderTop: '1px dashed var(--border)' }}>
                <span className="doctor-info-label">Availability</span>
                <span 
                  onClick={() => onToggleAvailability(doctor)}
                  style={{ cursor: 'pointer' }}
                  title="Click to toggle availability status"
                >
                  <span className={`badge ${doctor.available ? 'badge-success' : 'badge-danger'}`}>
                    {doctor.available ? 'Active' : 'Inactive'}
                  </span>
                </span>
              </div>

              <div className="doctor-actions">
                {/* Edit/Delete: visible to all roles */}
                <button 
                  className="btn btn-secondary btn-sm" 
                  onClick={() => onEdit(doctor)}
                >
                  Edit
                </button>
                <button 
                  className="btn btn-danger btn-sm" 
                  onClick={() => onDelete(doctor._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
