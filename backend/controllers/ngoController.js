const NGO = require('../models/NGO');

// @desc    Get NGO profile
// @route   GET /api/ngos/profile
// @access  Private (NGO)
exports.getNGOProfile = async (req, res, next) => {
  try {
    const ngo = await NGO.findById(req.user.id);
    if (!ngo) return res.status(404).json({ success: false, message: 'NGO not found' });
    res.status(200).json({ success: true, data: ngo });
  } catch (error) {
    next(error);
  }
};

// @desc    Update NGO profile
// @route   PUT /api/ngos/profile
// @access  Private (NGO)
exports.updateNGOProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = { ...req.body };

    // Prevent changing verification status through this endpoint
    delete fieldsToUpdate.isVerified;
    delete fieldsToUpdate.status;

    const ngo = await NGO.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: ngo });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all verified NGOs (for public map)
// @route   GET /api/ngos
// @access  Public
exports.getNGOs = async (req, res, next) => {
  try {
    const ngos = await NGO.find({ isVerified: true });
    res.status(200).json({ success: true, count: ngos.length, data: ngos });
  } catch (error) {
    next(error);
  }
};

// @desc    Get nearby NGOs
// @route   GET /api/ngos/nearby?lng=&lat=&distance=
// @access  Public
exports.getNearbyNGOs = async (req, res, next) => {
  try {
    const { lng, lat, distance } = req.query; // distance in kilometers
    const radius = distance / 6378.1; // Convert to radians (Earth radius 6378 km)

    const ngos = await NGO.find({
      location: {
        $geoWithin: { $centerSphere: [[lng, lat], radius] }
      },
      isVerified: true
    });

    res.status(200).json({ success: true, count: ngos.length, data: ngos });
  } catch (error) {
    next(error);
  }
};
