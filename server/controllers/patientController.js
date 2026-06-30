const Patient = require('../models/Patient');

// Add Patient
exports.addPatient = async (req, res) => {
  try {
    const { name, age, gender, phone, bloodGroup, address } = req.body;
    const newPatient = new Patient({ name, age, gender, phone, bloodGroup, address });
    await newPatient.save();
    res.status(201).json(newPatient);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Get All Patients (with optional bloodGroup filter)
exports.getAllPatients = async (req, res) => {
  try {
    const filter = {};
    if (req.query.bloodGroup) {
      filter.bloodGroup = req.query.bloodGroup;
    }
    const patients = await Patient.find(filter).sort({ registeredDate: -1 });
    res.status(200).json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get One Patient
exports.getOnePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(200).json(patient);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Patient
exports.updatePatient = async (req, res) => {
  try {
    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedPatient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(200).json(updatedPatient);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Delete Patient
exports.deletePatient = async (req, res) => {
  try {
    const deletedPatient = await Patient.findByIdAndDelete(req.params.id);
    if (!deletedPatient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(200).json({ message: 'Patient record successfully removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
