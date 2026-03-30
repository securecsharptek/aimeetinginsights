const router = require('express').Router();
const { body } = require('express-validator');
const meetingController = require('../controllers/meetingController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.post(
  '/process',
  [body('transcript').notEmpty().withMessage('Transcript is required').isLength({ min: 10 })],
  meetingController.processMeeting
);

router.get('/', meetingController.getMeetings);
router.get('/:id', meetingController.getMeeting);

router.patch('/:id/action-items/:itemId', meetingController.updateActionItem);
router.post('/:id/chat', meetingController.chatMeeting);
router.post('/:id/suggestions/regenerate', meetingController.regenerateSuggestions);

module.exports = router;
