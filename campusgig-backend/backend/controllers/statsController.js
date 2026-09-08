const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Gig = require('../models/Gig');
const Application = require('../models/Application');
const Post = require('../models/Post');

// @desc    Get platform-wide stats (public) - powers the feed sidebar
// @route   GET /api/stats
// @access  Public
const getStats = asyncHandler(async (req, res) => {
  const [totalFreelancers, totalClients, openGigs, completedGigs, totalGigs, totalApplications, totalPosts] =
    await Promise.all([
      User.countDocuments({ role: 'freelancer' }),
      User.countDocuments({ role: 'client' }),
      Gig.countDocuments({ status: 'open' }),
      Gig.countDocuments({ status: 'completed' }),
      Gig.countDocuments(),
      Application.countDocuments({ status: { $ne: 'withdrawn' } }),
      Post.countDocuments(),
    ]);

  res.json({
    success: true,
    data: {
      totalFreelancers,
      totalClients,
      openGigs,
      completedGigs,
      totalGigs,
      totalApplications,
      totalPosts,
    },
  });
});

// @desc    Get the logged-in user's own activity stats (for their profile page)
// @route   GET /api/stats/me
// @access  Private
const getMyStats = asyncHandler(async (req, res) => {
  if (req.user.role === 'client') {
    const [gigsPosted, gigsCompleted, completedGigDocs] = await Promise.all([
      Gig.countDocuments({ client: req.user._id }),
      Gig.countDocuments({ client: req.user._id, status: 'completed' }),
      Gig.find({ client: req.user._id, status: 'completed' }).select('budget'),
    ]);
    const totalSpent = completedGigDocs.reduce((sum, g) => sum + g.budget, 0);

    return res.json({
      success: true,
      data: { role: 'client', gigsPosted, gigsCompleted, totalSpent },
    });
  }

  // freelancer
  const [gigsApplied, completedGigDocs] = await Promise.all([
    Application.countDocuments({ applicant: req.user._id, status: { $ne: 'withdrawn' } }),
    Gig.find({ assignedTo: req.user._id, status: 'completed' }).select('budget'),
  ]);
  const totalEarned = completedGigDocs.reduce((sum, g) => sum + g.budget, 0);

  res.json({
    success: true,
    data: {
      role: 'freelancer',
      gigsApplied,
      gigsCompleted: completedGigDocs.length,
      totalEarned,
    },
  });
});

module.exports = { getStats, getMyStats };
