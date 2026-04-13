const db = require('../db_connect');

// 1. FETCH ALL GROUPS
const getAllGroups = (req, res) => {
    const { course, faculty, title } = req.query;
    
    let sql = `SELECT g.*, u.name AS leader_name,
               (SELECT COUNT(*) FROM group_members gm WHERE gm.group_id = g.id) AS member_count
               FROM \`groups\` g
               LEFT JOIN users u ON g.leader_id = u.id 
               WHERE 1=1`;
               
    const params = [];
    
    if (course) { 
        sql += ' AND (g.course_code LIKE ? OR g.course_name LIKE ?)'; 
        params.push(`%${course}%`, `%${course}%`); 
    }
    if (faculty) { 
        sql += ' AND g.faculty LIKE ?'; 
        params.push(`%${faculty}%`); 
    }
    if (title) { 
        sql += ' AND g.name LIKE ?';   
        params.push(`%${title}%`); 
    }
    
    sql += ' ORDER BY g.created_at DESC';

    db.query(sql, params, (err, results) => {
        if (err) {
            console.error("SQL Error (getAllGroups):", err.message);
            return res.status(500).json({ message: 'Error fetching groups.' });
        }
        return res.status(200).json(results);
    });
};

// 2. FETCH SINGLE GROUP BY ID
const getGroupById = (req, res) => {
    const { id } = req.params;
    const sql = `SELECT g.*, u.name AS leader_name,
                 (SELECT COUNT(*) FROM group_members gm WHERE gm.group_id = g.id) AS member_count
                 FROM \`groups\` g 
                 LEFT JOIN users u ON g.leader_id = u.id 
                 WHERE g.id = ?`;
                 
    db.query(sql, [id], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error fetching group.' });
        if (results.length === 0) return res.status(404).json({ message: 'Group not found.' });
        return res.status(200).json(results[0]);
    });
};

// 3. CREATE NEW GROUP
const createGroup = (req, res) => {
    const { name, course_code, course_name, description } = req.body;
    const leader_id = req.user.id;

    if (!name || !course_code) {
        return res.status(400).json({ message: 'Group name and course code are required.' });
    }

    const sql = `INSERT INTO \`groups\` (name, course_code, course_name, description, leader_id)
                 VALUES (?, ?, ?, ?, ?)`;
    
    db.query(sql, [name, course_code, course_name, description, leader_id], (err, result) => {
        if (err) return res.status(500).json({ message: `Database Error: ${err.message}` });

        const newGroupId = result.insertId;
        db.query('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)', [newGroupId, leader_id], () => {
            res.status(201).json({ message: 'Group created!', groupId: newGroupId });
        });
    });
};

// 4. CREATE SESSION
const createSession = (req, res) => {
    let { group_id, date, time, location, description } = req.body;
    const userId = req.user.id;

    db.query('SELECT leader_id FROM `groups` WHERE id = ?', [group_id], (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ message: 'Group not found.' });
        if (results[0].leader_id !== userId) {
            return res.status(403).json({ message: 'Only the leader can schedule sessions.' });
        }

        const sql = `INSERT INTO study_sessions (group_id, date, time, location, description) VALUES (?, ?, ?, ?, ?)`;
        db.query(sql, [group_id, date, time, location || null, description || null], (insertErr) => {
            if (insertErr) return res.status(500).json({ message: 'DB Error.' });
            return res.status(201).json({ message: 'Session scheduled!' });
        });
    });
};

// 5. FETCH SESSIONS BY GROUP
const getSessionsByGroup = (req, res) => {
    const { groupId } = req.params;
    const sql = 'SELECT * FROM study_sessions WHERE group_id = ? ORDER BY date ASC, time ASC';
    db.query(sql, [groupId], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error fetching sessions.' });
        return res.status(200).json(results);
    });
};

// 6. JOIN A GROUP
const joinGroup = (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    db.query('SELECT * FROM group_members WHERE group_id = ? AND user_id = ?', [id, userId], (err, results) => {
        if (results && results.length > 0) return res.status(400).json({ message: 'Already a member.' });
        db.query('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)', [id, userId], (err) => {
            if (err) return res.status(500).json({ message: 'Error joining.' });
            return res.status(200).json({ message: 'Joined successfully!' });
        });
    });
};

// 7. GET GROUP MEMBERS
const getGroupMembers = (req, res) => {
    const { id } = req.params;
    const sql = `SELECT u.id, u.name, u.email, u.program, gm.joined_at
                 FROM group_members gm JOIN users u ON gm.user_id = u.id WHERE gm.group_id = ?`;
    db.query(sql, [id], (err, results) => {
        if (err) return res.status(500).json({ message: 'Error.' });
        return res.status(200).json(results);
    });
};

// 8. REMOVE MEMBER
const removeMember = (req, res) => {
    const { id, userId } = req.params;
    const leaderId = req.user.id;
    db.query('SELECT leader_id FROM `groups` WHERE id = ?', [id], (err, results) => {
        if (!results || results.length === 0) return res.status(404).json({ message: 'Group not found.' });
        if (results[0].leader_id !== leaderId) return res.status(403).json({ message: 'Leader only.' });
        db.query('DELETE FROM group_members WHERE group_id = ? AND user_id = ?', [id, userId], () => {
            return res.status(200).json({ message: 'Member removed.' });
        });
    });
};

// 9. DISCUSSION POSTS (ANNOUNCEMENTS)
// Fixed to match your table columns: group_id, user_id, content
const createPost = (req, res) => {
    const { group_id, content } = req.body;
    const user_id = req.user.id; 

    if (!content) return res.status(400).json({ message: 'Announcement content is required.' });

    const sql = 'INSERT INTO posts (group_id, user_id, content) VALUES (?, ?, ?)';
    db.query(sql, [group_id, user_id, content], (err, result) => {
        if (err) {
            console.error("Post Creation Error:", err.message);
            return res.status(500).json({ message: 'Failed to post announcement.' });
        }
        return res.status(201).json({ message: 'Announcement shared!', postId: result.insertId });
    });
};

// Fetches announcements and joins with users to show the author's name
const getGroupPosts = (req, res) => {
    const { groupId } = req.params;
    const sql = `SELECT p.*, u.name AS user_name 
                 FROM posts p 
                 JOIN users u ON p.user_id = u.id 
                 WHERE p.group_id = ? 
                 ORDER BY p.created_at DESC`;
    db.query(sql, [groupId], (err, results) => {
        if (err) {
            console.error("Fetch Posts Error:", err.message);
            return res.status(500).json({ message: 'Error fetching announcements.' });
        }
        return res.status(200).json(results);
    });
};

module.exports = { 
    getAllGroups, getGroupById, createGroup, joinGroup, 
    getGroupMembers, removeMember, createSession, 
    getSessionsByGroup, createPost, getGroupPosts 
};
