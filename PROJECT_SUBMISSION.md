# IMovies — Online Movie Ticket Booking Platform (Project Submission Report)

---

## 1. Project Title & Abstract

**Project Title:** IMovies — Online Movie Ticket Booking Platform

**Abstract:**
IMovies is a full-stack web application that enhances the cinema ticket booking experience by allowing users to browse movies, explore showtimes across theaters, select seats with real-time availability tracking, and manage their reservations seamlessly. Built using **React.js**, **Bootstrap 5**, **Node.js**, **Express.js**, **MongoDB**, and **JSON Web Tokens (JWT)**, the platform follows a robust client-server REST architecture. Key features include secure user authentication, atomic seat reservation to prevent double-booking, tiered seating (Regular, Premium, VIP), booking cancellation with automatic seat release, printable e-tickets, and a role-protected Admin Dashboard.

---

## 2. Project Objectives

- Provide an intuitive, responsive movie discovery interface with search and genre filtering.
- Enable users to browse theaters, dates, and showtimes with live open-seat counts.
- Offer an interactive seat selection map with real-time availability polling.
- Prevent race-condition double-bookings using atomic MongoDB updates (`$nin` + `$addToSet`).
- Implement secure registration, login, and role-based access control using `bcryptjs` and JWT.
- Give users complete control over their bookings (view, print e-ticket, cancel & release seats).
- Provide an Admin Panel to add/delete movies, schedule showtimes, and track revenue and bookings.

---

## 3. System Requirements

### Software Requirements
- **Operating System:** Windows 10/11, macOS, or Linux
- **Node.js:** v16 or above (tested on v24.19.0)
- **npm:** v8 or above (tested on v11.17.0)
- **Frontend:** React.js (v18), Vite, Bootstrap 5, Bootstrap Icons, React Router v6, Axios, Redux Toolkit, React Toastify, Socket.io Client
- **Backend:** Express.js (v4), JSON Web Token (JWT), bcryptjs, CORS, dotenv, multer, socket.io, express-rate-limit, morgan
- **Database:** MongoDB (Community Server or MongoDB Atlas) with Mongoose ODM
- **Browser:** Google Chrome / Mozilla Firefox / Microsoft Edge (latest version)
- **API Testing Tool:** Postman (optional, for testing REST endpoints)
- **Code Editor:** Visual Studio Code

### Hardware Requirements
- **Processor:** Intel Core i5 (8th Gen or above) / AMD Ryzen 5 or better
- **RAM:** Minimum 8 GB (16 GB recommended)
- **Storage:** At least 1 GB free disk space
- **Display:** 1366×768 or higher

---

## 4. Technical Architecture

```mermaid
flowchart LR
    U["User Browser (React.js + Bootstrap 5)"] -->|"Axios REST + JWT (Bearer Token)"| A["Express.js API Server (Node.js)"]
    A -->|"Auth Middleware (JWT + Role Check)"| R["REST Controllers / Routes"]
    R -->|"Mongoose ODM"| DB[("MongoDB Database (imovies)")]
```

### Architecture Layers
1. **Presentation Layer (`client/`):** Responsive React 18 SPA styled with Bootstrap 5 and custom cinema-dark CSS, using Vite for fast bundling and `/api` proxying.
2. **API & Business Logic Layer (`server/`):** Express.js REST server handling authentication, catalog browsing, real-time seat availability, atomic reservations, and admin management.
3. **Data Layer (MongoDB + Mongoose):** Eight normalized collections (`users`, `movies`, `theaters`, `showtimes`, `seats`, `bookings`, `payments`, `notifications`) with schema validation and performance indexes.

---

## 5. Project Structure

```text
skill wallet/
├── package.json              # Root convenience scripts
├── README.md                 # Setup & usage documentation
├── PROJECT_SUBMISSION.md     # Complete submission report
├── server/
│   ├── server.js             # Express entry point
│   ├── seed.js               # Sample movies, theaters, showtimes & demo users
│   ├── .env.example          # Environment variable template
│   ├── config/db.js          # MongoDB connection setup
│   ├── models/
│   │   ├── User.js
│   │   ├── Movie.js
│   │   ├── Theater.js
│   │   ├── Showtime.js
│   │   └── Booking.js
│   ├── middleware/
│   │   ├── auth.js           # JWT protect & adminOnly middleware
│   │   └── errorHandler.js   # Centralized error handler
│   └── routes/
│       ├── authRoutes.js
│       ├── movieRoutes.js
│       ├── theaterRoutes.js
│       ├── showtimeRoutes.js
│       └── bookingRoutes.js
└── client/
    ├── index.html
    ├── vite.config.js        # Dev proxy (/api -> http://localhost:5000)
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── context/AuthContext.jsx
        ├── services/api.js
        ├── components/       # Navbar, Footer, MovieCard, SeatSelector, ProtectedRoute, LoadingSpinner
        └── pages/            # HomePage, MovieDetailPage, SeatBookingPage, MyBookingsPage, LoginPage, RegisterPage, AdminPage
```

