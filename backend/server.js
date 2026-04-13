const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db_connect'); 

const app = express();

app.use(cors());
app.use(express.json()); 

// 1. Route Imports 
const authRoutes    = require('./routes/auth');
const groupRoutes   = require('./routes/groups');
const adminRoutes   = require('./routes/admin');
const postRoutes    = require('./routes/posts'); // Added Post Routes

// 2. Route Definitions
app.use('/api/auth',     authRoutes);
app.use('/api/groups',   groupRoutes); 
app.use('/api/admin',    adminRoutes); 
app.use('/api/posts',    postRoutes);    // Mounted Post Routes at /api/posts

app.get('/', (req, res) => {
    res.json({ message: 'Study Group Finder API is running!' });
});

// 3. Global Error Handling
app.use((err, req, res, next) => {
    console.error("Server Error:", err.stack);
    res.status(500).json({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

db.query('SELECT 1', (err) => {
    if (err) {
        console.error('Database connection failed:', err.message);
    } else {
        console.log('Connected to MySQL Database');
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
});
