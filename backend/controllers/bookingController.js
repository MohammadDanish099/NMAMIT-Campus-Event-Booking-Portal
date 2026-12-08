
const Booking = require('../models/Booking');

// ============================================
// GET APPROVED BOOKINGS FOR MASTER CALENDAR
// GET /api/bookings/calendar
// ============================================
exports.getCalendarEvents = async (req, res) => {
  try {
    const bookings = await Booking.find({
      status: 'APPROVED'
    })
      .populate('organizer', 'name email department')
      .select(
        'eventTitle venue startTime endTime category organizer expectedAttendees description status'
      )
      .sort({ startTime: 1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    console.error('Calendar fetch error:', err.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch approved calendar events'
    });
  }
};


// ============================================
// CHECK VENUE AVAILABILITY
// GET /api/bookings/availability
// Checks overlapping PENDING and APPROVED bookings
// ============================================
exports.checkAvailability = async (req, res) => {
  try {
    const { venue, startTime, endTime } = req.query;

    if (!venue || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Venue, start time and end time are required'
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start >= end
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid start time or end time'
      });
    }

    const conflicts = await Booking.find({
      venue,
      status: { $in: ['PENDING', 'APPROVED'] },
      startTime: { $lt: end },
      endTime: { $gt: start }
    })
      .populate('organizer', 'name email')
      .select(
        'eventTitle venue startTime endTime status organizer'
      )
      .sort({ startTime: 1 });

    return res.status(200).json({
      success: true,
      available: conflicts.length === 0,
      count: conflicts.length,
      conflicts
    });
  } catch (err) {
    console.error('Availability check error:', err.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to check venue availability'
    });
  }
};


// ============================================
// CREATE A NEW BOOKING REQUEST
// POST /api/bookings
// ============================================
exports.createBooking = async (req, res) => {
  try {
    const {
      eventTitle,
      venue,
      category,
      startTime,
      endTime,
      expectedAttendees,
      description
    } = req.body;

    if (
      !eventTitle ||
      !venue ||
      !category ||
      !startTime ||
      !endTime ||
      expectedAttendees === undefined ||
      expectedAttendees === null
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required booking fields'
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);
    const audience = Number(expectedAttendees);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid start and end times are required'
      });
    }

    if (start >= end) {
      return res.status(400).json({
        success: false,
        message: 'End time must be after start time'
      });
    }

    if (!Number.isInteger(audience) || audience < 1) {
      return res.status(400).json({
        success: false,
        message: 'Expected audience count must be a positive whole number'
      });
    }

    // Prevent conflicts with pending or approved bookings.
    const conflictingBooking = await Booking.findOne({
      venue,
      status: { $in: ['APPROVED', 'PENDING'] },
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    if (conflictingBooking) {
      return res.status(409).json({
        success: false,
        message:
          `Venue conflict! ${venue} already has a booking request or approved booking during this timeframe.`,
        conflict: {
          eventTitle: conflictingBooking.eventTitle,
          venue: conflictingBooking.venue,
          startTime: conflictingBooking.startTime,
          endTime: conflictingBooking.endTime,
          status: conflictingBooking.status
        }
      });
    }

    const booking = await Booking.create({
      eventTitle: eventTitle.trim(),
      organizer: req.user._id,
      venue,
      category,
      startTime: start,
      endTime: end,
      expectedAttendees: audience,
      description: description || '',
      status: 'PENDING'
    });

    return res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking request submitted for approval.'
    });
  } catch (err) {
    console.error('Create booking error:', err.message);

    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create booking'
    });
  }
};


// ============================================
// GET BOOKINGS FOR THE LOGGED-IN USER
// GET /api/bookings/my
// ============================================
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      organizer: req.user._id
    })
      .populate('organizer', 'name email department')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    console.error('My bookings error:', err.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch your bookings'
    });
  }
};


// ============================================
// GET ALL BOOKINGS (ADMIN ONLY)
// GET /api/bookings/admin
// ============================================
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('organizer', 'name email department')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    console.error('Admin bookings error:', err.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch booking requests'
    });
  }
};


// ============================================
// APPROVE OR REJECT A BOOKING (ADMIN ONLY)
// PATCH /api/bookings/:bookingId/review
// ============================================
exports.reviewBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status, adminRemark } = req.body;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be APPROVED or REJECTED'
      });
    }

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.status !== 'PENDING') {
      return res.status(409).json({
        success: false,
        message: `This booking has already been reviewed: ${booking.status}`
      });
    }

    // When approving, check for overlapping approved bookings.
    if (status === 'APPROVED') {
      const conflictingBooking = await Booking.findOne({
        _id: { $ne: booking._id },
        venue: booking.venue,
        status: 'APPROVED',
        startTime: { $lt: booking.endTime },
        endTime: { $gt: booking.startTime }
      });

      if (conflictingBooking) {
        return res.status(409).json({
          success: false,
          message:
            'Cannot approve: another approved booking conflicts with this venue and time.'
        });
      }
    }

    booking.status = status;
    booking.adminRemark =
      typeof adminRemark === 'string' ? adminRemark : '';
    booking.reviewedBy = req.user._id;

    await booking.save();

    return res.status(200).json({
      success: true,
      data: booking,
      message: `Booking marked as ${status}`
    });
  } catch (err) {
    console.error('Review booking error:', err.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to review booking'
    });
  }
};
