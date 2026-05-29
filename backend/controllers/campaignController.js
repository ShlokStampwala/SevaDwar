const Campaign = require('../models/Campaign');
const cloudinary = require('../config/cloudinary');

// @desc    Get all campaigns
// @route   GET /api/campaigns
// @access  Public
exports.getCampaigns = async (req, res, next) => {
  try {
    const campaigns = await Campaign.find({ status: 'ACTIVE' }).populate('ngoId', 'ngoName profileImage');
    res.status(200).json({ success: true, count: campaigns.length, data: campaigns });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single campaign
// @route   GET /api/campaigns/:id
// @access  Public
exports.getCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate('ngoId', 'ngoName profileImage description');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.status(200).json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

// @desc    Create campaign
// @route   POST /api/campaigns
// @access  Private (NGO)
exports.createCampaign = async (req, res, next) => {
  try {
    req.body.ngoId = req.user.id;
    
    // Cloudinary upload logic would ideally be middleware parsing req.files
    // Let's assume req.body.images contains URLs after upload middleware
    
    const campaign = await Campaign.create(req.body);
    res.status(201).json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

// @desc    Update campaign
// @route   PUT /api/campaigns/:id
// @access  Private (NGO)
exports.updateCampaign = async (req, res, next) => {
  try {
    let campaign = await Campaign.findById(req.params.id);

    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    // Make sure user is campaign owner
    if (campaign.ngoId.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this campaign' });
    }

    campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};
