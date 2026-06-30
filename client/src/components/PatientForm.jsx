import React, { useState, useEffect } from 'react';

export default function PatientForm({ patient, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    bloodGroup: '',
    address: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (patient) {
      setFormData({
        name: patient.name || '',
        age: patient.age || '',
        gender: patient.gender || 'Male',
        phone: patient.phone || '',
        bloodGroup: patient.bloodGroup || '',
        address: patient.address || ''
      });
    } else {
      setFormData({
        name: '',
        age: '',
        gender: 'Male',
        phone: '',
        bloodGroup: '',
        address: ''
      });
    }
    setErrors({});
  }, [patient]);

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
    if (!formData.name.trim()) newErrors.name = 'Patient name is required';
    if (!formData.age) {
      newErrors.age = 'Age is required';
    } else if (Number(formData.age) < 0) {
      newErrors.age = 'Age cannot be negative';
    }
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group form-full">
        <label className="form-label">Full Name *</label>
        <input
          type="text"
          name="name"
          className="form-control"
          placeholder="e.g. John Doe"
          value={formData.name}
          onChange={handleChange}
        />
        {errors.name && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.name}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Age (in years) *</label>
        <input
          type="number"
          name="age"
          className="form-control"
          placeholder="e.g. 35"
          value={formData.age}
          onChange={handleChange}
          min="0"
        />
        {errors.age && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.age}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Gender *</label>
        <select
          name="gender"
          className="form-control"
          value={formData.gender}
          onChange={handleChange}
        >
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        {errors.gender && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.gender}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Phone Number *</label>
        <input
          type="text"
          name="phone"
          className="form-control"
          placeholder="e.g. +1 234 567 890"
          value={formData.phone}
          onChange={handleChange}
        />
        {errors.phone && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.phone}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Blood Group</label>
        <select
          name="bloodGroup"
          className="form-control"
          value={formData.bloodGroup}
          onChange={handleChange}
        >
          <option value="">Select Blood Group</option>
          {bloodGroups.map((bg) => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
      </div>

      <div className="form-group form-full">
        <label className="form-label">Residential Address</label>
        <textarea
          name="address"
          className="form-control"
          placeholder="e.g. 123 Main St, Apartment 4B"
          value={formData.address}
          onChange={handleChange}
        />
      </div>

      <div className="form-full" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {patient ? 'Save Changes' : 'Register Patient'}
        </button>
      </div>
    </form>
  );
}
