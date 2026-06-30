import React, { useState, useEffect } from 'react';

export default function AppointmentForm({ patients, doctors, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    date: '',
    time: '09:00 AM',
    reason: ''
  });

  const [errors, setErrors] = useState({});

  // Filter only active/available doctors for booking
  const availableDoctors = doctors.filter((doc) => doc.available);

  // Set default values if list is loaded
  useEffect(() => {
    if (patients.length > 0 && !formData.patientId) {
      setFormData((prev) => ({ ...prev, patientId: patients[0]._id }));
    }
    if (availableDoctors.length > 0 && !formData.doctorId) {
      setFormData((prev) => ({ ...prev, doctorId: availableDoctors[0]._id }));
    }
  }, [patients, doctors]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    // Clear error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.patientId) newErrors.patientId = 'Please select a patient';
    if (!formData.doctorId) newErrors.doctorId = 'Please select a doctor';
    if (!formData.date) newErrors.date = 'Appointment date is required';
    if (!formData.time) newErrors.time = 'Time slot is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '12:30 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
    '04:00 PM', '04:30 PM', '05:00 PM'
  ];

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group form-full">
        <label className="form-label">Select Patient *</label>
        {patients.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No registered patients found. Please register a patient first.
          </div>
        ) : (
          <select
            name="patientId"
            className="form-control"
            value={formData.patientId}
            onChange={handleChange}
          >
            <option value="">-- Choose Patient --</option>
            {patients.map((pat) => (
              <option key={pat._id} value={pat._id}>
                {pat.name} (Age: {pat.age}, Ph: {pat.phone})
              </option>
            ))}
          </select>
        )}
        {errors.patientId && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.patientId}</span>}
      </div>

      <div className="form-group form-full">
        <label className="form-label">Select Doctor *</label>
        {availableDoctors.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No available doctors found. Please ensure at least one doctor is marked active/available.
          </div>
        ) : (
          <select
            name="doctorId"
            className="form-control"
            value={formData.doctorId}
            onChange={handleChange}
          >
            <option value="">-- Choose Doctor --</option>
            {availableDoctors.map((doc) => (
              <option key={doc._id} value={doc._id}>
                Dr. {doc.name} ({doc.specialisation} | {doc.qualification})
              </option>
            ))}
          </select>
        )}
        {errors.doctorId && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.doctorId}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Appointment Date *</label>
        <input
          type="date"
          name="date"
          className="form-control"
          value={formData.date}
          onChange={handleChange}
          min={new Date().toISOString().split('T')[0]} // Cannot book past dates
        />
        {errors.date && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.date}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Preferred Time Slot *</label>
        <select
          name="time"
          className="form-control"
          value={formData.time}
          onChange={handleChange}
        >
          {timeSlots.map((slot) => (
            <option key={slot} value={slot}>{slot}</option>
          ))}
        </select>
        {errors.time && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.time}</span>}
      </div>

      <div className="form-group form-full">
        <label className="form-label">Reason for Appointment</label>
        <textarea
          name="reason"
          className="form-control"
          placeholder="e.g. Routine checkup, cardiovascular consultation, post-surgery review"
          value={formData.reason}
          onChange={handleChange}
        />
      </div>

      <div className="form-full" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={patients.length === 0 || availableDoctors.length === 0}
        >
          Book Appointment
        </button>
      </div>
    </form>
  );
}
