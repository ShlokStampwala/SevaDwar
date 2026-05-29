const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  donorId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  campaignId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Campaign'
  },
  ngoId: {
    type: mongoose.Schema.ObjectId,
    ref: 'NGO',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['RAZORPAY', 'MANUAL_UPI'],
    default: 'RAZORPAY'
  },
  paymentId: {
    type: String, // Razorpay payment ID or UPI UTR/Transaction ID
    required: true
  },
  orderId: {
    type: String, // Razorpay order ID (optional for manual UPI)
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILED', 'PENDING'],
    default: 'PENDING'
  },
  receiptUrl: {
    type: String // URL of the generated PDF receipt
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Transaction', transactionSchema);
