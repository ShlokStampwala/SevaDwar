const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const cloudinary = require('../config/cloudinary');

const generateReceipt = async (transactionDetails) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument();
      let buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        
        // Upload to Cloudinary
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'raw',
            format: 'pdf',
            folder: 'sevadwar/receipts',
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result.secure_url);
          }
        );
        
        uploadStream.end(pdfData);
      });

      // PDF Content
      doc.fontSize(20).text('SevaDwar - Donation Receipt', { align: 'center' });
      doc.moveDown();
      doc.fontSize(14).text(`Transaction ID: ${transactionDetails.transactionId}`);
      doc.text(`Date: ${new Date().toLocaleDateString()}`);
      doc.moveDown();
      doc.text(`Donor Name: ${transactionDetails.donorName}`);
      doc.text(`Donated to NGO: ${transactionDetails.ngoName}`);
      if (transactionDetails.campaignName) {
        doc.text(`Campaign: ${transactionDetails.campaignName}`);
      }
      doc.moveDown();
      doc.fontSize(16).text(`Amount Donated: Rs. ${transactionDetails.amount}`);
      doc.moveDown();
      doc.fontSize(12).text('Thank you for your generous contribution!', { align: 'center' });
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = generateReceipt;
