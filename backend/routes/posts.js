const express = require('express');
const router = express.Router();
const db = require('../db_connect');
const { verifyToken } = require('../middleware/authmiddleware');

// URL: POST /api/posts/
router.post('/', verifyToken, (req, res) => {
    const { group_id, content } = req.body;
    const user_id = req.user.id;

    if (!content || !group_id) {
        return res.status(400).json({ message: 'Missing content or group ID' });
    }

    const sql = 'INSERT INTO posts (group_id, user_id, content) VALUES (?, ?, ?)';
    db.query(sql, [group_id, user_id, content], (err) => {
        if (err) {
            console.error("SQL Error:", err.message);
            return res.status(500).json({ message: 'Database error' });
        }
        res.status(201).json({ message: 'Posted!' });
    });
});

// URL: GET /api/posts/:groupId
router.get('/:groupId', verifyToken, (req, res) => {
    const sql = `SELECT p.*, u.name AS user_name 
                 FROM posts p 
                 JOIN users u ON p.user_id = u.id 
                 WHERE p.group_id = ? 
                 ORDER BY p.created_at DESC`;
    db.query(sql, [req.params.groupId], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error fetching posts' });
        res.status(200).json(results);
    });
});

module.exports = router;
