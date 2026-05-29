const express = require('express');
const { createClothDonation, getClothDonations, acceptClothDonation } = require('../controllers/clothDonationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getClothDonations)
  .post(protect, authorize('USER'), createClothDonation);

router.put('/:id/accept', protect, authorize('NGO'), acceptClothDonation);

module.exports = router;
