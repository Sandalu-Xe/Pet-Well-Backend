const express = require('express');
const router = express.Router();
const { registerAdmin, loginAdmin, logoutAdmin, getAdminProfile } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/register', registerAdmin);
router.post('/login', loginAdmin);
router.post('/logout', verifyToken, logoutAdmin);
router.get('/me', verifyToken, getAdminProfile);

module.exports = router;
