# Bualvo Market Platform — Backend API

Production-ready backend for the **Technician Reputation and Discovery Platform**, built with Node.js, Express, MongoDB, Socket.IO, Firebase, and Cloudflare R2.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js 20 | Runtime |
| Express.js | HTTP Framework |
| MongoDB + Mongoose | Database + ODM |
| Socket.IO | Real-time location |
| Firebase Admin SDK | Push Notifications |
| Cloudflare R2 (S3-compatible) | Media Storage |
| JWT | Authentication |
| Twilio | OTP SMS |
| Winston | Logging |
| Joi | Validation |
| Docker | Containerization |
| Swagger UI | API Documentation |

---

## Architecture

```
src/
├── config/         # Database, Firebase, R2, JWT, Swagger
├── models/         # Mongoose schemas
├── repositories/   # Data access layer (Repository Pattern)
├── services/       # Business logic layer
├── controllers/    # HTTP request handlers
├── routes/         # Express route definitions
├── middleware/     # Auth, role, rate limit, upload, audit, error
├── validators/     # Joi schemas for input validation
├── utils/          # Logger, JWT, OTP, Crypto, Pagination, Upload
├── sockets/        # Socket.IO handlers (location tracking)
├── seeds/          # Database seed data
└── docs/           # Swagger YAML
```

---

## Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB 7.x
- (Optional) Docker & Docker Compose

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your credentials
```

### 3. Start MongoDB (Docker)
```bash
docker compose up mongo -d
```

### 4. Seed Database
```bash
npm run seed
# Force re-seed: npm run seed -- --force
```

### 5. Start Development Server
```bash
npm run dev
```

### 6. Access API Docs
```
http://localhost:5000/api/docs
```

---

## Docker

### Development
```bash
docker compose --profile dev up
```

### Production
```bash
docker compose up -d
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/otp/send` | Public | Send OTP |
| POST | `/api/v1/auth/otp/verify` | Public | Verify OTP & Login |
| POST | `/api/v1/auth/google` | Public | Google OAuth Login |
| POST | `/api/v1/auth/refresh` | Public | Refresh Access Token |
| POST | `/api/v1/auth/logout` | Auth | Logout |
| POST | `/api/v1/auth/logout-all` | Auth | Logout All Devices |
| GET | `/api/v1/auth/me` | Auth | Get Current User |
| PATCH | `/api/v1/auth/fcm-token` | Auth | Update FCM Token |

### Technician
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/technicians` | Public | List Technicians |
| POST | `/api/v1/technicians/profile` | Technician | Create Profile |
| PATCH | `/api/v1/technicians/profile` | Technician | Update Profile |
| GET | `/api/v1/technicians/profile/me` | Technician | Get My Profile |
| POST | `/api/v1/technicians/profile/photo` | Technician | Upload Photo |
| PATCH | `/api/v1/technicians/availability` | Technician | Set Availability |
| GET | `/api/v1/technicians/:id` | Public | Public Profile |

### Verification (KYC)
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/verification/status` | Technician | Get Status |
| POST | `/api/v1/verification/upload/:docType` | Technician | Upload Document |
| POST | `/api/v1/verification/submit` | Technician | Submit for Review |
| GET | `/api/v1/verification/pending` | Admin | Pending Reviews |
| PATCH | `/api/v1/verification/:id/approve` | Admin | Approve |
| PATCH | `/api/v1/verification/:id/reject` | Admin | Reject |
| PATCH | `/api/v1/verification/:id/suspend` | Admin | Suspend |

### Portfolio
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/portfolio/upload` | Technician | Upload Media |
| GET | `/api/v1/portfolio/:technicianId` | Public | Get Portfolio |
| PATCH | `/api/v1/portfolio/:itemId` | Technician | Update Item |
| DELETE | `/api/v1/portfolio/:itemId` | Technician | Delete Item |
| PUT | `/api/v1/portfolio/reorder` | Technician | Reorder Items |

