# IMovies — Online Movie Ticket Booking Platform

IMovies is a full-stack cinema ticket booking web application built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js), **Bootstrap 5**, and **JWT authentication**. Users can browse movies, filter by genre or title, explore showtimes across theaters, select seats on an interactive map with live availability tracking, and manage their ticket bookings.

---

## Key Features

- **Movie Catalog & Discovery** — Hero spotlight, search by title, genre filters, *Now Showing* and *Coming Soon* sections with ratings, durations, certificates, and cast details.
- **Theater & Showtime Selection** — Date-grouped showtime schedules per theater with live open-seat counts.
- **Real-Time Interactive Seat Map** — Tiered seating (**Regular**, **Premium**, **VIP**) with live availability polling every 5 seconds and atomic MongoDB seat locking to prevent double-booking.
- **Secure JWT Authentication** — Registration and login using `bcryptjs` password hashing and JSON Web Tokens (`JWT`).
- **Booking Management & E-Tickets** — View confirmed and cancelled bookings, print ticket confirmations, and cancel bookings (automatically releasing seats back to the showtime).
- **Admin Dashboard** — Protected admin panel to add/delete movies, schedule showtimes, and inspect bookings and revenue metrics.
- **Responsive Bootstrap 5 UI** — Cinema-inspired dark theme designed to work smoothly across desktop, tablet, and mobile viewports.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Bootstrap 5, Bootstrap Icons, React Router 6, Axios |
| **Backend** | Node.js, Express.js, JSON Web Token (JWT), bcryptjs, CORS, dotenv |
| **Database** | MongoDB, Mongoose ODM |

---

## System Architecture

```text
React.js (Vite + Bootstrap 5)  <── Axios REST + JWT ──>  Express.js API Server  <── Mongoose ──>  MongoDB
      localhost:5173                                         localhost:5000                         imovies DB
```

### Project Structure

```text
skill wallet/
├── package.json              # Root convenience scripts
├── README.md                 # Project documentation
├── server/
│   ├── server.js             # Express entry point
│   ├── seed.js               # Sample movies, theaters, showtimes & demo accounts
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
│   │   └── errorHandler.js   # Centralized API error handling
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
        ├── components/       # Navbar, Footer, MovieCard, SeatSelector, ProtectedRoute
        └── pages/            # Home, MovieDetail, SeatBooking, MyBookings, Login, Register, Admin
```

---

## Prerequisites

- **Node.js** v16+ (recommended v18+) and **npm** v8+
- **MongoDB** (either a local MongoDB Community Server or a free MongoDB Atlas cluster)

---

## Setup & Installation

### 1. Install Dependencies

From the project root:

```bash
npm run install:all
```

Or separately:

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and update the values if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/imovies
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> Using **MongoDB Atlas**? Replace `MONGO_URI` with your Atlas connection string.

### 3. Seed Sample Data

Populate sample movies, theaters, showtimes, and demo accounts:

```bash
npm run seed
```

Demo accounts created by the seed script:

| Role | Email | Password |
| --- | --- | --- |
| **User** | `alex@imovies.com` | `password123` |
| **Admin** | `admin@imovies.com` | `password123` |

### 4. Run the Application

Open two terminals from the project root:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run server

# Terminal 2 — Frontend UI (http://localhost:5173)
npm run client
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

---

## REST API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Auth | Fetch current authenticated user |

### Movies (`/api/movies`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/movies` | Public | List movies (`?search=&genre=&status=`) |
| `GET` | `/api/movies/:id` | Public | Get movie details |
| `POST` | `/api/movies` | Admin | Create a movie |
| `PUT` | `/api/movies/:id` | Admin | Update a movie |
| `DELETE` | `/api/movies/:id` | Admin | Delete movie and its showtimes |

### Theaters (`/api/theaters`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/theaters` | Public | List theaters |
| `POST` | `/api/theaters` | Admin | Add a theater |

### Showtimes (`/api/showtimes`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/showtimes` | Public | List showtimes (`?movieId=&date=`) |
| `GET` | `/api/showtimes/:id` | Public | Get showtime details |
| `GET` | `/api/showtimes/:id/seats` | Public | Get live booked/available seats |
| `POST` | `/api/showtimes` | Admin | Create a showtime |
| `DELETE` | `/api/showtimes/:id` | Admin | Delete a showtime |

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/bookings` | Auth | Atomically reserve seats & create booking |
| `GET` | `/api/bookings/my` | Auth | List current user's bookings |
| `GET` | `/api/bookings` | Admin | List all bookings |
| `GET` | `/api/bookings/:id` | Owner/Admin | Get single booking |
| `PUT` | `/api/bookings/:id/cancel` | Owner/Admin | Cancel booking & release seats |

---

## Testing Checklist

- [ ] Register a new account and verify JWT persistence across refresh
- [ ] Filter movies by genre and search keyword on the home page
- [ ] Select a showtime and reserve seats; verify open seat count decreases
- [ ] Try reserving the same seat from another tab to verify atomic conflict handling (`409 Conflict`)
- [ ] Cancel a booking on **My Bookings** and confirm seats reappear as available
- [ ] Sign in as Admin (`admin@imovies.com`) to add a movie and schedule a showtime
