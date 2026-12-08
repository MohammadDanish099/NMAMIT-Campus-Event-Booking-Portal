
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    eventTitle: {
      type: String,
      required: true,
      trim: true
    },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    venue: {
      type: String,
      required: true,
      enum: [
        'Sadananda Auditorium',
        'MBA Seminar Hall 1',
        'Sowparnika Hall',
        'CS Seminar Hall',
        'Shambhavi Auditorium',
        'Phalguni Hall',
        'APJ Abdul Kalam Block Hall',
        'Central Library Discussion Room',
        'Campus Ground',
        'NET MAC Open Amphitheatre'
      ]
    },

    category: {
      type: String,
      enum: [
        'Academic',
        'Cultural',
        'Sports',
        'Technical',
        'Workshop'
      ],
      default: 'Academic',
      required: true
    },

    startTime: {
      type: Date,
      required: true
    },

    endTime: {
      type: Date,
      required: true,
      validate: {
        validator: function (value) {
          return !this.startTime || value > this.startTime;
        },
        message: 'End time must be after start time'
      }
    },

    expectedAttendees: {
      type: Number,
      required: true,
      min: 1
    },

    description: {
      type: String,
      default: ''
    },

    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING'
    },

    adminRemark: {
      type: String,
      default: ''
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Booking', bookingSchema);
