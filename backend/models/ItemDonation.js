const mongoose = require('mongoose');

const itemDonationSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  ngoId: {
    type: mongoose.Schema.ObjectId,
    ref: 'NGO'
  },
  volunteerId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Volunteer'
  },
  category: {
    type: String, // Books, Toys, Furniture, Electronics, School kits, Medical equipment
    enum: ['Books', 'Toys', 'Furniture', 'Electronics', 'School Kits', 'Medical Equipment', 'Other'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  condition: {
    type: String,
    enum: ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'],
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    default: 1
  },
  images: {
    type: [String],
    default: []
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
  status: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'VOLUNTEER_ASSIGNED', 'PICKED_UP', 'DELIVERED', 'COMPLETED'],
    default: 'PENDING'
  }
}, {
  timestamps: true
});

itemDonationSchema.index({ pickupLocation: '2dsphere' });

module.exports = mongoose.model('ItemDonation', itemDonationSchema);
