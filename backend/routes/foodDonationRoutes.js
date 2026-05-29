const express = require('express');
const { createFoodDonation, getFoodDonations, acceptFoodDonation } = require('../controllers/foodDonationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getFoodDonations)
  .post(protect, authorize('USER'), createFoodDonation);

router.put('/:id/accept', protect, authorize('NGO'), acceptFoodDonation);

module.exports = router;