---

## 6. Database Schema Design

| Collection | Key Fields | Purpose |
| --- | --- | --- |
| **Users** | `name`, `email` (unique), `password` (bcrypt hashed), `role` (`user`/`admin`) | Authentication & role-based authorization |
| **Movies** | `title`, `description`, `genre[]`, `language`, `duration`, `rating`, `certificate`, `releaseDate`, `posterUrl`, `backdropUrl`, `cast[]`, `director`, `status` (`now_showing`/`coming_soon`) | Movie catalog & metadata |
| **Theaters** | `name`, `location`, `city`, `rows`, `seatsPerRow` | Theater venues & seating layout dimensions |
| **Showtimes** | `movie` (ref), `theater` (ref), `screen`, `date`, `time`, `price` (`regular`/`premium`/`vip`), `bookedSeats[]`, `totalSeats` | Scheduled screenings & live seat state |
| **Seats** | `showtime` (ref), `seatNumber`, `tier`, `price`, `status` (`available`/`booked`) | Per-showtime seat inventory & real-time status |
| **Bookings** | `user` (ref), `showtime` (ref), `movie` (ref), `theater` (ref), `seats[]`, `totalPrice`, `bookingCode` (unique), `status` (`confirmed`/`cancelled`), `paymentStatus`, `payment` (ref) | Ticket reservation records |
| **Payments** | `booking` (ref), `user` (ref), `amount`, `currency`, `method` (`card`/`upi`/`netbanking`/`wallet`), `status` (`pending`/`completed`/`failed`/`refunded`), `transactionId` (unique) | Payment transactions & refunds |
| **Notifications** | `user` (ref), `title`, `message`, `type` (`booking`/`payment`/`cancellation`/`system`), `isRead` | In-app booking, payment & cancellation alerts |

---

## 7. Epics & Tasks Breakdown (6 Epics, 19 Tasks)

### Epic 1: Project Setup & Environment Configuration
1. Initialize Node.js/Express backend (`server/`) and React/Vite frontend (`client/`) with root scripts.
2. Configure environment variables (`.env`, `.env.example`), CORS, and Vite `/api` proxy.
3. Connect Express backend to MongoDB via Mongoose (`config/db.js`).

### Epic 2: Database Modeling & Seed Data
4. Create Mongoose schemas for `User`, `Movie`, `Theater`, `Showtime`, and `Booking`.
5. Build database seed script (`server/seed.js`) with sample movies, theaters, showtimes, and demo accounts.
6. Add indexes on `Showtime` (`movie`, `date`) and validation rules across models.

### Epic 3: Authentication & Security (JWT)
7. Implement password hashing with `bcryptjs` and JWT token generation.
8. Build `/api/auth/register`, `/api/auth/login`, and `/api/auth/me` endpoints.
9. Create `protect` and `adminOnly` middleware and React `AuthContext` + `ProtectedRoute`.

### Epic 4: Movie Discovery & Showtime Management
10. Implement movie CRUD endpoints (`/api/movies`) with search, genre, and status filters.
11. Implement theater and showtime APIs (`/api/theaters`, `/api/showtimes`).
12. Build responsive `HomePage` (hero banner, filters, *Now Showing* & *Coming Soon*) and `MovieDetailPage` (date/theater showtime picker).

### Epic 5: Real-Time Seat Selection & Booking Engine
13. Implement live seat availability endpoint (`GET /api/showtimes/:id/seats`).
14. Build atomic reservation logic in `POST /api/bookings` (`$nin` + `$addToSet`) to prevent double-booking conflicts (`409 Conflict`).
15. Create interactive `SeatSelector` component with Regular, Premium, and VIP tiers and 5-second live polling on `SeatBookingPage`.
16. Build `MyBookingsPage` with printable e-tickets and booking cancellation (`PUT /api/bookings/:id/cancel`) that releases seats.

