const mongoose = require('mongoose')

const siteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    contractorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    location: { type: String, trim: true, maxlength: 150, default: '' },
    clientName: { type: String, trim: true, maxlength: 80, default: '' },
    agreedAmount: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active',
    },
    note: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: true },
)

siteSchema.index(
  { contractorId: 1, name: 1 },
  {
    unique: true,
    collation: { locale: 'en', strength: 2 },
  },
)

module.exports = mongoose.model('Site', siteSchema)
