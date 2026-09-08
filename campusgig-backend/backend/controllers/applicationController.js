const asyncHandler = require('express-async-handler');
const Application = require('../models/Application');
const Gig = require('../models/Gig');
const createNotification = require('../utils/createNotification');

// @desc    Apply to a gig
// @route   POST /api/applications
// @access  Private (freelancer only)
const applyToGig = asyncHandler(async (req, res) => {
  const { gigId, coverNote, proposedBudget } = req.body;

  if (!gigId) {
    res.status(400);
    throw new Error('gigId is required');
  }

  const gig = await Gig.findById(gigId);
  if (!gig) {
    res.status(404);
    throw new Error('Gig not found');
  }

  if (gig.status !== 'open') {
    res.status(400);
    throw new Error('This gig is no longer accepting applications');
  }

  if (gig.client.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot apply to your own gig');
  }

  const existing = await Application.findOne({ gig: gigId, applicant: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error('You have already applied to this gig');
  }

  const application = await Application.create({
    gig: gigId,
    applicant: req.user._id,
    coverNote,
    proposedBudget,
  });

  await createNotification({
    recipient: gig.client,
    type: 'new_application',
    message: `${req.user.name} applied to your gig "${gig.title}"`,
    link: `/gigs/${gig._id}/applications`,
    relatedGig: gig._id,
    relatedUser: req.user._id,
  });

  res.status(201).json({ success: true, data: application });
});

// @desc    Get applications for a specific gig (owning client only)
// @route   GET /api/applications/gig/:gigId
// @access  Private (client)
const getApplicationsForGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.gigId);

  if (!gig) {
    res.status(404);
    throw new Error('Gig not found');
  }

  if (gig.client.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view these applications');
  }

  const applications = await Application.find({ gig: req.params.gigId })
    .populate('applicant', 'name university skills rating avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: applications });
});

// @desc    Get logged-in freelancer's applications
// @route   GET /api/applications/my
// @access  Private (freelancer)
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user._id })
    .populate({
      path: 'gig',
      select: 'title budget status category client',
      populate: { path: 'client', select: 'name university' },
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: applications });
});

// @desc    Accept or reject an application
// @route   PUT /api/applications/:id/status
// @access  Private (owning client only)
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'accepted' | 'rejected'

  if (!['accepted', 'rejected'].includes(status)) {
    res.status(400);
    throw new Error("Status must be 'accepted' or 'rejected'");
  }

  const application = await Application.findById(req.params.id).populate('gig');

  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  const gig = application.gig;

  if (gig.client.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this application');
  }

  if (application.status !== 'pending') {
    res.status(400);
    throw new Error('This application has already been decided');
  }

  application.status = status;
  await application.save();

  if (status === 'accepted') {
    gig.status = 'in-progress';
    gig.assignedTo = application.applicant;
    await gig.save();

    // Auto-reject all other pending applications for this gig
    await Application.updateMany(
      { gig: gig._id, _id: { $ne: application._id }, status: 'pending' },
      { status: 'rejected' }
    );
  }

  await createNotification({
    recipient: application.applicant,
    type: status === 'accepted' ? 'application_accepted' : 'application_rejected',
    message: `Your application for "${gig.title}" was ${status}`,
    link: `/gigs/${gig._id}`,
    relatedGig: gig._id,
    relatedUser: req.user._id,
  });

  res.json({ success: true, data: application });
});

// @desc    Withdraw an application
// @route   DELETE /api/applications/:id
// @access  Private (applicant only)
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);

  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }

  if (application.applicant.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to withdraw this application');
  }

  application.status = 'withdrawn';
  await application.save();

  res.json({ success: true, message: 'Application withdrawn' });
});

module.exports = {
  applyToGig,
  getApplicationsForGig,
  getMyApplications,
  updateApplicationStatus,
  withdrawApplication,
};
