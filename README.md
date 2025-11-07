# MsgApp Attendance Platform

Modern classroom management platform with role-based access, attendance tracking, and admin tooling.

## Features

- **Role-aware authentication** (students, teachers, admins) with JWT
- **Class management** for teachers/admins; students join via code
- **Dual-mode attendance** (self-marking + teacher overrides / bulk mark)
- **Full attendance insights**: filtering, reports, and search by teacher, class, student, or date
- **Admin console** for teacher provisioning and user overview
- **Dark / light theme switch** persisted per user
- **Shared API config** through Vite environment variables (`VITE_API_BASE_URL`)

## Tech Stack

### Frontend
- React 18 + Vite
- Tailwind CSS + custom theme variables
- Axios & React Router

### Backend
- Express.js (ES modules)
- MongoDB with Mongoose
- JWT auth + custom middleware

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB instance (local or cloud)

### Backend
```bash
cd backend
cp .env.example .env   # update MongoDB URI + JWT secret
npm install
npm run dev
```
Backend default: http://localhost:5000

### Frontend
```bash
cd frontend
cp .env.example .env   # ensure VITE_API_BASE_URL matches backend URL
npm install
npm run dev
```
Frontend default: http://localhost:5173

## Project Structure
```
./
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── config.js
│   ├── public/
│   └── package.json
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
└── README.md
```

## Environment Variables

| Location  | File            | Key                        | Description                        |
|-----------|-----------------|----------------------------|------------------------------------|
| Frontend  | `frontend/.env` | `VITE_API_BASE_URL`        | Base URL for API requests          |
| Backend   | `backend/.env`  | `MONGO_URI`                | MongoDB connection string          |
| Backend   | `backend/.env`  | `JWT_SECRET`               | Secret key for JWT signing         |
| Backend   | `backend/.env`  | `PORT` (optional)          | API port (default 5000)            |

## Scripts

| Area     | Command            | Description                 |
|----------|--------------------|-----------------------------|
| Backend  | `npm run dev`      | Dev server with Nodemon     |
| Frontend | `npm run dev`      | Vite dev server             |
| Frontend | `npm run build`    | Production build            |
| Frontend | `npm run preview`  | Preview built frontend      |

## Testing

_Tests coming soon. Suggested stack: Vitest + React Testing Library for frontend, Jest/Supertest for backend APIs._

## Deployment Notes

- Serve backend behind HTTPS and configure CORS as needed
- Build frontend (`npm run build`) and host the `dist/` output
- Ensure environment variables are set in production (e.g., Vercel/Netlify for frontend, Render/Heroku for backend)

## License

MIT © 2025 MsgApp Team
