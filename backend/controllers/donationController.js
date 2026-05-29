const Razorpay = require('razorpay');
const crypto = require('crypto');
const Transaction = require('../models/Transaction');
const Campaign = require('../models/Campaign');
const NGO = require('../models/NGO');
const generateReceipt = require('../utils/pdfGenerator');
const sendEmail = require('../utils/email');
const razorpay = require('../config/razorpay');

// @desc    Create Razorpay Order
// @route   POST /api/donations/order
// @access  Private (USER)
exports.createOrder = async (req, res, next) => {
  try {
    const { amount, campaignId, ngoId } = req.body;

    const options = {
      amount: amount * 100, // Razorpay works in paise
      currency: 'INR',
      receipt: `receipt_order_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);
    
    // Check if campaign or NGO exists
    if (campaignId) {
      const campaign = await Campaign.findById(campaignId);
      if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    const ngo = await NGO.findById(ngoId);
    if (!ngo) return res.status(404).json({ success: false, message: 'NGO not found' });

    // Pre-save transaction as pending
    const transaction = await Transaction.create({
      donorId: req.user.id,
      campaignId,
      ngoId,
      amount,
      orderId: order.id,
      paymentId: 'pending',
      status: 'PENDING'
    });

    res.status(200).json({ success: true, data: order, transactionId: transaction._id });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay Payment
// @route   POST /api/donations/verify
// @access  Private (USER)
exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, transactionId } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET)
                                    .update(body.toString())
                                    .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Update transaction status
      let transaction = await Transaction.findById(transactionId).populate('ngoId', 'ngoName').populate('campaignId', 'title');
      transaction.status = 'SUCCESS';
      transaction.paymentId = razorpay_payment_id;

      // Update Campaign amount
      if (transaction.campaignId) {
        await Campaign.findByIdAndUpdate(transaction.campaignId._id, {
          $inc: { currentAmount: transaction.amount }
        });
      }

      // Generate PDF Receipt
      const receiptDetails = {
        transactionId: transaction._id,
        donorName: req.user.name,
        ngoName: transaction.ngoId.ngoName,
        campaignName: transaction.campaignId ? transaction.campaignId.title : null,
        amount: transaction.amount
      };

      try {
        const receiptUrl = await generateReceipt(receiptDetails);
        transaction.receiptUrl = receiptUrl;
        await transaction.save();

        // Send Email
        await sendEmail({
          email: req.user.email,
          subject: 'Donation Receipt - SevaDwar',
          message: `Thank you for your donation of Rs. ${transaction.amount}.`,
          html: `<p>Thank you for donating!</p><p>You can view your receipt here: <a href="${receiptUrl}">Receipt PDF</a></p>`
        });
      } catch (err) {
        console.error('Receipt/Email Error:', err);
        // Save transaction anyway if receipt fails
        await transaction.save(); 
      }

      res.status(200).json({ success: true, message: 'Payment verified', data: transaction });
    } else {
      await Transaction.findByIdAndUpdate(transactionId, { status: 'FAILED' });
      res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Submit Manual UPI Donation
// @route   POST /api/donations/manual-upi
// @access  Private (USER)
exports.submitUPIDonation = async (req, res, next) => {
  try {
    const { amount, campaignId, ngoId, upiTransactionId } = req.body;

    if (!amount || !ngoId || !upiTransactionId) {
      return res.status(400).json({ success: false, message: 'Please provide amount, ngoId, and upiTransactionId' });
    }

    const ngo = await NGO.findById(ngoId);
    if (!ngo) return res.status(404).json({ success: false, message: 'NGO not found' });

    // Create transaction directly as SUCCESS for manual UPI
    let transaction = await Transaction.create({
      donorId: req.user.id,
      campaignId,
      ngoId,
      amount,
      paymentMethod: 'MANUAL_UPI',
      paymentId: upiTransactionId, // Storing UTR / Transaction ID
      status: 'SUCCESS'
    });

    transaction = await transaction.populate('ngoId', 'ngoName');
    if (campaignId) {
      transaction = await transaction.populate('campaignId', 'title');
    }

    // Update Campaign amount
    if (campaignId) {
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { currentAmount: amount }
      });
    }

    // Generate PDF Receipt
    const receiptDetails = {
      transactionId: transaction._id,
      donorName: req.user.name,
      ngoName: transaction.ngoId.ngoName,
      campaignName: transaction.campaignId ? transaction.campaignId.title : null,
      amount: transaction.amount
    };

    try {
      const receiptUrl = await generateReceipt(receiptDetails);
      transaction.receiptUrl = receiptUrl;
      await transaction.save();

      // Send Email
      await sendEmail({
        email: req.user.email,
        subject: 'UPI Donation Receipt - SevaDwar',
        message: `Thank you for your manual UPI donation of Rs. ${transaction.amount}.`,
        html: `<p>Thank you for donating via UPI!</p><p>You can view your receipt here: <a href="${receiptUrl}">Receipt PDF</a></p>`
      });
    } catch (err) {
      console.error('Receipt/Email Error:', err);
      await transaction.save(); 
    }

    res.status(201).json({ success: true, message: 'Manual UPI Donation Recorded', data: transaction });
  } catch (error) {
    next(error);
  }
};
