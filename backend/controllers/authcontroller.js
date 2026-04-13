const db = require('../db_connect');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Helper to wrap db.query in a Promise (prevents hanging)
const query = (sql, params) => {
    return new Promise((resolve, reject) => {
        db.query(sql, params, (err, results) => {
            if (err) reject(err);
            else resolve(results);
        });
    });
};

// REGISTER
const register = async (req, res) => {
    try {
        const { name, email, password, reg_number, program, year_of_study } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required.' });
        }

        // Check if email exists
        const results = await query('SELECT * FROM users WHERE email = ?', [email]);
        if (results.length > 0) {
            return res.status(400).json({ message: 'Email already registered.' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const sql = `INSERT INTO users (name, email, password, reg_number, program, year_of_study)
                     VALUES (?, ?, ?, ?, ?, ?)`;
        
        await query(sql, [name, email, hashedPassword, reg_number, program, year_of_study]);

        return res.status(201).json({ message: 'Registration successful!' });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error during registration.' });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const results = await query('SELECT * FROM users WHERE email = ?', [email]);
        
        if (results.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        // Token payload including program and year
        const token = jwt.sign(
            { 
                id: user.id, 
                name: user.name, 
                email: user.email, 
                role: user.role,
                program: user.program,
                year_of_study: user.year_of_study 
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            message: 'Login successful!',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                program: user.program,
                year_of_study: user.year_of_study
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error during login.' });
    }
};

// GET PROFILE - Returns single object results[0] to prevent frontend array errors
const getProfile = async (req, res) => {
    try {
        const results = await query(
            'SELECT id, name, email, program, year_of_study, role FROM users WHERE id = ?', 
            [req.user.id]
        );

        if (results.length === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        // Return just the object so userInfo.name works immediately
        return res.status(200).json(results[0]);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error fetching profile.' });
    }
};

module.exports = { register, login, getProfile };
