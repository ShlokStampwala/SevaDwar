const express = require('express');
const {
  registerUser,
  registerNGO,
  registerVolunteer,
  login,
  adminLogin,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');

const router = express.Router();

router.post('/register/user', registerUser);
router.post('/register/ngo', registerNGO);
router.post('/register/volunteer', registerVolunteer);
router.post('/login', login);
router.post('/forgotpassword', forgotPassword);
router.post('/resetpassword', resetPassword);

// Special Admin Login Route (Secret URL)
router.post('/:adminSecret/admin-login', adminLogin);

module.exports = router;
