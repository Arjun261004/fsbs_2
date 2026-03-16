import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

// Get all users (Admin)
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const allUsers = await db.all("SELECT id, name, email, department, avatar, role, status FROM users");
    res.json(allUsers);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all faculty
router.get('/faculty', async (req, res) => {
  try {
    const db = await getDb();
    const faculty = await db.all("SELECT id, name, email, department, avatar, designation, expertise, officeRoom FROM users WHERE role = 'faculty'");
    
    // Parse expertise
    const parsedFaculty = faculty.map(f => ({
      ...f,
      expertise: f.expertise ? JSON.parse(f.expertise) : []
    }));
    
    res.json(parsedFaculty);
  } catch (error) {
    console.error('Get faculty error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get('SELECT id, name, email, role, department, avatar, status, year, designation, expertise, officeRoom FROM users WHERE id = ?', [req.params.id]);
    
    if (user) {
      if (user.expertise) {
        user.expertise = JSON.parse(user.expertise);
      }
      res.json(user);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user details (Admin)
router.put('/:id', async (req, res) => {
  try {
    const { status, role, department } = req.body;
    const db = await getDb();
    
    // Partial update based on provided fields
    const updates = [];
    const values = [];
    if (status) {
      updates.push('status = ?');
      values.push(status);
    }
    if (role) {
      updates.push('role = ?');
      values.push(role);
    }
    if (department) {
      updates.push('department = ?');
      values.push(department);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(req.params.id);
    await db.run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
    
    res.json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
