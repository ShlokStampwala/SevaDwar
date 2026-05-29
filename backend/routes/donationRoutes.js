const express = require('express');
const { createOrder, verifyPayment, submitUPIDonation } = require('../controllers/donationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('USER'));

router.post('/order', createOrder);
router.post('/verify', verifyPayment);
router.post('/manual-upi', submitUPIDonation);

module.exports = router;
