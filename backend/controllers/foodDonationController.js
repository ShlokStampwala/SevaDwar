const FoodDonation = require('../models/FoodDonation');
const PickupRequest = require('../models/PickupRequest');
const NGO = require('../models/NGO');

// @desc    Create food donation
// @route   POST /api/food-donations
// @access  Private (USER)
exports.createFoodDonation = async (req, res, next) => {
  try {
    req.body.donorId = req.user.id;
    // Assuming images are handled by upload middleware
    const donation = await FoodDonation.create(req.body);
    res.status(201).json({ success: true, data: donation });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all active food donations
// @route   GET /api/food-donations
// @access  Public
exports.getFoodDonations = async (req, res, next) => {
  try {
    const donations = await FoodDonation.find({ status: 'PENDING' }).populate('donorId', 'name phone');
    res.status(200).json({ success: true, count: donations.length, data: donations });
  } catch (error) {
    next(error);
  }
};

// @desc    NGO accepts a food donation
// @route   PUT /api/food-donations/:id/accept
// @access  Private (NGO)
exports.acceptFoodDonation = async (req, res, next) => {
  try {
    let donation = await FoodDonation.findById(req.params.id);
    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found' });
    if (donation.status !== 'PENDING') return res.status(400).json({ success: false, message: 'Donation is already accepted or completed' });

    donation.ngoId = req.user.id;
    donation.status = 'ACCEPTED';
    await donation.save();

    const ngo = await NGO.findById(req.user.id);

    // Create a Pickup Request for volunteers
    const pickupRequest = await PickupRequest.create({
      donationType: 'FoodDonation',
      donationId: donation._id,
      donorId: donation.donorId,
      ngoId: ngo._id,
      pickupLocation: donation.location,
      ngoLocation: ngo.location,
      status: 'ACCEPTED' // Ready for volunteer
    });

    res.status(200).json({ success: true, data: donation, pickupRequest });
  } catch (error) {
    next(error);
  }
};
