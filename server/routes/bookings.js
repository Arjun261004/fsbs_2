import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

let nextBookingId = 100;

// Get bookings for a user
router.get('/', async (req, res) => {
  try {
    const { userId, role, status } = req.query;
    const db = await getDb();
    
    let query = `
      SELECT b.*, 
        s.name as studentName, s.avatar as studentAvatar,
        f.name as facultyName, f.avatar as facultyAvatar, f.department as facultyDepartment, f.designation as facultyDesignation
      FROM bookings b
      LEFT JOIN users s ON b.studentId = s.id
      LEFT JOIN users f ON b.facultyId = f.id
    `;
    let params = [];
    
    if (userId) {
      if (role === 'student') {
        query += ' WHERE b.studentId = ?';
      } else if (role === 'faculty') {
        query += ' WHERE b.facultyId = ?';
      } else {
        query += ' WHERE (b.studentId = ? OR b.facultyId = ?)';
        params.push(userId, userId);
      }
      
      if (role === 'student' || role === 'faculty') {
        params.push(userId);
      }
      
      if (status) {
        query += ' AND b.status = ?';
        params.push(status);
      }
    } else if (status) {
      query += ' WHERE b.status = ?';
      params.push(status);
    }
    
    // Order by date and time
    query += ' ORDER BY b.date DESC, b.startTime DESC';
    
    const bookings = await db.all(query, params);
    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create booking (Student action)
router.post('/', async (req, res) => {
  try {
    const { studentId, facultyId, slotId, date, startTime, endTime, reason } = req.body;
    const db = await getDb();
    
    // Validate
    const activeStudent = await db.get('SELECT * FROM users WHERE id = ? AND status = "active"', [studentId]);
    if (!activeStudent) {
      return res.status(400).json({ success: false, message: 'Your account is not active' });
    }
    
    const slot = await db.get('SELECT * FROM slots WHERE id = ? AND status = "available"', [slotId]);
    if (!slot) {
      return res.status(400).json({ success: false, message: 'Slot is no longer available' });
    }
    
    // Generate simple ID
    const bookingCount = await db.get('SELECT COUNT(*) as count FROM bookings');
    nextBookingId = 100 + bookingCount.count;
    const newBookingId = `BK${String(++nextBookingId).padStart(3, '0')}`;
    
    const newBooking = {
      id: newBookingId,
      studentId,
      facultyId,
      slotId,
      date,
      startTime,
      endTime,
      reason,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    await db.run(
      'INSERT INTO bookings (id, studentId, facultyId, slotId, date, startTime, endTime, reason, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [newBooking.id, newBooking.studentId, newBooking.facultyId, newBooking.slotId, newBooking.date, newBooking.startTime, newBooking.endTime, newBooking.reason, newBooking.status, newBooking.createdAt]
    );
    
    // Update slot status
    await db.run('UPDATE slots SET status = "pending" WHERE id = ?', [slotId]);
    
    // Create notifications
    const student = await db.get('SELECT name FROM users WHERE id = ?', [studentId]);
    const faculty = await db.get('SELECT name FROM users WHERE id = ?', [facultyId]);
    
    await db.run('INSERT INTO notifications (userId, type, title, message, createdAt) VALUES (?, ?, ?, ?, ?)', [
      facultyId, 'booking_request', 'New Booking Request', `${student.name} has requested a meeting on ${date} at ${startTime}.`, new Date().toISOString()
    ]);
    
    await db.run('INSERT INTO notifications (userId, type, title, message, createdAt) VALUES (?, ?, ?, ?, ?)', [
      studentId, 'booking_request', 'Booking Request Sent', `Your booking request with ${faculty.name} for ${date} at ${startTime} has been submitted.`, new Date().toISOString()
    ]);
    
    res.status(201).json({ success: true, booking: newBooking });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update booking status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, cancelledBy } = req.body; // status = 'confirmed', 'rejected', 'cancelled'
    const db = await getDb();
    
    const booking = await db.get('SELECT * FROM bookings WHERE id = ?', [id]);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    await db.run('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
    
    let slotStatus = 'available';
    if (status === 'confirmed') slotStatus = 'booked';
    else if (status === 'rejected' || status === 'cancelled') slotStatus = 'available';
    
    await db.run('UPDATE slots SET status = ? WHERE id = ?', [slotStatus, booking.slotId]);
    
    // Notifications
    const student = await db.get('SELECT name FROM users WHERE id = ?', [booking.studentId]);
    const faculty = await db.get('SELECT name FROM users WHERE id = ?', [booking.facultyId]);
    
    if (status === 'confirmed') {
       await db.run('INSERT INTO notifications (userId, type, title, message, createdAt) VALUES (?, ?, ?, ?, ?)', [
        booking.studentId, 'approved', 'Booking Approved!', `Your meeting with ${faculty.name} on ${booking.date} at ${booking.startTime} has been confirmed.`, new Date().toISOString()
      ]);
    } else if (status === 'rejected') {
       await db.run('INSERT INTO notifications (userId, type, title, message, createdAt) VALUES (?, ?, ?, ?, ?)', [
        booking.studentId, 'rejected', 'Booking Rejected', `${faculty.name} has declined your meeting request for ${booking.date} at ${booking.startTime}.`, new Date().toISOString()
      ]);
    } else if (status === 'cancelled') {
       const notifyUserId = cancelledBy === booking.studentId ? booking.facultyId : booking.studentId;
       const cancellerName = cancelledBy === booking.studentId ? student.name : faculty.name;
       await db.run('INSERT INTO notifications (userId, type, title, message, createdAt) VALUES (?, ?, ?, ?, ?)', [
        notifyUserId, 'cancelled', 'Booking Cancelled', `${cancellerName} has cancelled the meeting on ${booking.date} at ${booking.startTime}.`, new Date().toISOString()
      ]);
    }
    
    const updatedBooking = { ...booking, status };
    res.json(updatedBooking);
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
