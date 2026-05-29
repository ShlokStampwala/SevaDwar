const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a campaign title'],
    trim: true,
    maxlength: [100, 'Title can not be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description can not be more than 1000 characters']
  },
  goalAmount: {
    type: Number,
    required: [true, 'Please add a goal amount']
  },
  currentAmount: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: [
      'Food Donation',
      'Education',
      'Medical Help',
      'Cloth Distribution',
      'Disaster Relief',
      'Child Care',
      'Environment',
      'Animal Welfare',
      'Women Empowerment',
      'Old Age Support'
    ]
  },
  images: {
    type: [String],
    default: []
  },
  ngoId: {
    type: mongoose.Schema.ObjectId,
    ref: 'NGO',
    required: true
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'COMPLETED', 'PAUSED'],
    default: 'ACTIVE'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Campaign', campaignSchema);
