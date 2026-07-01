const express = require('express');
const router = express.Router();
const { registerUser, loginUser, upgradePlan } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/upgrade-plan', protect, upgradePlan);

module.exports = router;
