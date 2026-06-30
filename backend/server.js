const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const { dbPromise } = require('./db');
const { requireAuth, JWT_SECRET } = require('./authMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Wait for database connection
const getDb = async () => await dbPromise;

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  try {
    const db = await getDb();
    
    // Check if user exists
    const existingUser = await db.get('SELECT id FROM users WHERE username = ?', [username]);
    if (existingUser) return res.status(409).json({ error: 'Username already taken' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, hashedPassword]
    );
    
    const token = jwt.sign({ id: result.lastID, username }, JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ token, user: { id: result.lastID, username } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, username: user.username } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Problems Routes (Protected) ---
// 1. Get all problems
app.get('/api/problems', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM problems WHERE user_id = ? ORDER BY solved_at DESC', [req.user.id]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching problems:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 2. Add a new problem
app.post('/api/problems', requireAuth, async (req, res) => {
  const { title, category, difficulty, code } = req.body;
  const user_id = req.user.id;
  
  if (!title || !category || !difficulty) {
    return res.status(400).json({ error: 'Title, category, and difficulty are required.' });
  }

  try {
    const db = await getDb();
    const result = await db.run(
      'INSERT INTO problems (user_id, title, category, difficulty, code) VALUES (?, ?, ?, ?, ?)',
      [user_id, title, category, difficulty, code || null]
    );
    res.status(201).json({ id: result.lastID, user_id, title, category, difficulty, code, message: 'Problem added successfully!' });
  } catch (error) {
    console.error('Error saving problem:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. Delete a problem
app.delete('/api/problems/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const db = await getDb();
    await db.run('DELETE FROM problems WHERE id = ? AND user_id = ?', [id, req.user.id]);
    res.json({ message: 'Problem deleted successfully!' });
  } catch (error) {
    console.error('Error deleting problem:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
