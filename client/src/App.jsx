import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import PatientList from './components/PatientList';
import PatientForm from './components/PatientForm';
import DoctorList from './components/DoctorList';
import DoctorForm from './components/DoctorForm';
import AppointmentList from './components/AppointmentList';
import AppointmentForm from './components/AppointmentForm';
import LoginPage from './components/LoginPage';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('dashboard'); // dashboard, patients, doctors, appointments
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Modals state
  const [patientModal, setPatientModal] = useState({ open: false, data: null });
  const [doctorModal, setDoctorModal] = useState({ open: false, data: null });
  const [appointmentModal, setAppointmentModal] = useState({ open: false });

  // Add toast notification helper
  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (token && storedUser) {
      setIsLoggedIn(true);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Toggle light theme (white background) when logged in
  useEffect(() => {
    if (isLoggedIn) {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [isLoggedIn]);

  // Handle login
  const handleLogin = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    setPage('dashboard');
  };

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [patientsRes, doctorsRes, appointmentsRes] = await Promise.all([
        fetch(`${API_BASE}/patients`),
        fetch(`${API_BASE}/doctors`),
        fetch(`${API_BASE}/appointments`)
      ]);

      if (!patientsRes.ok || !doctorsRes.ok || !appointmentsRes.ok) {
        throw new Error('Failed to load data from backend server');
      }

      const patientsData = await patientsRes.json();
      const doctorsData = await doctorsRes.json();
      const appointmentsData = await appointmentsRes.json();

      setPatients(patientsData);
      setDoctors(doctorsData);
      setAppointments(appointmentsData);
    } catch (error) {
      console.error('Data fetch error:', error);
      addToast('Cannot connect to the server. Check if your backend is running.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchData();
    }
  }, [isLoggedIn]);

  // Recalculate stats dynamically from arrays
  const stats = {
    patientsCount: patients.length,
    doctorsCount: doctors.length,
    doctorsActive: doctors.filter((d) => d.available).length,
    appointmentsScheduled: appointments.filter((a) => a.status === 'scheduled').length,
    appointmentsCompleted: appointments.filter((a) => a.status === 'completed').length
  };

  // Patient Actions
  const handlePatientSubmit = async (formData) => {
    const isEdit = !!patientModal.data;
    const url = isEdit 
      ? `${API_BASE}/patients/${patientModal.data._id}` 
      : `${API_BASE}/patients`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Request failed');
      }

      const savedPatient = await response.json();
      if (isEdit) {
        setPatients((prev) => prev.map((p) => (p._id === savedPatient._id ? savedPatient : p)));
        // Also refresh appointments in case patient details changed (e.g. name populating)
        fetchData();
        addToast('Patient records updated successfully', 'success');
      } else {
        setPatients((prev) => [savedPatient, ...prev]);
        addToast('Patient registered successfully', 'success');
      }
      setPatientModal({ open: false, data: null });
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handlePatientDelete = async (id) => {
    if (user?.role === 'patient') {
      addToast('Admin access is required to delete patient records.', 'danger');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this patient? All their appointments will remain but show as a deleted patient.')) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/patients/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Deletion failed');
      
      setPatients((prev) => prev.filter((p) => p._id !== id));
      // Refresh appointments to reflect deletion
      fetchData();
      addToast('Patient record deleted successfully', 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  // Doctor Actions
  const handleDoctorSubmit = async (formData) => {
    const isEdit = !!doctorModal.data;
    const url = isEdit 
      ? `${API_BASE}/doctors/${doctorModal.data._id}` 
      : `${API_BASE}/doctors`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Doctor creation/update failed');
      }

      const savedDoctor = await response.json();
      if (isEdit) {
        setDoctors((prev) => prev.map((d) => (d._id === savedDoctor._id ? savedDoctor : d)));
        fetchData(); // Refresh to update nested components
        addToast('Doctor details updated successfully', 'success');
      } else {
        setDoctors((prev) => [savedDoctor, ...prev]);
        addToast('Doctor registered successfully', 'success');
      }
      setDoctorModal({ open: false, data: null });
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleToggleDoctorAvailability = async (doctor) => {
    try {
      const response = await fetch(`${API_BASE}/doctors/${doctor._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: !doctor.available })
      });
      if (!response.ok) throw new Error('Failed to toggle availability');
      
      const updated = await response.json();
      setDoctors((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
      addToast(`Dr. ${doctor.name} is now ${!doctor.available ? 'active' : 'inactive'}`, 'info');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleDoctorDelete = async (id) => {
    if (user?.role === 'patient') {
      addToast('Admin access is required to delete doctor records.', 'danger');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this doctor record?')) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/doctors/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Deletion failed');
      
      setDoctors((prev) => prev.filter((d) => d._id !== id));
      fetchData(); // Refresh appointments
      addToast('Doctor record removed successfully', 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  // Appointment Actions
  const handleAppointmentSubmit = async (formData) => {
    try {
      const response = await fetch(`${API_BASE}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to book appointment');
      }

      const booked = await response.json();
      setAppointments((prev) => [booked, ...prev]);
      setAppointmentModal({ open: false });
      addToast('Appointment booked successfully', 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleAppointmentStatusUpdate = async (id, status) => {
    // Only admin can complete or reopen appointments
    if (user?.role !== 'admin') {
      addToast('Admin access is required to update appointment status.', 'danger');
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/appointments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (!response.ok) throw new Error('Failed to update status');

      const updated = await response.json();
      setAppointments((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));
      addToast(`Appointment status updated to ${status}`, 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  const handleAppointmentDelete = async (id) => {
    // Only admin can cancel appointments
    if (user?.role !== 'admin') {
      addToast('Admin access is required to cancel appointments.', 'danger');
      return;
    }
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/appointments/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete appointment');

      setAppointments((prev) => prev.filter((a) => a._id !== id));
      addToast('Appointment cancelled successfully', 'success');
    } catch (err) {
      addToast(err.message, 'danger');
    }
  };

  return (
    <>
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <div className="app-container">
          {/* Sidebar Navigation */}
          <aside className="sidebar">
            <div className="logo-container">
              <div className="logo-icon">H</div>
              <span className="logo-text">HMS</span>
            </div>

            <nav className="nav-links">
              <div 
                className={`nav-item ${page === 'dashboard' ? 'active' : ''}`}
                onClick={() => setPage('dashboard')}
              >
                <span className="nav-icon">📊</span>
                <span className="nav-text">Dashboard</span>
              </div>

              {/* Patients nav: visible to patient, staff, admin — NOT doctor */}
              {user?.role !== 'doctor' && (
                <div 
                  className={`nav-item ${page === 'patients' ? 'active' : ''}`}
                  onClick={() => setPage('patients')}
                >
                  <span className="nav-icon">👥</span>
                  <span className="nav-text">Patients</span>
                </div>
              )}

              {/* Doctors nav: visible to all roles */}
              <div 
                className={`nav-item ${page === 'doctors' ? 'active' : ''}`}
                onClick={() => setPage('doctors')}
              >
                <span className="nav-icon">🩺</span>
                <span className="nav-text">Doctors</span>
              </div>

              <div 
                className={`nav-item ${page === 'appointments' ? 'active' : ''}`}
                onClick={() => setPage('appointments')}
              >
                <span className="nav-icon">📅</span>
                <span className="nav-text">Appointments</span>
              </div>
            </nav>

            <div className="sidebar-footer">
              <div style={{ fontWeight: 600, marginBottom: '12px' }}>HMS {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Admin'}</div>
              <button 
                className="logout-btn"
                onClick={handleLogout}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '600',
                }}
              >
                Logout
              </button>
            </div>
          </aside>

          {/* Main Content Pane */}
          <main className="main-content">
        <header className="page-header">
          <div>
            <h1 className="page-title">
              {page === 'dashboard' && 'Dashboard Overview'}
              {page === 'patients' && 'Patient Registry'}
              {page === 'doctors' && 'Clinical Doctors'}
              {page === 'appointments' && 'Appointment Scheduler'}
            </h1>
            <p className="page-subtitle">
              {page === 'dashboard' && `Welcome back, ${user?.name || 'User'}. Here is the operational summary.`}
              {page === 'patients' && 'Manage patient files, view medical history registry, and enroll new patients.'}
              {page === 'doctors' && 'Monitor clinical doctor registers, toggle work availability states, and add new personnel.'}
              {page === 'appointments' && 'Schedule, complete, and track upcoming patient-doctor consultations.'}
            </p>
          </div>

          {page !== 'dashboard' && (
            <>
              {/* Register Patient: patient, staff, admin */}
              {page === 'patients' && (user?.role === 'patient' || user?.role === 'staff' || user?.role === 'admin') && (
                <button 
                  className="btn btn-primary"
                  onClick={() => setPatientModal({ open: true, data: null })}
                >
                  + Register Patient
                </button>
              )}
              {/* Add Doctor: all roles see the button */}
              {page === 'doctors' && (
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    if (user?.role === 'patient') {
                      addToast('Admin access is required to add doctor records.', 'danger');
                      return;
                    }
                    setDoctorModal({ open: true, data: null });
                  }}
                >
                  + Add Doctor
                </button>
              )}
              {/* Book Appointment: all roles */}
              {page === 'appointments' && (
                <button 
                  className="btn btn-primary"
                  onClick={() => setAppointmentModal({ open: true })}
                >
                  + Book Appointment
                </button>
              )}
            </>
          )}
        </header>

        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
            <p style={{ color: 'var(--text-secondary)' }}>Retrieving clinic records...</p>
          </div>
        ) : (
          <>
            {page === 'dashboard' && (
              <Dashboard 
                stats={stats} 
                recentPatients={patients} 
                recentAppointments={appointments}
                setPage={setPage}
              />
            )}

            {page === 'patients' && (
              <PatientList 
                patients={patients}
                onDelete={handlePatientDelete}
                onEdit={(patient) => {
                  if (user?.role === 'patient') {
                    addToast('Admin access is required to edit patient records.', 'danger');
                    return;
                  }
                  setPatientModal({ open: true, data: patient });
                }}
                onAddNew={() => setPatientModal({ open: true, data: null })}
                userRole={user?.role}
              />
            )}

            {page === 'doctors' && (
              <DoctorList 
                doctors={doctors}
                onDelete={handleDoctorDelete}
                onEdit={(doctor) => {
                  if (user?.role === 'patient') {
                    addToast('Admin access is required to edit doctor records.', 'danger');
                    return;
                  }
                  setDoctorModal({ open: true, data: doctor });
                }}
                onAddNew={() => {
                  if (user?.role === 'patient') {
                    addToast('Admin access is required to add doctor records.', 'danger');
                    return;
                  }
                  setDoctorModal({ open: true, data: null });
                }}
                onToggleAvailability={handleToggleDoctorAvailability}
                userRole={user?.role}
              />
            )}

            {page === 'appointments' && (
              <AppointmentList 
                appointments={appointments}
                patients={patients}
                doctors={doctors}
                onDelete={handleAppointmentDelete}
                onStatusUpdate={handleAppointmentStatusUpdate}
                onBookNew={() => setAppointmentModal({ open: true })}
                userRole={user?.role}
              />
            )}
          </>
        )}
      </main>

      {/* Patient Modal Form */}
      {patientModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{patientModal.data ? 'Edit Patient details' : 'Register New Patient'}</h2>
              <button className="modal-close" onClick={() => setPatientModal({ open: false, data: null })}>×</button>
            </div>
            <PatientForm 
              patient={patientModal.data}
              onSubmit={handlePatientSubmit}
              onCancel={() => setPatientModal({ open: false, data: null })}
            />
          </div>
        </div>
      )}

      {/* Doctor Modal Form */}
      {doctorModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{doctorModal.data ? 'Edit Doctor details' : 'Add Clinical Doctor'}</h2>
              <button className="modal-close" onClick={() => setDoctorModal({ open: false, data: null })}>×</button>
            </div>
            <DoctorForm 
              doctor={doctorModal.data}
              onSubmit={handleDoctorSubmit}
              onCancel={() => setDoctorModal({ open: false, data: null })}
            />
          </div>
        </div>
      )}

      {/* Appointment Modal Form */}
      {appointmentModal.open && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Book New Appointment</h2>
              <button className="modal-close" onClick={() => setAppointmentModal({ open: false })}>×</button>
            </div>
            <AppointmentForm 
              patients={patients}
              doctors={doctors}
              onSubmit={handleAppointmentSubmit}
              onCancel={() => setAppointmentModal({ open: false })}
            />
          </div>
        </div>
      )}

      {/* Toast Alert Popups */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            <span>
              {toast.type === 'success' && '✓'}
              {toast.type === 'danger' && '⚠'}
              {toast.type === 'info' && 'ℹ'}
            </span>
            <div>{toast.message}</div>
          </div>
        ))}
      </div>
        </div>
      )}
    </>
  );
}
