# EventSphere Management Backend (Event_System)

This is the **backend API** for your EventSphere / Expo Management eProject.  
It is built with **Node.js, Express, and MongoDB (Mongoose)** and is designed to match the functional and non-functional requirements from your documentation.

## 1. Features (Mapped to Documentation)

- **User Authentication & Roles**
  - Registration & Login with **JWT** authentication.
  - Roles: `admin`, `organizer`, `exhibitor`, `attendee`.
  - Passwords stored as **bcrypt hashes**.

- **Admin / Organizer**
  - Manage Expos: create, edit, delete, publish/unpublish.
  - Manage Booths: create/update booth spaces and assign exhibitors.
  - Manage Schedule: create/update sessions for an expo.
  - View exhibitor applications and approve/reject them.

- **Exhibitors**
  - Apply to participate in an expo.
  - Approved applications can be linked to booth spaces.

- **Attendees**
  - Register (logically) for expos.
  - Register for sessions with capacity checks.

- **Feedback & Basic Analytics Support**
  - Submit feedback per expo (rating + comments).
  - Organizers can fetch feedback for analysis.

- **General System Features**
  - Real-time style usage via REST APIs (JSON).
  - CORS enabled for frontend (React/Vite) to call the backend.
  - Basic logging (`morgan`) and centralized error handling.

## 2. Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Web Framework**: Express
- **Database**: MongoDB with Mongoose
- **Auth**: JWT (`jsonwebtoken`) + `bcryptjs`
- **Other**: `cors`, `morgan`, `dotenv`

## 3. Project Structure

```text
backend/
  package.json
  .env.example
  src/
    server.js
    config/
      db.js
    middleware/
      auth.js
    models/
      User.js
      Expo.js
      ExhibitorApplication.js
      Feedback.js
    routes/
      auth.js
      expos.js
      exhibitors.js
      attendees.js
      schedule.js
      feedback.js
```

## 4. Installation & Running

### Step 1: Install backend dependencies

```bash
cd Event_System
npm install --prefix backend
```

### Step 2: Configure environment variables

Create a `.env` file inside `backend` based on `.env.example`:

```bash
cd backend
cp .env.example .env
```

Set proper values:

- `MONGODB_URI` – your MongoDB connection string (local or Atlas).
- `JWT_SECRET` – a long random string.
- `PORT` – backend port (default 5000).

### Step 3: Run the backend in development

From the project root (`Event_System`):

```bash
npm run backend:dev
```

The server will:

- Connect to MongoDB.
- Listen on `http://localhost:5000`.
- Expose health check at: `GET /api/health`.

## 5. Main API Endpoints (High Level)

Base URL (default): `http://localhost:5000/api`

### Auth (`/api/auth`)

- `POST /register`
  - Body: `{ name, email, password, role, companyName?, phone? }`
  - Roles: `admin | organizer | exhibitor | attendee`
  - Returns: `token` + `user` object.

- `POST /login`
  - Body: `{ email, password }`
  - Returns: `token` + `user` object.

Headers for protected routes:

```text
Authorization: Bearer <JWT_TOKEN>
```

### Expos (`/api/expos`)

- `GET /` – List all **published** expos (public).
- `POST /` – Create expo (admin/organizer).
- `PUT /:id` – Update expo (admin/organizer).
- `DELETE /:id` – Delete expo (admin/organizer).
- `POST /:id/publish` / `POST /:id/unpublish` – Publish/unpublish expo.
- `POST /:id/booths` – Add booth to expo.
- `PUT /:expoId/booths/:boothId` – Update booth (including assigning exhibitor).

### Exhibitors (`/api/exhibitors`)

- `POST /apply` – Exhibitor applies to an expo.
- `GET /applications/:expoId` – Admin/organizer views applications.
- `POST /applications/:id/decide` – Approve/reject and optionally assign booth.

### Attendees (`/api/attendees`)

- `POST /register-expo/:expoId` – Attendee registers for expo (logical).
- `POST /register-session/:expoId/:sessionId` – Attendee registers for session with capacity check.

### Schedule (`/api/schedule`)

- `GET /:expoId` – Public schedule (sessions) for an expo.
- `POST /:expoId` – Create session (admin/organizer).
- `PUT /:expoId/:sessionId` – Update session (admin/organizer).

### Feedback (`/api/feedback`)

- `POST /:expoId` – Any authenticated user submits feedback.
- `GET /:expoId` – Get feedback list for an expo.

## 6. Non-Functional Requirements (How They Are Addressed)

- **Performance**
  - REST JSON APIs with Express.
  - MongoDB for scalable data storage.

- **Security**
  - Passwords hashed with `bcryptjs`.
  - JWT-based authentication with role-based authorization middleware.
  - CORS configured so only allowed frontends can call the API (currently `*` for development).

- **Reliability**
  - Uses MongoDB (you can enable replica sets / backups at DB level).
  - Health endpoint `/api/health` for monitoring.

- **Usability**
  - Clean REST endpoints that map to screens in your React frontend.

- **Compatibility & Scalability**
  - Runs on Node.js (cross-platform).
  - Can be scaled horizontally by running multiple Node instances behind a load balancer.

- **Logging & Monitoring**
  - `morgan` HTTP request logging enabled.
  - Errors logged to console (can be extended to external logging).

## 7. How to Connect Frontend (High Level)

In your React/Vite frontend, you can:

- Create a base API URL, e.g.:

```ts
const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";
```

- Example login call:

```ts
const res = await fetch(`${API_BASE}/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
const data = await res.json();
// Save data.token in localStorage and use in Authorization header.
```

You can now wire your existing pages like `Auth.tsx`, `admin/Dashboard.tsx`, `Schedule.tsx`, etc. to these backend APIs.

