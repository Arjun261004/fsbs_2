import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

let nextSlotId = 100;

// Get slots, optionally filter by facultyId or status
router.get('/', async (req, res) => {
  try {
    const { facultyId, status } = req.query;
    const db = await getDb();
    
    let query = 'SELECT * FROM slots';
    let params = [];
    
    if (facultyId && status) {
      query += ' WHERE facultyId = ? AND status = ?';
      params.push(facultyId, status);
    } else if (facultyId) {
      query += ' WHERE facultyId = ?';
      params.push(facultyId);
    } else if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    
    const slots = await db.all(query, params);
    res.json(slots);
  } catch (error) {
    console.error('Get slots error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create slot
router.post('/', async (req, res) => {
  try {
    const { facultyId, date, startTime, endTime, type } = req.body;
    const db = await getDb();
    
    // Generate simple ID like SL012
    const slotCount = await db.get('SELECT COUNT(*) as count FROM slots');
    nextSlotId = 100 + slotCount.count;
    const id = `SL${String(++nextSlotId).padStart(3, '0')}`;
    
    const newSlot = {
      id,
      facultyId,
      date,
      startTime,
      endTime,
      status: 'available',
      type: type || 'custom'
    };
    
    await db.run(
      'INSERT INTO slots (id, facultyId, date, startTime, endTime, status, type) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, facultyId, date, startTime, endTime, newSlot.status, newSlot.type]
    );
    
    res.status(201).json(newSlot);
  } catch (error) {
    console.error('Create slot error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete slot
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();
    
    // Check if slot exists
    const slot = await db.get('SELECT * FROM slots WHERE id = ?', [id]);
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }
    
    // Delete slot
    await db.run('DELETE FROM slots WHERE id = ?', [id]);
    
    // Also cancel any pending bookings for this slot
    await db.run('UPDATE bookings SET status = "cancelled" WHERE slotId = ? AND status = "pending"', [id]);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Delete slot error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
