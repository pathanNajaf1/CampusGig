const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Gig = require('../models/Gig');
const User = require('../models/User');
const createNotification = require('../utils/createNotification');

// Recalculates and stores a user's average rating
const recalculateRating = async (userId) => {
  const stats = await Review.aggregate([
    { $match: { reviewee: userId } },
    { $group: { _id: '$reviewee', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  const { average = 0, count = 0 } = stats[0] || {};

  await User.findByIdAndUpdate(userId, {
    rating: { average: Math.round(average * 10) / 10, count },
  });
};

// @desc    Leave a review for the other party on a completed gig
// @route   POST /api/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { gigId, rating, comment } = req.body;

  if (!gigId || !rating) {
    res.status(400);
    throw new Error('gigId and rating are required');
  }

  const gig = await Gig.findById(gigId);
  if (!gig) {
    res.status(404);
    throw new Error('Gig not found');
  }

  if (gig.status !== 'completed') {
    res.status(400);
    throw new Error('You can only review a gig after it is marked completed');
  }

  const isClient = gig.client.toString() === req.user._id.toString();
  const isAssignedStudent = gig.assignedTo && gig.assignedTo.toString() === req.user._id.toString();

  if (!isClient && !isAssignedStudent) {
    res.status(403);
    throw new Error('Only the client or the assigned freelancer can review this gig');
  }

  const reviewee = isClient ? gig.assignedTo : gig.client;

  const existing = await Review.findOne({ gig: gigId, reviewer: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error('You already reviewed this gig');
  }

  const review = await Review.create({
    gig: gigId,
    reviewer: req.user._id,
    reviewee,
    rating,
    comment,
  });

  await recalculateRating(reviewee);

  await createNotification({
    recipient: reviewee,
    type: 'new_review',
    message: `${req.user.name} left you a ${rating}-star review for "${gig.title}"`,
    link: `/profile`,
    relatedGig: gig._id,
    relatedUser: req.user._id,
  });

  res.status(201).json({ success: true, data: review });
});

// @desc    Get all reviews for a user
// @route   GET /api/reviews/user/:userId
// @access  Public
const getReviewsForUser = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ reviewee: req.params.userId })
    .populate('reviewer', 'name avatar')
    .populate('gig', 'title')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: reviews });
});

module.exports = { createReview, getReviewsForUser };
