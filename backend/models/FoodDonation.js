const mongoose = require('mongoose');

const foodDonationSchema = new mongoose.Schema({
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
  foodType: {
    type: String,
    required: [true, 'Please provide a description of the food']
  },
  quantity: {
    type: String, // e.g., "for 50 people" or "10 kg"
    required: true
  },
  vegType: {
    type: String,
    enum: ['Veg', 'Non-Veg', 'Both'],
    required: true
  },
  cookedTime: {
    type: Date,
    required: true
  },
  expiryTime: {
    type: Date,
    required: true
  },
  images: {
    type: [String],
    default: []
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  status: {
    type: String,
    enum: ['PENDING', 'ACCEPTED', 'VOLUNTEER_ASSIGNED', 'PICKED_UP', 'DELIVERED', 'COMPLETED', 'EXPIRED'],
    default: 'PENDING'
  }
}, {
  timestamps: true
});

foodDonationSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('FoodDonation', foodDonationSchema);
