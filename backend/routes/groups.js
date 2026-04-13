const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { 
    getAllGroups, 
    getGroupById, 
    createGroup,
    joinGroup, 
    getGroupMembers, 
    removeMember,
    createSession,
    getSessionsByGroup
} = require('../controllers/groupcontroller');

// --- Middleware to verify Token ---
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // split(' ') [1] gets the token after "Bearer"
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'No token provided' });

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid or expired token' });
        req.user = user;
        next();
    });
};

// --- Group Management Routes ---

// GET /api/groups - Fetch all groups for the dashboard
router.get('/', verifyToken, getAllGroups);

// POST /api/groups/create - Create a new study group
router.post('/create', verifyToken, createGroup);

// GET /api/groups/:id - Fetch details for a specific group
router.get('/:id', verifyToken, getGroupById);


// --- Membership Logic ---

// POST /api/groups/:id/join - Join a specific group
router.post('/:id/join', verifyToken, joinGroup);

// GET /api/groups/:id/members - Get the roster for a group
router.get('/:id/members', verifyToken, getGroupMembers);

// DELETE /api/groups/:id/members/:userId - Kick a member (Leader only)
router.delete('/:id/members/:userId', verifyToken, removeMember);


// --- Session Integration ---

// POST /api/groups/sessions - Create session
router.post('/sessions', verifyToken, createSession);

// GET /api/groups/:groupId/sessions - Fetch sessions for a specific group
router.get('/:groupId/sessions', verifyToken, getSessionsByGroup);

module.exports = router;
