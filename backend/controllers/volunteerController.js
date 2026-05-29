const Volunteer = require('../models/Volunteer');
const PickupRequest = require('../models/PickupRequest');

// @desc    Get volunteer profile
// @route   GET /api/volunteers/profile
// @access  Private (VOLUNTEER)
exports.getVolunteerProfile = async (req, res, next) => {
  try {
    const volunteer = await Volunteer.findById(req.user.id);
    if (!volunteer) return res.status(404).json({ success: false, message: 'Volunteer not found' });
    res.status(200).json({ success: true, data: volunteer });
  } catch (error) {
    next(error);
  }
};

// @desc    Update volunteer profile
// @route   PUT /api/volunteers/profile
// @access  Private (VOLUNTEER)
exports.updateVolunteerProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = { ...req.body };

    delete fieldsToUpdate.isVerified;

    const volunteer = await Volunteer.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: volunteer });
  } catch (error) {
    next(error);
  }
};

// @desc    Get nearby pickup requests
// @route   GET /api/volunteers/pickups/nearby?lng=&lat=&distance=
// @access  Private (VOLUNTEER)
exports.getNearbyPickups = async (req, res, next) => {
  try {
    const { lng, lat, distance } = req.query; // distance in kilometers
    const radius = distance / 6378.1;

    const pickups = await PickupRequest.find({
      pickupLocation: {
        $geoWithin: { $centerSphere: [[lng, lat], radius] }
      },
      status: 'ACCEPTED' // Waiting for volunteer
    }).populate('ngoId', 'ngoName address phone').populate('donorId', 'name phone');

    res.status(200).json({ success: true, count: pickups.length, data: pickups });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept a pickup request
// @route   PUT /api/volunteers/pickups/:id/accept
// @access  Private (VOLUNTEER)
exports.acceptPickup = async (req, res, next) => {
  try {
    let pickup = await PickupRequest.findById(req.params.id);

    if (!pickup) return res.status(404).json({ success: false, message: 'Pickup request not found' });
    if (pickup.status !== 'ACCEPTED') return res.status(400).json({ success: false, message: 'Pickup is not available for volunteers' });

    pickup.volunteerId = req.user.id;
    pickup.status = 'PICKED_UP'; // Or some intermediate status like 'VOLUNTEER_ASSIGNED'
    pickup.acceptedAt = Date.now();
    await pickup.save();

    res.status(200).json({ success: true, data: pickup });
  } catch (error) {
    next(error);
  }
};
