
const express = require('express');
const router = express.Router();

const {
    getCalendarEvents,
    checkAvailability,
    createBooking,
    getMyBookings,
    getAllBookings,
    reviewBooking
} = require('../controllers/bookingController');

const {
    protect,
    authorize
} = require('../middleware/authMiddleware');

// Get approved bookings for the Master Calendar
router.get('/calendar', getCalendarEvents);

// Check venue availability against pending and approved bookings
router.get('/availability', checkAvailability);

// Create a new booking request (login required)
router.post('/', protect, createBooking);

// Get bookings belonging to the logged-in user
router.get('/my', protect, getMyBookings);

// Get all booking requests (admin only)
router.get('/admin', protect, authorize('admin'), getAllBookings);

// Approve or reject a booking (admin only)
router.patch(
    '/:bookingId/review',
    protect,
    authorize('admin'),
    reviewBooking
);

module.exports = router;
