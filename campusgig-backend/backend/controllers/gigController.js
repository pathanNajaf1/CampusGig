const asyncHandler = require('express-async-handler');
const Gig = require('../models/Gig');
const Application = require('../models/Application');
const User = require('../models/User');
const createNotification = require('../utils/createNotification');

// @desc    Create a new gig
// @route   POST /api/gigs
// @access  Private (client only)
const createGig = asyncHandler(async (req, res) => {
  const { title, description, category, budget, deadline, skillsRequired, location } = req.body;

  if (!title || !description || !category || budget === undefined) {
    res.status(400);
    throw new Error('Please provide title, description, category and budget');
  }

  const gig = await Gig.create({
    client: req.user._id,
    title,
    description,
    category,
    budget,
    deadline,
    skillsRequired,
    location,
  });

  res.status(201).json({ success: true, data: gig });
});

// @desc    Get all gigs with optional filtering/search/sort
// @route   GET /api/gigs?category=&status=&search=&minBudget=&maxBudget=&sort=
// @access  Public
const getGigs = asyncHandler(async (req, res) => {
  const { category, status, search, minBudget, maxBudget, sort = 'newest', page = 1, limit = 12 } = req.query;

  const query = {};

  if (category) query.category = category;
  if (status) query.status = status;
  else query.status = { $ne: 'cancelled' }; // hide cancelled gigs by default

  if (minBudget || maxBudget) {
    query.budget = {};
    if (minBudget) query.budget.$gte = Number(minBudget);
    if (maxBudget) query.budget.$lte = Number(maxBudget);
  }

  if (search) {
    query.$text = { $search: search };
  }

  const skip = (Number(page) - 1) * Number(limit);

  // "Most applied" needs the applicant count before we can sort/paginate,
  // so it takes a different path (aggregation) than the other sort modes.
  if (sort === 'most_applied') {
    const pipeline = [
      { $match: query },
      {
        $lookup: {
          from: 'applications',
          let: { gigId: '$_id' },
          pipeline: [
            { $match: { $expr: { $and: [{ $eq: ['$gig', '$$gigId'] }, { $ne: ['$status', 'withdrawn'] }] } } },
          ],
          as: 'apps',
        },
      },
      { $addFields: { applicantCount: { $size: '$apps' } } },
      { $sort: { applicantCount: -1, createdAt: -1 } },
      { $skip: skip },
      { $limit: Number(limit) },
      { $project: { apps: 0 } },
    ];

    const [gigs, total] = await Promise.all([
      Gig.aggregate(pipeline),
      Gig.countDocuments(query),
    ]);
    await Gig.populate(gigs, { path: 'client', select: 'name university rating avatar' });

    return res.json({
      success: true,
      data: gigs,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    });
  }

  const SORT_MAP = {
    newest: { createdAt: -1 },
    budget_high: { budget: -1 },
    budget_low: { budget: 1 },
  };

  const [gigs, total] = await Promise.all([
    Gig.find(query)
      .populate('client', 'name university rating avatar')
      .sort(SORT_MAP[sort] || SORT_MAP.newest)
      .skip(skip)
      .limit(Number(limit)),
    Gig.countDocuments(query),
  ]);

  // Attach applicant counts in a single aggregation instead of N queries
  const gigIds = gigs.map((g) => g._id);
  const counts = await Application.aggregate([
    { $match: { gig: { $in: gigIds }, status: { $ne: 'withdrawn' } } },
    { $group: { _id: '$gig', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));

  const gigsWithCounts = gigs.map((g) => ({
    ...g.toObject(),
    applicantCount: countMap[g._id.toString()] || 0,
  }));

  res.json({
    success: true,
    data: gigsWithCounts,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc    Get a single gig by ID
// @route   GET /api/gigs/:id
// @access  Public
const getGigById = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id)
    .populate('client', 'name university rating avatar bio')
    .populate('assignedTo', 'name university rating avatar');

  if (!gig) {
    res.status(404);
    throw new Error('Gig not found');
  }

  const applicantCount = await Application.countDocuments({
    gig: gig._id,
    status: { $ne: 'withdrawn' },
  });

  res.json({ success: true, data: { ...gig.toObject(), applicantCount } });
});

// @desc    Update a gig
// @route   PUT /api/gigs/:id
// @access  Private (owning client only)
const updateGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);

  if (!gig) {
    res.status(404);
    throw new Error('Gig not found');
  }

  if (gig.client.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this gig');
  }

  const allowedFields = ['title', 'description', 'category', 'budget', 'deadline', 'skillsRequired', 'location', 'status'];
  const wasCompleted = gig.status === 'completed';

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) gig[field] = req.body[field];
  });

  const updatedGig = await gig.save();

  if (!wasCompleted && updatedGig.status === 'completed' && updatedGig.assignedTo) {
    await createNotification({
      recipient: updatedGig.assignedTo,
      type: 'gig_completed',
      message: `"${updatedGig.title}" was marked completed. You can now leave a review.`,
      link: `/gigs/${updatedGig._id}`,
      relatedGig: updatedGig._id,
      relatedUser: req.user._id,
    });
  }

  res.json({ success: true, data: updatedGig });
});

// @desc    Delete a gig
// @route   DELETE /api/gigs/:id
// @access  Private (owning client only)
const deleteGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);

  if (!gig) {
    res.status(404);
    throw new Error('Gig not found');
  }

  if (gig.client.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this gig');
  }

  await Application.deleteMany({ gig: gig._id });
  await gig.deleteOne();

  res.json({ success: true, message: 'Gig deleted' });
});

// @desc    Get gigs posted by the logged-in client
// @route   GET /api/gigs/my/posted
// @access  Private (client)
const getMyPostedGigs = asyncHandler(async (req, res) => {
  const gigs = await Gig.find({ client: req.user._id })
    .populate('assignedTo', 'name avatar')
    .sort({ createdAt: -1 });

  const gigIds = gigs.map((g) => g._id);
  const counts = await Application.aggregate([
    { $match: { gig: { $in: gigIds }, status: { $ne: 'withdrawn' } } },
    { $group: { _id: '$gig', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));

  const gigsWithCounts = gigs.map((g) => ({
    ...g.toObject(),
    applicantCount: countMap[g._id.toString()] || 0,
  }));

  res.json({ success: true, data: gigsWithCounts });
});

// @desc    Toggle saving/bookmarking a gig
// @route   PUT /api/gigs/:id/save
// @access  Private
const toggleSaveGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) {
    res.status(404);
    throw new Error('Gig not found');
  }

  const user = await User.findById(req.user._id);

  const alreadySaved = user.savedGigs.some((id) => id.toString() === gig._id.toString());

  if (alreadySaved) {
    user.savedGigs = user.savedGigs.filter((id) => id.toString() !== gig._id.toString());
  } else {
    user.savedGigs.push(gig._id);
  }

  await user.save();

  res.json({ success: true, data: { saved: !alreadySaved } });
});

// @desc    Get the logged-in user's saved gigs
// @route   GET /api/gigs/saved/my
// @access  Private
const getSavedGigs = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'savedGigs',
    populate: { path: 'client', select: 'name university rating avatar' },
  });

  res.json({ success: true, data: user.savedGigs });
});

module.exports = {
  createGig,
  getGigs,
  getGigById,
  updateGig,
  deleteGig,
  getMyPostedGigs,
  toggleSaveGig,
  getSavedGigs,
};
