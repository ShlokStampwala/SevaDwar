const express = require('express');
const { getUserProfile, updateUserProfile } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('USER'));

router.route('/profile')
  .get(getUserProfile)
  .put(updateUserProfile);

module.exports = router;
