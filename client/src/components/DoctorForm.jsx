import React, { useState, useEffect } from 'react';

export default function DoctorForm({ doctor, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    specialisation: '',
    qualification: '',
    phone: '',
    email: '',
    experience: '',
    available: true
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (doctor) {
      setFormData({
        name: doctor.name || '',
        specialisation: doctor.specialisation || '',
        qualification: doctor.qualification || '',
        phone: doctor.phone || '',
        email: doctor.email || '',
        experience: doctor.experience || '',
        available: doctor.available !== undefined ? doctor.available : true
      });
    } else {
      setFormData({
        name: '',
        specialisation: '',
        qualification: '',
        phone: '',
        email: '',
        experience: '',
        available: true
      });
    }
    setErrors({});
  }, [doctor]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Doctor name is required';
    if (!formData.specialisation.trim()) newErrors.specialisation = 'Specialisation is required';
    if (!formData.qualification.trim()) newErrors.qualification = 'Qualification is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (formData.experience && Number(formData.experience) < 0) {
      newErrors.experience = 'Experience cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group form-full">
        <label className="form-label">Doctor's Full Name *</label>
        <input
          type="text"
          name="name"
          className="form-control"
          placeholder="e.g. Elizabeth Blackwell"
          value={formData.name}
          onChange={handleChange}
        />
        {errors.name && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.name}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Specialisation *</label>
        <input
          type="text"
          name="specialisation"
          className="form-control"
          placeholder="e.g. Cardiology, Pediatrics, General"
          value={formData.specialisation}
          onChange={handleChange}
        />
        {errors.specialisation && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.specialisation}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Qualification / Degree *</label>
        <input
          type="text"
          name="qualification"
          className="form-control"
          placeholder="e.g. MBBS, MD, PhD"
          value={formData.qualification}
          onChange={handleChange}
        />
        {errors.qualification && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.qualification}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Email Address *</label>
        <input
          type="email"
          name="email"
          className="form-control"
          placeholder="e.g. doctor@hospital.com"
          value={formData.email}
          onChange={handleChange}
        />
        {errors.email && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.email}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Phone Number *</label>
        <input
          type="text"
          name="phone"
          className="form-control"
          placeholder="e.g. +1 555-0199"
          value={formData.phone}
          onChange={handleChange}
        />
        {errors.phone && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.phone}</span>}
      </div>

      <div className="form-group">
        <label className="form-label">Years of Experience</label>
        <input
          type="number"
          name="experience"
          className="form-control"
          placeholder="e.g. 10"
          value={formData.experience}
          onChange={handleChange}
          min="0"
        />
        {errors.experience && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{errors.experience}</span>}
      </div>

      <div className="form-group form-full" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0' }}>
        <input
          type="checkbox"
          id="available"
          name="available"
          className="form-control"
          checked={formData.available}
          onChange={handleChange}
          style={{ width: 'auto', cursor: 'pointer' }}
        />
        <label htmlFor="available" className="form-label" style={{ cursor: 'pointer', marginBottom: 0 }}>
          Currently Available for Appointments
        </label>
      </div>

      <div className="form-full" style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {doctor ? 'Save Changes' : 'Add Doctor'}
        </button>
      </div>
    </form>
  );
}
