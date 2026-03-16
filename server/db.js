import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPromise = open({
  filename: path.join(__dirname, 'database.sqlite'),
  driver: sqlite3.Database
});

export async function initDb() {
  const db = await dbPromise;

  // Create tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      department TEXT,
      avatar TEXT,
      status TEXT,
      year TEXT,
      designation TEXT,
      expertise TEXT,
      officeRoom TEXT
    );

    CREATE TABLE IF NOT EXISTS slots (
      id TEXT PRIMARY KEY,
      facultyId TEXT NOT NULL,
      date TEXT NOT NULL,
      startTime TEXT NOT NULL,
      endTime TEXT NOT NULL,
      status TEXT NOT NULL,
      type TEXT NOT NULL,
      FOREIGN KEY(facultyId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL,
      facultyId TEXT NOT NULL,
      slotId TEXT NOT NULL,
      date TEXT NOT NULL,
      startTime TEXT NOT NULL,
      endTime TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(studentId) REFERENCES users(id),
      FOREIGN KEY(facultyId) REFERENCES users(id),
      FOREIGN KEY(slotId) REFERENCES slots(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      isRead INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(userId) REFERENCES users(id)
    );
  `);

  // Check if users exist, if not, insert mock data
  const userCount = await db.get('SELECT COUNT(*) as count FROM users');
  if (userCount.count === 0) {
    console.log('Seeding database with mock data...');
    
    // Insert Users
    const users = [
      { id: 'STU001', password: 'student123', name: 'Arjun Sharma', email: 'arjun.sharma@university.edu', role: 'student', department: 'Computer Science', avatar: 'AS', status: 'active', year: '3rd Year', designation: null, expertise: null, officeRoom: null },
      { id: 'STU002', password: 'student123', name: 'Priya Patel', email: 'priya.patel@university.edu', role: 'student', department: 'Electronics', avatar: 'PP', status: 'active', year: '2nd Year', designation: null, expertise: null, officeRoom: null },
      { id: 'FAC001', password: 'faculty123', name: 'Dr. Rajesh Kumar', email: 'rajesh.kumar@university.edu', role: 'faculty', department: 'Computer Science', avatar: 'RK', status: 'active', year: null, designation: 'Professor', expertise: JSON.stringify(['Machine Learning', 'Data Science', 'AI']), officeRoom: 'CS-301' },
      { id: 'FAC002', password: 'faculty123', name: 'Dr. Ananya Singh', email: 'ananya.singh@university.edu', role: 'faculty', department: 'Electronics', avatar: 'AS', status: 'active', year: null, designation: 'Associate Professor', expertise: JSON.stringify(['VLSI Design', 'Embedded Systems', 'IoT']), officeRoom: 'EC-205' },
      { id: 'FAC003', password: 'faculty123', name: 'Dr. Michael Chen', email: 'michael.chen@university.edu', role: 'faculty', department: 'Computer Science', avatar: 'MC', status: 'active', year: null, designation: 'Assistant Professor', expertise: JSON.stringify(['Cybersecurity', 'Networks', 'Cloud Computing']), officeRoom: 'CS-102' },
      { id: 'ADM001', password: 'admin123', name: 'Admin User', email: 'admin@university.edu', role: 'admin', department: 'Administration', avatar: 'AD', status: 'active', year: null, designation: null, expertise: null, officeRoom: null }
    ];

    for (const u of users) {
      await db.run(
        'INSERT INTO users (id, password, name, email, role, department, avatar, status, year, designation, expertise, officeRoom) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [u.id, u.password, u.name, u.email, u.role, u.department, u.avatar, u.status, u.year, u.designation, u.expertise, u.officeRoom]
      );
    }

    // Insert Slots
    const d = new Date();
    const getFutureDate = (daysAhead) => {
      const tempDate = new Date();
      tempDate.setDate(tempDate.getDate() + daysAhead);
      return tempDate.toISOString().split('T')[0];
    };
    
    const slots = [
      { id: 'SL001', facultyId: 'FAC001', date: getFutureDate(1), startTime: '14:00', endTime: '14:30', status: 'available', type: 'regular' },
      { id: 'SL002', facultyId: 'FAC001', date: getFutureDate(1), startTime: '14:30', endTime: '15:00', status: 'available', type: 'regular' },
      { id: 'SL003', facultyId: 'FAC001', date: getFutureDate(1), startTime: '15:00', endTime: '15:30', status: 'booked', type: 'regular' },
      { id: 'SL004', facultyId: 'FAC001', date: getFutureDate(2), startTime: '10:00', endTime: '10:30', status: 'available', type: 'regular' },
      { id: 'SL009', facultyId: 'FAC002', date: getFutureDate(1), startTime: '09:00', endTime: '09:30', status: 'available', type: 'regular' },
      { id: 'SL011', facultyId: 'FAC002', date: getFutureDate(2), startTime: '14:00', endTime: '14:30', status: 'booked', type: 'regular' }
    ];

    for (const s of slots) {
      await db.run(
        'INSERT INTO slots (id, facultyId, date, startTime, endTime, status, type) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [s.id, s.facultyId, s.date, s.startTime, s.endTime, s.status, s.type]
      );
    }

    // Insert Bookings
    const bookings = [
      { id: 'BK001', studentId: 'STU001', facultyId: 'FAC001', slotId: 'SL003', date: getFutureDate(1), startTime: '15:00', endTime: '15:30', reason: 'Discussion on ML project topics', status: 'confirmed', createdAt: new Date().toISOString() },
      { id: 'BK002', studentId: 'STU002', facultyId: 'FAC002', slotId: 'SL011', date: getFutureDate(2), startTime: '14:00', endTime: '14:30', reason: 'Doubt clarification in VLSI Design', status: 'confirmed', createdAt: new Date().toISOString() }
    ];

    for (const b of bookings) {
      await db.run(
        'INSERT INTO bookings (id, studentId, facultyId, slotId, date, startTime, endTime, reason, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [b.id, b.studentId, b.facultyId, b.slotId, b.date, b.startTime, b.endTime, b.reason, b.status, b.createdAt]
      );
    }
    
    console.log('Mock data initialized inside database.sqlite');
  }
}

export function getDb() {
  return dbPromise;
}
