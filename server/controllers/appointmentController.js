const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// Book Appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, time, reason } = req.body;

    // Verify patient and doctor exist
    const patientExists = await Patient.findById(patientId);
    if (!patientExists) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const doctorExists = await Doctor.findById(doctorId);
    if (!doctorExists) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const newAppointment = new Appointment({
      patientId,
      doctorId,
      date,
      time,
      reason,
      status: 'scheduled'
    });

    await newAppointment.save();
    
    // Populate before sending response
    const populated = await newAppointment.populate([
      { path: 'patientId', select: 'name phone' },
      { path: 'doctorId', select: 'name specialisation phone' }
    ]);

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get All Appointments
exports.getAllAppointments = async (req, res) => {
  try {
    const filter = {};
    if (req.query.doctorId) {
      filter.doctorId = req.query.doctorId;
    }
    if (req.query.patientId) {
      filter.patientId = req.query.patientId;
    }

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name phone')
      .populate('doctorId', 'name specialisation phone')
      .sort({ date: 1, time: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get One Appointment
exports.getOneAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name phone')
      .populate('doctorId', 'name specialisation phone');
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json(appointment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Appointment Status
exports.updateAppointment = async (req, res) => {
  try {
    const { status } = req.body;
    
    // Only allow updating certain status
    if (status && !['scheduled', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid appointment status' });
    }

    const updated = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('patientId', 'name phone')
      .populate('doctorId', 'name specialisation phone');

    if (!updated) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete Appointment
exports.deleteAppointment = async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json({ message: 'Appointment successfully cancelled and removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
