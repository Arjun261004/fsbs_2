import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const db = await getDb();
    
    // Total users by role
    const usersCount = await db.all('SELECT role, COUNT(*) as count FROM users GROUP BY role');
    const totalUsers = usersCount.reduce((acc, curr) => acc + curr.count, 0);
    const facultyCount = usersCount.find(u => u.role === 'faculty')?.count || 0;
    const studentCount = usersCount.find(u => u.role === 'student')?.count || 0;
    
    // Total bookings and pending
    const totalBookingsResult = await db.get('SELECT COUNT(*) as count FROM bookings');
    const pendingBookingsResult = await db.get('SELECT COUNT(*) as count FROM bookings WHERE status = "pending"');
    
    // Available slots
    const availableSlotsResult = await db.get('SELECT COUNT(*) as count FROM slots WHERE status = "available"');

    // Aggregate monthly bookings (for analytical charting)
    // Note: SQLite syntax for grouping by month
    const monthlyBookings = await db.all(`
      SELECT 
        strftime('%Y-%m', date) as month_val, 
        COUNT(*) as count 
      FROM bookings 
      GROUP BY month_val 
      ORDER BY month_val 
      LIMIT 6
    `);

    // We'll format the SQLite month to match frontend expectations (e.g. 'Jan')
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedMonthlyTrend = monthlyBookings.map(mb => {
      const dateParts = mb.month_val.split('-'); 
      const mIndex = parseInt(dateParts[1], 10) - 1;
      return { month: monthNames[mIndex], bookings: mb.count };
    });

    res.json({
      totalUsers,
      totalFaculty: facultyCount,
      totalStudents: studentCount,
      totalBookings: totalBookingsResult.count,
      pendingBookings: pendingBookingsResult.count,
      activeSlots: availableSlotsResult.count,
      monthlyTrend: formattedMonthlyTrend
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
