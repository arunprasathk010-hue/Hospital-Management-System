const Doctor = require('../models/Doctor');

// Add Doctor
exports.addDoctor = async (req, res) => {
  try {
    const { name, specialisation, qualification, phone, email, experience, available } = req.body;
    const newDoctor = new Doctor({ name, specialisation, qualification, phone, email, experience, available });
    await newDoctor.save();
    res.status(201).json(newDoctor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get All Doctors (with optional specialisation filter)
exports.getAllDoctors = async (req, res) => {
  try {
    const filter = {};
    if (req.query.specialisation) {
      filter.specialisation = new RegExp(req.query.specialisation, 'i'); // case-insensitive regex match for specialization
    }
    const doctors = await Doctor.find(filter).sort({ createdAt: -1 });
    res.status(200).json(doctors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get One Doctor
exports.getOneDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.status(200).json(doctor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Doctor
exports.updateDoctor = async (req, res) => {
  try {
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedDoctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.status(200).json(updatedDoctor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete Doctor
exports.deleteDoctor = async (req, res) => {
  try {
    const deletedDoctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!deletedDoctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.status(200).json({ message: 'Doctor record successfully removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
