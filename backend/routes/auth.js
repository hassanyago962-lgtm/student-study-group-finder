const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/authcontroller');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT (needed for the /me route)
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    
    // FIX: Properly extract the token part after "Bearer"
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            console.log("JWT Verification Error:", err.message);
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// Debug Middleware: Prints path and body to your terminal
router.use((req, res, next) => {
    console.log('--- Incoming Request to Auth Router ---');
    console.log('Path:', req.path); 
    console.log('Body:', req.body); 
    next();
});

// Routes
router.post('/register', register);
router.post('/login', login);

// New Route: Fetches the logged-in user's details
// URL will be: http://localhost:5000/api/auth/me
router.get('/me', authenticateToken, getProfile);

module.exports = router;
