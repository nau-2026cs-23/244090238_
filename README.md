# StudySpace - 校园自习室预约系统

A full-stack campus study room reservation system built with React + Express + PostgreSQL.

## Project Structure

```
.
├── backend/
│   ├── config/
│   │   ├── constants.ts       # JWT config, auth error messages
│   │   └── passport.ts        # Passport.js JWT + Local strategies
│   ├── db/
│   │   ├── index.ts           # Drizzle ORM database connection
│   │   ├── schema.ts          # All table definitions + Zod schemas
│   │   └── migrations/        # SQL migration files
│   ├── middleware/
│   │   ├── auth.ts            # authenticateJWT, authenticateLocal middleware
│   │   └── errorHandler.ts    # Global error handler
│   ├── repositories/
│   │   ├── users.ts           # User CRUD + password verification
│   │   ├── rooms.ts           # Study room + seat CRUD + stats
│   │   ├── reservations.ts    # Reservation CRUD + check-in/out
│   │   ├── violations.ts      # Violation records + credit score deduction
│   │   └── announcements.ts   # Announcement CRUD
│   ├── routes/
│   │   ├── auth.ts            # POST /api/auth/signup|login, GET /api/auth/me
│   │   ├── rooms.ts           # GET/POST/PUT/DELETE /api/rooms
│   │   ├── reservations.ts    # GET/POST /api/reservations + check-in/out
│   │   ├── violations.ts      # GET/POST /api/violations
│   │   ├── announcements.ts   # GET/POST/PUT/DELETE /api/announcements
│   │   └── admin.ts           # GET /api/admin/users|stats, PUT disable user
│   └── server.ts              # Express app entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── custom/
│       │   │   ├── Login.tsx          # Login form with JWT auth
│       │   │   ├── Signup.tsx         # Signup form with student ID
│       │   │   ├── RoomsView.tsx      # Room list + seat map + reservation form
│       │   │   ├── MyReservationsView.tsx  # User reservations + violations
│       │   │   └── AdminView.tsx      # Admin dashboard (rooms/users/violations/announcements)
│       │   └── ui/                    # shadcn/ui components
│       ├── contexts/
│       │   └── AuthContext.tsx        # JWT auth state management
│       ├── lib/
│       │   └── api.ts                 # All API service methods (authApi, roomsApi, etc.)
│       ├── pages/
│       │   └── Index.tsx              # Main app shell with navigation
│       ├── types/
│       │   └── index.ts               # All TypeScript types
│       ├── App.tsx                    # HashRouter + AuthProvider + protected routes
│       └── index.css                  # Tailwind v4 theme (Campus Focus: navy + amber)
```

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, shadcn/ui, React Router DOM (HashRouter)
- **Backend**: Express.js, TypeScript, Drizzle ORM, Passport.js (JWT + Local)
- **Database**: PostgreSQL (via postgres.js driver)
- **Auth**: JWT tokens stored in localStorage

## Key Features

1. **User Auth** - Signup with student ID, login, JWT-protected routes
2. **Study Room Browsing** - Room list with real-time available seat counts, building filter
3. **Visual Seat Map** - Interactive seat grid with color-coded status (available/reserved/occupied/maintenance)
4. **Seat Filtering** - Filter by type: normal, window, power
5. **Online Reservation** - Select seat, date, time range, confirm booking
6. **Check-in / Check-out** - Simulate QR code check-in/out flow
7. **My Reservations** - History with status, cancel pending reservations
8. **Credit Score** - Displayed in personal center, deducted on violations
9. **Violation Records** - View personal violations
10. **Announcements** - Active announcements shown on homepage banner
11. **Admin Dashboard** - Stats, room CRUD, seat config, user management, violations, announcements

## Database Tables

- `Users` - id, name, email, password, studentId, role, creditScore, isDisabled
- `StudyRooms` - id, name, location, building, floor, totalSeats, openTime, closeTime, status, imageUrl
- `Seats` - id, roomId, seatNumber, row, col, seatType (normal/window/power), status
- `Reservations` - id, userId, seatId, roomId, reservationDate, startTime, endTime, status, checkedInAt, checkedOutAt
- `Violations` - id, userId, reservationId, type, description, pointsDeducted
- `Announcements` - id, title, content, authorId, isActive, expiresAt

## API Routes

- `POST /api/auth/signup` - Register with name, email, password, confirmPassword, studentId
- `POST /api/auth/login` - Login, returns JWT token
- `GET /api/auth/me` - Get current user (requires Bearer token)
- `GET /api/rooms` - List all rooms with availableSeats count
- `GET /api/rooms/stats` - System stats (totalRooms, availableSeats, todayReservations, usageRate)
- `GET /api/rooms/:id/seats` - Seats for a room
- `POST /api/rooms` - Create room (admin)
- `PUT /api/rooms/:id` - Update room (admin)
- `DELETE /api/rooms/:id` - Delete room (admin)
- `GET /api/reservations/my` - Current user's reservations
- `POST /api/reservations` - Create reservation
- `POST /api/reservations/:id/cancel` - Cancel reservation
- `POST /api/reservations/:id/checkin` - Check in
- `POST /api/reservations/:id/checkout` - Check out
- `GET /api/violations/my` - Current user's violations
- `GET /api/violations` - All violations (admin)
- `POST /api/violations` - Create violation (admin)
- `GET /api/announcements` - Active announcements (public)
- `GET /api/announcements/all` - All announcements (admin)
- `POST /api/announcements` - Create announcement (admin)
- `PUT /api/announcements/:id` - Update announcement (admin)
- `DELETE /api/announcements/:id` - Delete announcement (admin)
- `GET /api/admin/users` - All users (admin)
- `PUT /api/admin/users/:id/disable` - Disable/enable user (admin)
- `GET /api/admin/stats` - Dashboard stats (admin)

## Design System

Campus Focus style: deep navy (#1a3a5c) primary, warm amber (#f59e0b) accent, light blue-gray (#f0f4f8) background. Georgia serif for headings, system-ui for body text.

## Code Generation Guidelines

- All new entities: add to `backend/db/schema.ts`, create migration in `backend/db/migrations/`, add repository, add routes, register in `server.ts`
- Frontend API calls: always add methods to `frontend/src/lib/api.ts` before using in components
- Types: define in `frontend/src/types/index.ts`
- Admin-only routes: check `user.role !== 'admin'` and throw AppError 403
- Auth middleware: use `authenticateJWT` from `backend/middleware/auth.ts`