### Epic 6: Admin Dashboard, Testing & Documentation
17. Build role-protected `AdminPage` for adding/deleting movies, scheduling showtimes, and viewing revenue/bookings.
18. Verify backend JS syntax (`node --check`) and frontend production build (`vite build`).
19. Write complete project documentation (`README.md` and `PROJECT_SUBMISSION.md`).

---

## 8. REST API Endpoints

| Module | Method | Endpoint | Access | Description |
| --- | --- | --- | --- | --- |
| Auth | `POST` | `/api/auth/register` | Public | Register a new user |
| Auth | `POST` | `/api/auth/login` | Public | Login and receive JWT |
| Auth | `GET` | `/api/auth/me` | Auth | Get current logged-in user |
| Movies | `GET` | `/api/movies` | Public | List/filter/paginate movies (`?search=&genre=&language=&city=&theater=&date=&status=&page=&limit=`) |
| Movies | `POST` | `/api/movies/upload-poster` | Admin | Upload movie poster image (`multer`) |
| Movies | `GET` | `/api/movies/:id` | Public | Get single movie details |
| Movies | `POST` | `/api/movies` | Admin | Add a new movie |
| Movies | `PUT` | `/api/movies/:id` | Admin | Update movie details |
| Movies | `DELETE` | `/api/movies/:id` | Admin | Delete movie & its showtimes |
| Theaters | `GET` | `/api/theaters` | Public | List all theaters |
| Theaters | `POST` | `/api/theaters` | Admin | Add a theater |
| Showtimes | `GET` | `/api/showtimes` | Public | List showtimes (`?movieId=&date=`) |
| Showtimes | `GET` | `/api/showtimes/:id` | Public | Get showtime details |
| Showtimes | `GET` | `/api/showtimes/:id/seats` | Public | Get real-time booked/available seats |
| Showtimes | `POST` | `/api/showtimes` | Admin | Schedule a new showtime |
| Showtimes | `DELETE` | `/api/showtimes/:id` | Admin | Delete a showtime |
| Bookings | `POST` | `/api/bookings` | Auth | Atomically reserve seats & create booking |
| Bookings | `GET` | `/api/bookings/my` | Auth | Get logged-in user's bookings |
| Bookings | `GET` | `/api/bookings` | Admin | View all bookings |
| Bookings | `GET` | `/api/bookings/:id` | Owner/Admin | View single booking details |
| Bookings | `PUT` | `/api/bookings/:id/cancel` | Owner/Admin | Cancel booking, refund payment & release seats |
| Payments | `POST` | `/api/payments/process` | Auth | Process payment (supports `simulateFailure` test flag) |
| Payments | `GET` | `/api/payments/my` | Auth | Get logged-in user's payment history |
| Payments | `GET` | `/api/payments` | Admin | View all payments (paginated) |
| Notifications | `GET` | `/api/notifications` | Auth | Get logged-in user's notifications |
| Notifications | `PUT` | `/api/notifications/:id/read` | Auth | Mark notification as read |
| Notifications | `PUT` | `/api/notifications/read-all` | Auth | Mark all notifications as read |

---

## 9. How to Run Locally

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure MongoDB URI in server/.env
#    Local: mongodb://127.0.0.1:27017/imovies
#    Or paste your MongoDB Atlas connection string

# 3. Seed sample movies, theaters, showtimes & users
npm run seed

# 4. Run backend (Terminal 1 -> http://localhost:5000)
npm run server

# 5. Run frontend (Terminal 2 -> http://localhost:5173)
npm run client
```

### Demo Login Credentials (Created by Seed Script)
| Role | Email | Password |
| --- | --- | --- |
| **User** | `alex@imovies.com` | `password123` |
| **Admin** | `admin@imovies.com` | `password123` |

---

## 10. Verification Summary

- **Real-time & Middleware:** Socket.io (`seatsUpdated` room events), `express-rate-limit` (300 req / 15 min per IP), `morgan` request logging, `multer` poster uploads.
- **MongoDB Indexes:** Text & compound indexes on `Movie`, compound index on `Showtime` (`movie`, `date`), unique index on `Seat` (`showtime`, `seatNumber`), history indexes on `Booking`, `Payment`, and `Notification`.
- **Frontend State & Alerts:** Redux Toolkit store (`bookingSlice`), `react-toastify` notifications, Upcoming & Past booking sections, language filter, and movie pagination.
