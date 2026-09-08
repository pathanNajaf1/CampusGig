const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gig',
      required: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    coverNote: {
      type: String,
      maxlength: 1000,
    },
    proposedBudget: {
      type: Number,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Prevent duplicate applications by the same freelancer to the same gig
applicationSchema.index({ gig: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
