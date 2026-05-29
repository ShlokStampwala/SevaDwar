const ClothDonation = require('../models/ClothDonation');
const PickupRequest = require('../models/PickupRequest');
const NGO = require('../models/NGO');

exports.createClothDonation = async (req, res, next) => {
  try {
    req.body.donorId = req.user.id;
    const donation = await ClothDonation.create(req.body);
    res.status(201).json({ success: true, data: donation });
  } catch (error) {
    next(error);
  }
};

exports.getClothDonations = async (req, res, next) => {
  try {
    const donations = await ClothDonation.find({ status: 'PENDING' }).populate('donorId', 'name phone');
    res.status(200).json({ success: true, count: donations.length, data: donations });
  } catch (error) {
    next(error);
  }
};

exports.acceptClothDonation = async (req, res, next) => {
  try {
    let donation = await ClothDonation.findById(req.params.id);
    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found' });
    if (donation.status !== 'PENDING') return res.status(400).json({ success: false, message: 'Donation is already accepted' });

    donation.ngoId = req.user.id;
    donation.status = 'ACCEPTED';
    await donation.save();

    const ngo = await NGO.findById(req.user.id);
    const pickupRequest = await PickupRequest.create({
      donationType: 'ClothDonation',
      donationId: donation._id,
      donorId: donation.donorId,
      ngoId: ngo._id,
      pickupLocation: donation.pickupLocation,
      ngoLocation: ngo.location,
      status: 'ACCEPTED'
    });

    res.status(200).json({ success: true, data: donation, pickupRequest });
  } catch (error) {
    next(error);
  }
};
