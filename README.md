# Level 2 - Assignment-02 (EventHive)

Event & Ticket Booking Platform: a modular backend for managing community events, seat count based ticket reservations, and role-based event organization.

## 🔗 Important Links

| Item                               | Link                                                  |
| ---------------------------------- | ----------------------------------------------------- |
| GitHub Repository                  | https://github.com/AbrarulRhythm/level2-assignment-02 |
| Live Deployment                    | https://l2-assignment-02-server.vercel.app            |
| Interview Video 1 (RBAC)           | https://youtu.be/vTc3f7fBDz4?si=cZXZ_fKunekrr-LU      |
| Interview Video 2 (Error Handling) | https://youtu.be/47-BSqUaVlM?si=PmmvHNp1Mk5CjZNH      |

## 📖 Project Overview

EventHive lets organizers publish events and lets attendees (and other organizers) browse events and book tickets. Seat availability is tracked per event, prices are calculated automatically, and bookings can be cancelled (seats are returned to the event).

### User Roles

| Role        | Permissions                                                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `attendee`  | Register/login, browse and search events, book tickets, view own bookings, cancel own bookings                                      |
| `organizer` | Everything an attendee can do (except booking their own events, which returns 403), plus create, update and delete their own events |

## 🛠️ Tech Stack

- Node.js (LTS) + TypeScript (`strict: true`)
- Express.js 5.x (feature-based, layered: route → controller → service → repository)
- PostgreSQL with native `pg` (Pool). No ORM, parameterized raw SQL only
- bcrypt (password hashing), jsonwebtoken (JWT)
- Zod (request body, query and params validation)
- Centralized error handling with a custom `AppError` class

## 📂 Folder Structure

```
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── validate.middleware.ts
    │   └── error.middleware.ts
    ├── utils/
    └── modules/
        ├── auth (users)/
        ├── event/
        └── booking/
```

Each module contains its own route, controller, service, repository, validation and interface files. Only the repository layer runs SQL.

## ⚙️ Setup Instructions

### 1. Clone and install

```bash
git clone https://github.com/AbrarulRhythm/level2-assignment-02.git
cd assignment-02
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

### 3. Run the project

```bash
# development
npm run dev

# production
npm run build
npm start
```

Server runs at `http://localhost:<PORT>`.

## 🔑 Environment Variables (`.env.example`)

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

## 🔐 Authentication

Protected endpoints expect a JWT in the `Authorization` header. Both formats are accepted:

```
Authorization: Bearer <JWT_TOKEN>
Authorization: <JWT_TOKEN>
```

JWT payload: `{ "id": <user id>, "role": "<role>" }`

| Situation                                    | Status |
| -------------------------------------------- | ------ |
| Missing, malformed, expired or invalid token | 401    |
| Valid token but wrong role                   | 403    |

## 📦 Response Format

**Success**

```json
{
    "success": true,
    "message": "Operation description",
    "data": {}
}
```

**Error**

```json
{
    "success": false,
    "message": "Validation Error",
    "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

`errors` is only present for validation failures.

## 🌐 API Endpoints

| #   | Method | Endpoint                      | Access                 |
| --- | ------ | ----------------------------- | ---------------------- |
| 1   | POST   | `/api/v1/auth/signup`         | Public                 |
| 2   | POST   | `/api/v1/auth/login`          | Public                 |
| 3   | POST   | `/api/v1/events`              | Organizer              |
| 4   | GET    | `/api/v1/events`              | Public                 |
| 5   | GET    | `/api/v1/events/:id`          | Public                 |
| 6   | PATCH  | `/api/v1/events/:id`          | Organizer (owner)      |
| 7   | DELETE | `/api/v1/events/:id`          | Organizer (owner)      |
| 8   | POST   | `/api/v1/bookings`            | Attendee / Organizer   |
| 9   | GET    | `/api/v1/bookings`            | Any authenticated user |
| 10  | PATCH  | `/api/v1/bookings/:id/cancel` | Booking owner          |

---

### 1. User Registration

`POST /api/v1/auth/signup` · Public

**Request body** (`role` is optional, defaults to `attendee`)

```json
{
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
}
```

**Success (201)**

```json
{
    "success": true,
    "message": "User registered successfully",
    "data": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com",
        "role": "organizer",
        "created_at": "2026-11-15T09:00:00.000Z",
        "updated_at": "2026-11-15T09:00:00.000Z"
    }
}
```

**Errors:** 400 validation failure · 409 email already registered

---

### 2. User Login

`POST /api/v1/auth/login` · Public

**Request body**

```json
{
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
}
```

**Success (200)**

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "user": {
            "id": 1,
            "name": "Sarah Connor",
            "email": "sarah@eventhive.com",
            "role": "organizer"
        }
    }
}
```

**Errors:** 400 validation failure · 401 invalid email or password

---

### 3. Create Event

`POST /api/v1/events` · Organizer only · Header: `Authorization`

**Request body**

```json
{
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.0
}
```

**Success (201)**

```json
{
    "success": true,
    "message": "Event created successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
    }
}
```

**Errors:** 400 validation failure · 401 missing/invalid token · 403 caller is not an organizer

---

### 4. Get All Events

`GET /api/v1/events` or `GET /api/v1/events?search=TypeScript` · Public

- `search` (optional): case-insensitive partial match on `title` or `description`.
- Results are ordered by `created_at` descending (newest first).
- An empty result returns `200` with `"data": []`.

**Success (200)**

