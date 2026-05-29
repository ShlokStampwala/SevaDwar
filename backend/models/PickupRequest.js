const mongoose = require('mongoose');

const pickupRequestSchema = new mongoose.Schema({
  donationType: {
    type: String,
    enum: ['FoodDonation', 'ClothDonation', 'ItemDonation'],
    required: true
  },
  donationId: {
    type: mongoose.Schema.ObjectId,
    required: true,
    refPath: 'donationType'
  },
  donorId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  ngoId: {
    type: mongoose.Schema.ObjectId,
    ref: 'NGO',
    required: true
  },
  volunteerId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Volunteer'
  },
  pickupLocation: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  ngoLocation: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  status: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'PICKED_UP', 'DELIVERED', 'COMPLETED', 'CANCELLED'],
    default: 'PENDING'
  },
  acceptedAt: { type: Date },
  pickedAt: { type: Date },
  deliveredAt: { type: Date }
}, {
  timestamps: true
});

module.exports = mongoose.model('PickupRequest', pickupRequestSchema);