### Reviews
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/reviews` | Customer | Create Review |
| POST | `/api/v1/reviews/qr` | Auth | QR Review |
| GET | `/api/v1/reviews/technician/:id` | Public | Get Reviews |
| POST | `/api/v1/reviews/:id/response` | Technician | Add Response |
| PATCH | `/api/v1/reviews/:id/moderate` | Admin | Moderate |

### QR Code Reviews
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/qr/generate` | Technician | Generate QR |
| GET | `/api/v1/qr/active` | Technician | Get Active QR |
| GET | `/api/v1/qr/validate/:token` | Public | Validate Token |

### Bookings
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/bookings` | Customer | Create Booking |
| GET | `/api/v1/bookings/my` | Auth | My Bookings |
| GET | `/api/v1/bookings/:id` | Auth | Get Booking |
| PATCH | `/api/v1/bookings/:id/status` | Auth | Update Status |

### Search
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/search/technicians` | Public | Search Technicians |
| GET | `/api/v1/search/top` | Public | Top Technicians |

### Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/notifications` | Auth | My Notifications |
| GET | `/api/v1/notifications/unread-count` | Auth | Unread Count |
| PATCH | `/api/v1/notifications/read-all` | Auth | Mark All Read |
| PATCH | `/api/v1/notifications/:id/read` | Auth | Mark Read |

### Admin
| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/admin/dashboard` | Admin | Dashboard Stats |
| GET | `/api/v1/admin/analytics` | Admin | Analytics |
| GET | `/api/v1/admin/users` | Admin | All Users |
| PATCH | `/api/v1/admin/users/:id/status` | Admin | Toggle User Status |
| GET | `/api/v1/admin/technicians` | Admin | All Technicians |
| GET | `/api/v1/admin/bookings` | Admin | All Bookings |
| GET | `/api/v1/admin/reviews/flagged` | Admin | Flagged Reviews |
| GET | `/api/v1/admin/trust/leaderboard` | Admin | Trust Leaderboard |
| POST | `/api/v1/admin/trust/recalculate` | Admin | Recalculate Scores |

---

## Socket.IO Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `location:update` | `{lat, lng, accuracy}` | Update location |
| `location:stop` | — | Stop sharing location |
| `track:technician` | `{technicianId}` | Subscribe to live location |
| `track:stop` | `{technicianId}` | Unsubscribe location |
| `booking:subscribe` | `{bookingId}` | Subscribe booking updates |
| `ping` | — | Health check |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `connected` | `{socketId, userId, role}` | Connection success |
| `location:updated` | `{location}` | Location saved |
| `location:stopped` | — | Location sharing stopped |
| `technician:location` | `{technicianId, lat, lng}` | Live location update |
| `pong` | `{timestamp}` | Ping response |

---

## Trust Score Algorithm

| Component | Weight | Calculation |
|-----------|--------|-------------|
| Average Rating | 30% | (rating/5) × 100 |
| Review Count | 20% | Tiered: 1→20%, 5→40%, 10→60%, 20→80%, 50+→100% |
| Verification Status | 25% | Approved=100%, Under Review=50%, Submitted=30% |
| Response Rate | 10% | Direct percentage |
| Completion Rate | 10% | Direct percentage |
| Repeat Customers | 5% | (repeat/total reviews) × 100 |

---

## Seed Credentials

```
Admin:     admin@bualvo.com  / +919000000001
Tech 1:    tech1@bualvo.com  / +919000000002 (Electrician, Mumbai)
Tech 2:    tech2@bualvo.com  / +919000000003 (Plumber, Ahmedabad)
Tech 3:    tech3@bualvo.com  / +919000000004 (Painter, Delhi)
Customer1: customer1@bualvo.com / +919000000005
Customer2: customer2@bualvo.com / +919000000006
```

---

## Environment Variables

See `.env.example` for the full list of required environment variables.

---

## Health Check

```
GET /health
```

Returns `200 OK` when the service is healthy.
