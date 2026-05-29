const mongoose = require('mongoose');

const clothDonationSchema = new mongoose.Schema({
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
    type: String, // e.g., 'Menswear', 'Womenswear', 'Kids', 'Blankets'
    required: true
  },
  size: {
    type: String, // e.g., 'S', 'M', 'L', 'XL', 'Free Size'
  },
  condition: {
    type: String,
    enum: ['New', 'Used'],
    required: true
  },
  quantity: {
    type: Number,
    required: true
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

clothDonationSchema.index({ pickupLocation: '2dsphere' });

module.exports = mongoose.model('ClothDonation', clothDonationSchema);