```json
{
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
        {
            "id": 1,
            "title": "TypeScript Advanced Architecture",
            "description": "Deep dive into enterprise TS patterns and modular design.",
            "category": "tech",
            "date": "2026-12-10T10:00:00.000Z",
            "location": "Dhaka Tech Hub",
            "total_seats": 50,
            "available_seats": 50,
            "price": "1500.00",
            "organizer_id": 1,
            "created_at": "2026-11-15T10:30:00.000Z",
            "updated_at": "2026-11-15T10:30:00.000Z"
        }
    ]
}
```

---

### 5. Get Single Event

`GET /api/v1/events/:id` · Public

**Success (200)**

```json
{
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "organizer": {
            "id": 1,
            "name": "Sarah Connor",
            "email": "sarah@eventhive.com"
        },
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
    }
}
```

**Errors:** 400 invalid id · 404 event not found

---

### 6. Update Event

`PATCH /api/v1/events/:id` · Organizer who created the event · Header: `Authorization`

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required).

**Request body**

```json
{
    "title": "TypeScript Masterclass",
    "total_seats": 60
}
```

**Business rules**

- When `total_seats` is updated: `available_seats = new_total_seats - confirmed tickets sold`. If the result is negative, the request is rejected with `400`.
- Changing `price` only affects future bookings.

**Success (200)**

```json
{
    "success": true,
    "message": "Event updated successfully",
    "data": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 60,
        "available_seats": 60,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T11:00:00.000Z"
    }
}
```

**Errors:** 400 validation failure / empty body / total_seats below tickets sold · 401 · 403 not the owner · 404 event not found

---

### 7. Delete Event

`DELETE /api/v1/events/:id` · Organizer who created the event · Header: `Authorization`

An event with any `confirmed` booking cannot be deleted. Remaining `cancelled` bookings are removed together with the event (cascade delete).

**Success (200)**

```json
{
    "success": true,
    "message": "Event deleted successfully",
    "data": null
}
```

**Errors:** 400 event has confirmed bookings · 401 · 403 not the owner · 404 event not found

---

### 8. Book Event Tickets

`POST /api/v1/bookings` · Attendee or Organizer · Header: `Authorization`

**Request body**

```json
{
    "event_id": 1,
    "tickets_booked": 2
}
```

**Business rules (checked in this order)**

1. Event not found → `404`
2. Organizer booking their own event → `403`
3. Event date already passed → `400`
4. Not enough available seats → `400`
5. `total_price = event.price * tickets_booked`
6. Seats are decremented and the booking is inserted inside a single database transaction

**Success (201)**

```json
{
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
        "id": 1,
        "event_id": 1,
        "attendee_id": 2,
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z",
        "updated_at": "2026-11-15T11:15:00.000Z"
    }
}
```

**Errors:** 400 validation failure / insufficient seats / event already passed · 401 · 403 organizer booking own event · 404 event not found

---

### 9. Get User Bookings

`GET /api/v1/bookings` · Any authenticated user · Header: `Authorization`

Returns only the bookings of the logged-in user, newest first. An empty list returns `200` with `"data": []`.

**Success (200)**

```json
{
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
        {
            "id": 1,
            "event": {
                "id": 1,
                "title": "TypeScript Masterclass",
                "date": "2026-12-10T10:00:00.000Z",
                "location": "Dhaka Tech Hub"
            },
            "tickets_booked": 2,
            "total_price": "3000.00",
            "status": "confirmed",
            "created_at": "2026-11-15T11:15:00.000Z"
        }
    ]
}
```

**Errors:** 401 missing/invalid token

---

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` · Owner of the booking · Header: `Authorization`

**Business rules (checked in this order)**

1. Booking not found → `404`
2. Booking belongs to another user → `403`
3. Booking already cancelled → `409`
4. Event date already passed → `400`
5. Status is set to `cancelled` and `tickets_booked` is added back to the event's `available_seats` (single transaction)

**Success (200)**

```json
{
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
        "id": 1,
        "event_id": 1,
        "attendee_id": 2,
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "cancelled",
        "created_at": "2026-11-15T11:15:00.000Z",
        "updated_at": "2026-11-15T12:00:00.000Z"
    }
}
```

**Errors:** 400 invalid id / event already passed · 401 · 403 booking belongs to another user · 404 booking not found · 409 already cancelled

---

## 🚨 HTTP Status Codes

| Code | Meaning                                                                                       |
| ---- | --------------------------------------------------------------------------------------------- |
| 200  | Successful GET, PATCH, DELETE                                                                 |
| 201  | Resource created                                                                              |
| 400  | Validation failure, invalid input, insufficient seats, event already passed, deletion blocked |
| 401  | Missing, expired or invalid JWT                                                               |
| 403  | Insufficient role, organizer booking own event, or resource owned by another user             |
| 404  | Resource not found                                                                            |
| 409  | Duplicate email or conflicting state (e.g. already cancelled)                                 |
| 500  | Unexpected server or database failure                                                         |

## 🎤 Interview Video

Questions answered:

1. _**Role-Based Authorization:** Explain how you implement role-based access control (RBAC) middleware to restrict event creation to organizer accounts versus attendee accounts._
2. _**Centralized Error Handling:** How does a 4-parameter centralized error-handling middleware catch both synchronous and asynchronous errors across your layered architecture?_

| Interview Video | [Video 1 (RBAC)](https://youtu.be/vTc3f7fBDz4?si=cZXZ_fKunekrr-LU) · [Video 2 (Error Handling)](https://youtu.be/47-BSqUaVlM?si=PmmvHNp1Mk5CjZNH) |

## 🚀 Deployment

- Backend: Vercel
- Database: NeonDB
- Live URL: https://l2-assignment-02-server.vercel.app/
