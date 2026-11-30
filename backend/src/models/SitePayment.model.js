const mongoose = require('mongoose')

const sitePaymentSchema = new mongoose.Schema(
  {
    siteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Site',
      required: true,
    },
    contractorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      validate: (amount) => amount > 0,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    note: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: true },
)

module.exports = mongoose.model('SitePayment', sitePaymentSchema)
