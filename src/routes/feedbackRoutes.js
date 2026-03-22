const express = require('express');
const router = express.Router();
const { getAllFeedbacks, getFeedbackById, createFeedback, updateFeedback, deleteFeedback } = require('../controllers/feedbackController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', getAllFeedbacks);
router.get('/:id', getFeedbackById);
router.post('/', createFeedback);
router.put('/:id', updateFeedback); // Admin updating status
router.delete('/:id', deleteFeedback);

module.exports = router;
