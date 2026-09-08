const express = require('express');
const router = express.Router();
const {
  createGig,
  getGigs,
  getGigById,
  updateGig,
  deleteGig,
  getMyPostedGigs,
  toggleSaveGig,
  getSavedGigs,
} = require('../controllers/gigController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my/posted', protect, authorize('client'), getMyPostedGigs);
router.get('/saved/my', protect, getSavedGigs);

router
  .route('/')
  .get(getGigs)
  .post(protect, authorize('client'), createGig);

router
  .route('/:id')
  .get(getGigById)
  .put(protect, authorize('client'), updateGig)
  .delete(protect, authorize('client'), deleteGig);

router.put('/:id/save', protect, toggleSaveGig);

module.exports = router;
