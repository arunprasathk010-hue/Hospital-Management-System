// Simple authentication controller for login and account recovery
// Note: In production, use proper authentication with JWT tokens and password hashing

const validUsers = [
  { id: '1', name: 'Admin User', email: 'admin@hms.com', password: 'password123', role: 'admin' },
  { id: '2', name: 'Doctor Smith', email: 'doctor@hms.com', password: 'password123', role: 'doctor' },
  { id: '3', name: 'Staff Member', email: 'staff@hms.com', password: 'password123', role: 'staff' },
];

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = validUsers.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = Buffer.from(`${user.email}:${Date.now()}`).toString('base64');
  const { password: _, ...userWithoutPassword } = user;

  res.json({
    token,
    user: userWithoutPassword,
    message: 'Login successful'
  });
};

const signUpUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }

  // basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address' });
  }

  // password strength check
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const allowedRoles = ['patient', 'doctor', 'staff'];
  const finalRole = allowedRoles.includes(role) ? role : 'patient';

  const existing = validUsers.find(u => u.email === email);
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  const newUser = {
    id: `${Date.now()}`,
    name,
    email,
    password,
    role: finalRole,
  };

  validUsers.push(newUser);

  // create token and return user (without password) so client can auto sign-in
  const token = Buffer.from(`${newUser.email}:${Date.now()}`).toString('base64');
  const { password: _, ...userWithoutPassword } = newUser;

  res.status(201).json({ token, user: userWithoutPassword, message: 'Account created and signed in' });
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required to reset password' });
  }

  const user = validUsers.find(u => u.email === email);

  if (!user) {
    return res.json({ message: 'If an account exists for this email, reset instructions were sent.' });
  }

  // For demo purposes, we only simulate the reset flow.
  res.json({ message: 'Reset link has been sent to your email address.' });
};

module.exports = {
  loginUser,
  signUpUser,
  forgotPassword,
};
