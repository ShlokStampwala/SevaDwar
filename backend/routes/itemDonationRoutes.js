const express = require('express');
const { createItemDonation, getItemDonations, acceptItemDonation } = require('../controllers/itemDonationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getItemDonations)
  .post(protect, authorize('USER'), createItemDonation);

router.put('/:id/accept', protect, authorize('NGO'), acceptItemDonation);

module.exports = router;
