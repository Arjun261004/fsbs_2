import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

// Get notifications for a user
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }
    
    const db = await getDb();
    const notifications = await db.all('SELECT * FROM notifications WHERE userId = ? ORDER BY id DESC', [userId]);
    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark as read
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();
    
    await db.run('UPDATE notifications SET isRead = 1 WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete notification
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = await getDb();
    
    await db.run('DELETE FROM notifications WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clear all notifications for user
router.delete('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const db = await getDb();
    
    await db.run('DELETE FROM notifications WHERE userId = ?', [userId]);
    res.json({ success: true });
  } catch (error) {
    console.error('Clear notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
