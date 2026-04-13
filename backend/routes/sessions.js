const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');

// Ensure this path matches your lowercase filename exactly
const { createSession, getSessionsByGroup } = require('../controllers/groupcontroller');

/**
 * @route   POST /api/sessions
 * @desc    Create a new study session
 * @access  Private (Group Leader only)
 */
router.post('/', verifyToken, createSession);

/**
 * @route   GET /api/sessions/group/:groupId
 * @desc    Get all sessions for a specific group
 * @access  Private
 */
router.get('/group/:groupId', verifyToken, getSessionsByGroup);

module.exports = router;
