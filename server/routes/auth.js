import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { userId, password } = req.body;
    const db = await getDb();
    
    const user = await db.get('SELECT * FROM users WHERE id = ? AND password = ?', [userId, password]);
    
    if (user) {
      const { password: _, ...userData } = user;
      // Parse expertise if it exists
      if (userData.expertise) {
        userData.expertise = JSON.parse(userData.expertise);
      }
      res.json(userData);
    } else {
      res.status(401).json({ error: 'Invalid User ID or Password. Please try again.' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/signup', async (req, res) => {
  try {
    const { name, userId, email, password, role } = req.body;
    const db = await getDb();
    
    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE id = ? OR email = ?', [userId, email]);
    
    if (existingUser) {
      if (existingUser.id === userId) {
        return res.status(400).json({ error: 'User ID already exists. Please choose another.' });
      }
      return res.status(400).json({ error: 'Email already registered. Please login.' });
    }

    // Default avatar generation logic (get initials)
    const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    const newUser = {
      id: userId,
      password,
      name,
      email,
      role,
      department: 'General', // Default, they can update later
      avatar: initials,
      status: 'active',
      year: role === 'student' ? '1st Year' : null,
      designation: role === 'faculty' ? 'Faculty Member' : null,
      expertise: null,
      officeRoom: null
    };

    await db.run(
      'INSERT INTO users (id, password, name, email, role, department, avatar, status, year, designation, expertise, officeRoom) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [newUser.id, newUser.password, newUser.name, newUser.email, newUser.role, newUser.department, newUser.avatar, newUser.status, newUser.year, newUser.designation, newUser.expertise, newUser.officeRoom]
    );

    const { password: _, ...userData } = newUser;
    res.status(201).json(userData);
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
