const express = require('express');
const { getCampaigns, getCampaign, createCampaign, updateCampaign } = require('../controllers/campaignController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getCampaigns)
  .post(protect, authorize('NGO'), createCampaign);

router.route('/:id')
  .get(getCampaign)
  .put(protect, authorize('NGO'), updateCampaign);

module.exports = router;
