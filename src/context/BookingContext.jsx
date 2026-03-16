import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useNotifications } from './NotificationContext';
import { API_BASE_URL } from '../utils/api';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [allFacultyData, setAllFacultyData] = useState([]);
  const { fetchNotifications } = useNotifications();

  // Load all data on mount
  const loadData = useCallback(async () => {
    try {
      const [facultyRes, slotsRes, bookingsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/users/faculty`),
        fetch(`${API_BASE_URL}/api/slots`),
        fetch(`${API_BASE_URL}/api/bookings`)
      ]);
      
      if (facultyRes.ok) setAllFacultyData(await facultyRes.json());
      if (slotsRes.ok) setSlots(await slotsRes.json());
      if (bookingsRes.ok) setBookings(await bookingsRes.json());
    } catch (err) {
      console.error('Failed to load booking data:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Synchronous getters used by components
  const getFaculty = useCallback((id) => {
    return allFacultyData.find(u => u.id === id);
  }, [allFacultyData]);

  const getAllFaculty = useCallback(() => {
    return allFacultyData;
  }, [allFacultyData]);

  const getSlotsForFaculty = useCallback((facultyId) => {
    return slots.filter(s => s.facultyId === facultyId);
  }, [slots]);

  const getAvailableSlots = useCallback(() => {
    return slots.filter(s => s.status === 'available');
  }, [slots]);

  // Async Actions that update backend and local state
  const createSlot = useCallback(async (slotData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/slots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(slotData)
      });
      if (res.ok) {
        const newSlot = await res.json();
        setSlots(prev => [...prev, newSlot]);
        return newSlot;
      }
    } catch (err) {
      console.error(err);
    }
    return null;
  }, []);

  const deleteSlot = useCallback(async (slotId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/slots/${slotId}`, { method: 'DELETE' });
      if (res.ok) {
        setSlots(prev => prev.filter(s => s.id !== slotId));
        // Cancel any bookings locally too
        setBookings(prev => prev.map(b =>
          b.slotId === slotId && b.status === 'pending'
            ? { ...b, status: 'cancelled' }
            : b
        ));
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const validateBooking = useCallback((studentId, facultyId, slotId, date) => {
    // We already fetch slots and bookings. This client-side validaton matches server-side.
    // Check 1 booking per faculty per day
    const sameDayFaculty = bookings.filter(b =>
      b.studentId === studentId &&
      b.facultyId === facultyId &&
      b.date === date &&
      (b.status === 'pending' || b.status === 'confirmed')
    );
    if (sameDayFaculty.length >= 1) { // config: maxBookingsPerFacultyPerDay = 1
      return { valid: false, message: 'You can only book 1 slot per faculty member per day.' };
    }

    // Check weekly limit (3)
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    const weeklyBookings = bookings.filter(b =>
      b.studentId === studentId &&
      (b.status === 'pending' || b.status === 'confirmed') &&
      new Date(b.date) >= startOfWeek &&
      new Date(b.date) < endOfWeek
    );
    if (weeklyBookings.length >= 3) { // config: maxBookingsPerWeek = 3
      return { valid: false, message: 'You have reached the maximum of 3 bookings per week.' };
    }

    // Check slot availability
    const slot = slots.find(s => s.id === slotId);
    if (!slot || slot.status !== 'available') {
      return { valid: false, message: 'This slot is no longer available.' };
    }

    return { valid: true };
  }, [bookings, slots]);

  const createBooking = useCallback(async (studentId, facultyId, slotId, date, startTime, endTime, reason) => {
    const validation = validateBooking(studentId, facultyId, slotId, date);
    if (!validation.valid) return { success: false, message: validation.message };

    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, facultyId, slotId, date, startTime, endTime, reason })
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        setBookings(prev => [...prev, data.booking]);
        setSlots(prev => prev.map(s =>
          s.id === slotId ? { ...s, status: 'pending' } : s
        ));
        // Refresh notifications
        fetchNotifications();
        return { success: true, booking: data.booking };
      } else {
        return { success: false, message: data.message || data.error };
      }
    } catch (err) {
      console.error(err);
      return { success: false, message: 'Failed to create booking' };
    }
  }, [validateBooking, fetchNotifications]);

  const updateBookingStatus = useCallback(async (bookingId, status, cancelledBy = null) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, cancelledBy })
      });
      if (res.ok) {
        const updatedBooking = await res.json();
        setBookings(prev => prev.map(b => b.id === bookingId ? updatedBooking : b));
        
        // Update local slots status
        let slotStatus = 'available';
        if (status === 'confirmed') slotStatus = 'booked';
        else if (status === 'rejected' || status === 'cancelled') slotStatus = 'available';
        
        setSlots(prevSlots => prevSlots.map(s =>
          s.id === updatedBooking.slotId ? { ...s, status: slotStatus } : s
        ));
        
        fetchNotifications();
        return true;
      }
    } catch (err) {
      console.error(err);
    }
    return false;
  }, [fetchNotifications]);

  const approveBooking = useCallback((bookingId) => {
    return updateBookingStatus(bookingId, 'confirmed');
  }, [updateBookingStatus]);

  const rejectBooking = useCallback((bookingId) => {
    return updateBookingStatus(bookingId, 'rejected');
  }, [updateBookingStatus]);

  const cancelBooking = useCallback((bookingId, cancelledBy) => {
    return updateBookingStatus(bookingId, 'cancelled', cancelledBy);
  }, [updateBookingStatus]);

  const getBookingsForUser = useCallback((userId, role) => {
    if (role === 'student') return bookings.filter(b => b.studentId === userId);
    if (role === 'faculty') return bookings.filter(b => b.facultyId === userId);
    return bookings;
  }, [bookings]);

  const getPendingRequests = useCallback((facultyId) => {
    return bookings.filter(b => b.facultyId === facultyId && b.status === 'pending');
  }, [bookings]);

  return (
    <BookingContext.Provider value={{
      slots, bookings,
      getFaculty, getAllFaculty, getSlotsForFaculty, getAvailableSlots,
      createSlot, deleteSlot,
      createBooking, approveBooking, rejectBooking, cancelBooking,
      getBookingsForUser, getPendingRequests,
      validateBooking, loadData
    }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBookings must be used within BookingProvider');
  return ctx;
}
