const router = require('express').Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

const emailValidation = body('email').isEmail().normalizeEmail();
const passwordValidation = body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters');

router.post('/signup', [emailValidation, passwordValidation], authController.signup);
router.post('/login', [emailValidation, body('password').notEmpty()], authController.login);
router.get('/me', authMiddleware, authController.me);

module.exports = router;
