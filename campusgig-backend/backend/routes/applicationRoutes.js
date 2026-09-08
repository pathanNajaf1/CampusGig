const express = require('express');
const router = express.Router();
const {
  applyToGig,
  getApplicationsForGig,
  getMyApplications,
  updateApplicationStatus,
  withdrawApplication,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('freelancer'), applyToGig);
router.get('/my', protect, authorize('freelancer'), getMyApplications);
router.get('/gig/:gigId', protect, authorize('client'), getApplicationsForGig);
router.put('/:id/status', protect, authorize('client'), updateApplicationStatus);
router.delete('/:id', protect, authorize('freelancer'), withdrawApplication);

module.exports = router;
