const express = require('express');
const router = express.Router();
const db = require('../db_connect');
const { verifyAdmin } = require('../middleware/authmiddleware');

/**
 * GET /api/admin/stats
 * Fetches data for the Admin Dashboard (Users, Groups, and Sessions)
 */
router.get('/stats', verifyAdmin, (req, res) => {
    const stats = {};

    // 1. Fetch Users
    db.query('SELECT id, name, email, role FROM users', (err, users) => {
        if (err) return res.status(500).json({ message: 'Error fetching users.' });
        stats.users = users;
        stats.totalUsers = users.length;

        // 2. Fetch Groups
        db.query('SELECT id, name, course_code FROM `groups`', (err, groups) => {
            if (err) return res.status(500).json({ message: 'Error fetching groups.' });
            stats.groups = groups;
            stats.totalGroups = groups.length;

            // 3. Fetch Sessions (JOIN with groups to get the name)
            // Added backticks around groups to ensure compatibility
            const sessionSql = `
                SELECT s.id, s.date, s.time, s.location, g.name AS group_name 
                FROM study_sessions s 
                LEFT JOIN \`groups\` g ON s.group_id = g.id 
                ORDER BY s.date ASC`;
            
            db.query(sessionSql, (err, sessions) => {
                if (err) return res.status(500).json({ message: 'Error fetching sessions.' });
                stats.sessions = sessions;
                stats.plannedSessions = sessions.length;
                return res.status(200).json(stats);
            });
        });
    });
});

/**
 * DELETE /api/admin/groups/:id
 * Force deletes a group and all its related data (members, sessions, and posts)
 */
router.delete('/groups/:id', verifyAdmin, (req, res) => {
    const groupId = req.params.id;

    // Step 1: Delete related announcements (posts) first
    db.query('DELETE FROM posts WHERE group_id = ?', [groupId], (err) => {
        if (err) return res.status(500).json({ message: 'Failed to clear group announcements.' });

        // Step 2: Delete related sessions
        db.query('DELETE FROM study_sessions WHERE group_id = ?', [groupId], (err) => {
            if (err) return res.status(500).json({ message: 'Failed to clear sessions.' });

            // Step 3: Delete related members
            db.query('DELETE FROM group_members WHERE group_id = ?', [groupId], (err) => {
                if (err) return res.status(500).json({ message: 'Failed to clear members.' });

                // Step 4: Finally delete the group itself
                db.query('DELETE FROM `groups` WHERE id = ?', [groupId], (err) => {
                    if (err) return res.status(500).json({ message: 'Failed to delete group.' });
                    return res.status(200).json({ message: 'Group and all its data fully deleted.' });
                });
            });
        });
    });
});

module.exports = router;
