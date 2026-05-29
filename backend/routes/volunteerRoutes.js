const express = require('express');
const { getVolunteerProfile, updateVolunteerProfile, getNearbyPickups, acceptPickup } = require('../controllers/volunteerController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('VOLUNTEER'));

router.route('/profile')
  .get(getVolunteerProfile)
  .put(updateVolunteerProfile);

router.get('/pickups/nearby', getNearbyPickups);
router.put('/pickups/:id/accept', acceptPickup);

module.exports = router;
