# Agri Labor Connect Pro

A full-stack marketplace connecting farmers with nearby agricultural workers, built with **React**, **Vite**, **Node.js / Express**, **MongoDB (Mongoose)**, and **Socket.io**.

Live frontend preview: [farmfinal.vercel.app](https://farmfinal.vercel.app)

---

## Architecture & Features

- **Role-Based JWT Authentication:** Separate workflows for **Farmers** (post jobs, manage applications, review job stats) and **Workers** (search jobs, apply, accept/decline assignments, track earnings).
- **Job Marketplace & Filtering:** Filter open jobs by location, work type, and urgency, with ownership enforcement on updates and status transitions.
- **Real-Time Notifications & Chat:** Socket.io channels authenticated via JWT (`io.use`) for live job alerts, application status updates, and farmer-worker messaging.
- **Optional Google Places Location Input:** Dynamically loads Google Maps Places Autocomplete when `VITE_GOOGLE_MAPS_API_KEY` is provided, falling back cleanly to manual text input and browser geolocation coordinates when unconfigured.
- **User Ratings & Analytics:** 1–5 star rating updates and analytics derived from persisted jobs and accepted applications.

---

## Tech Stack

- **Frontend:** React 18, Vite 5, React Router, Axios, Framer Motion, Socket.io Client, Lucide Icons
- **Backend:** Node.js, Express 5, Mongoose, Socket.io, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Testing & CI:** Node.js `node:test`, GitHub Actions CI

---

## Folder Structure

```text
.
├── .github/workflows/ci.yml
├── agri-labor-connect-pro/
│   ├── backend/                # Express API, Mongoose models, JWT & Socket.io server, tests
│   └── frontend/               # React + Vite SPA (Vercel root directory)
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Local Setup

### Prerequisites

- **Node.js 20+ or 22+**
- **MongoDB** (local instance or MongoDB Atlas connection URI)

### 1. Backend

```bash
cd agri-labor-connect-pro/backend
npm install
cp .env.example .env
# Edit .env with your MONGO_URI, JWT_SECRET, and CORS_ORIGIN
npm start
```

The API listens on `http://localhost:5000` by default.

### 2. Frontend

```bash
cd agri-labor-connect-pro/frontend
npm install
cp .env.example .env
npm run dev
```

The Vite dev server runs on `http://localhost:3000` and proxies `/api` requests to `http://localhost:5000`.

---

## Verification

- **Backend unit tests:**
  ```bash
  cd agri-labor-connect-pro/backend
  npm test
  ```
- **Frontend production build:**
  ```bash
  cd agri-labor-connect-pro/frontend
  npm run build
  ```

---

## Contributing & License

- Contributions are welcome—see [CONTRIBUTING.md](CONTRIBUTING.md).
- Licensed under the [MIT License](LICENSE).
