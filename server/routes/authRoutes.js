const express = require('express');
const { loginUser, signUpUser, forgotPassword } = require('../controllers/authController');

const router = express.Router();

// POST /api/auth/login
router.post('/login', loginUser);
// POST /api/auth/signup
router.post('/signup', signUpUser);
// POST /api/auth/forgot-password
router.post('/forgot-password', forgotPassword);

module.exports = router;
