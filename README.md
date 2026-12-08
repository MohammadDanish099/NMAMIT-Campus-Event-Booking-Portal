
# NMAMIT Campus Event & Location Booking Portal

A full-stack web application designed to simplify campus event management and venue reservations at NMAMIT through centralized booking, real-time availability checking, and role-based access control.

---

##  Project Overview

The **NMAMIT Campus Event & Location Booking Portal** provides a centralized platform for students and faculty to reserve campus venues and manage event schedules.

The application allows users to register, log in, submit venue booking requests, check time-slot availability, and view approved events through a shared calendar. Administrators can review booking requests and manage their approval status.

The system aims to minimize scheduling conflicts, reduce manual coordination, and improve transparency in campus venue management.

## Key Features

- **User Authentication:** Secure registration and login using official `@nmamit.in` email addresses.
- **Role-Based Access Control:** Separate access and functionality for students, faculty, and administrators.
- **Venue Booking:** Submit event details and reserve available campus locations.
- **Real-Time Availability Checking:** Check venue availability and identify overlapping booking requests through backend validation.
- **Booking Management:** View personal reservations and track booking status.
- **Admin Approval System:** Allow authorized administrators to approve or reject booking requests.
- **Shared Event Calendar:** Display approved campus events in a centralized calendar.
- **MongoDB Integration:** Store user accounts and booking information in a centralized database.

##  Technology Stack

| Component | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Password Security | bcrypt |
| API Communication | REST APIs |
| Development Tools | Visual Studio Code, Postman, Git, GitHub |

##  System Architecture

The application follows a client-server architecture.

1. **Frontend:** Provides the user interface for authentication, venue booking, availability checking, and calendar management.
2. **Backend:** Handles API requests, authentication, authorization, booking operations, and availability validation.
3. **Database:** MongoDB Atlas stores user details, booking records, and related application data.

### Application Workflow

```text
        Users
          |
          v
   Frontend Interface
   (HTML, CSS, JavaScript)
          |
          v
    Express.js API
          |
          v
     Node.js Backend
          |
    +-----+------+
    |            |
    v            v
Authentication  Booking
    |            |
    +-----+------+
          |
          v
     MongoDB Atlas
          |
          v
   Booking Records
   and User Details
```

##  Project Structure

```text
NMAMIT-Campus-Event-Booking-Portal/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   └── bookingController.js
│   │
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── Booking.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── bookingRoutes.js
│   │
│   ├── createAdmin.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── login.html
│   ├── login.js
│   ├── api.js
│   └── nmamit_campus_event_location_booking_portal.html
│
├── .gitignore
└── README.md
```

##  Installation and Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/MohammadDanish099/NMAMIT-Campus-Event-Booking-Portal.git
```

### 2. Navigate to the Project Directory

```bash
cd NMAMIT-Campus-Event-Booking-Portal
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

Add the required configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
```

Replace the placeholder values with your own MongoDB Atlas connection string and JWT secret.

**Important:** Never upload your `.env` file or expose database credentials in a public repository.

### 5. Start the Backend Server

```bash
npm run dev
```

If your project does not have a development script, use:

```bash
node server.js
```

The backend should run at:

```text
http://localhost:5000
```

### 6. Run the Frontend

Open the `frontend` folder in Visual Studio Code.

Launch `login.html` using the Live Server extension.

The frontend communicates with the backend through:

```text
http://localhost:5000/api
```

Make sure the backend is running before using the application.

##  User Roles

| Role | Responsibilities |
|---|---|
| Student | Register, log in, check venue availability, and submit booking requests. |
| Faculty | Access booking functionality and manage relevant reservations. |
| Admin | Review booking requests and approve or reject reservations. |

Administrative permissions are enforced through backend authorization.

##  Database

The application uses **MongoDB Atlas** for cloud-based data storage.

Main data models include:

- **User:** Stores user information, email, password hash, department, and role.
- **Booking:** Stores event details, organizer, venue, category, start time, end time, and booking status.

##  Testing

The application can be tested using the following scenarios:

- Register a new user using an official NMAMIT email address.
- Log in with valid and invalid credentials.
- Check availability for an unoccupied venue time slot.
- Check availability for an overlapping booking.
- Submit a new venue booking request.
- Verify booking status and personal reservations.
- Check that approved events appear on the shared calendar.
- Verify that unauthorized users cannot perform administrative actions.

##  Future Enhancements

- Automated email notifications for booking approvals and rejections.
- Advanced calendar filtering by venue, date, and event category.
- Improved mobile responsiveness.
- Venue utilization analytics and reporting.
- Integration with institutional authentication services.
- Enhanced audit logging and security features.

##  Project Outcome

The project demonstrates the development of a full-stack campus management application by integrating frontend technologies, REST API development, database management, authentication, and booking-conflict validation.

It provides a centralized and user-friendly platform to improve campus event coordination and venue reservation management.

##  Developer

## MOHAMMAD DANISH ##

B.Tech – Information Science & Engineering  
NMAMIT, Nitte

- GitHub: [MohammadDanish099](https://github.com/MohammadDanish099)
- Project Repository: [NMAMIT Campus Event & Location Booking Portal](https://github.com/MohammadDanish099/NMAMIT-Campus-Event-Booking-Portal)

---

 If you find this project interesting, consider giving the repository a star!
