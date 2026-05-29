const express = require('express');
const { getNGOProfile, updateNGOProfile, getNGOs, getNearbyNGOs } = require('../controllers/ngoController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getNGOs);
router.get('/nearby', getNearbyNGOs);

// Protected routes (NGO only)
router.use(protect);
router.use(authorize('NGO'));

router.route('/profile')
  .get(getNGOProfile)
  .put(updateNGOProfile);

module.exports = router;
