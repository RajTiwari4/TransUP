# 🌱 TransUP

### Smart Waste Collection, Transportation, Segregation & Recycling Management Platform

A full-stack **MERN** platform that connects **citizens, drivers and administrators** to manage
the urban waste lifecycle — doorstep pickups, recyclable collection and public dump reporting —
with role-based dashboards built for a Smart City.

> Final Year B.Tech (CSE) Major Project · Startup-style MVP · Portfolio showcase.

---

## ✨ Features (current scope)

**Citizen**
- Register / Login
- Request waste pickup (type, weight, address, date/time)
- Request recyclable waste pickup (with live CO₂ / payout / impact preview + photo)
- Report a public dump (photo + GPS location + severity)
- Track all request statuses, rewards & impact score; edit profile

**Admin**
- Operations dashboard (live counts, efficiency, CO₂ saved, recent activity)
- Manage all pickup / recycle / dump requests (filter by status)
- **Assign a driver** to any request
- **Update status** through the workflow
- Manage drivers & citizens (create driver, activate/deactivate, remove)

**Driver**
- Login
- View assigned tasks (pickups, recyclables, dumps) on a mobile-friendly board
- Start a task / mark it complete

---

## 🧱 Tech Stack

| Layer      | Tech                                                            |
|------------|----------------------------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Framer Motion, React Router, Axios, lucide-react, react-hot-toast |
| Backend    | Node.js, Express                                               |
| Database   | MongoDB Atlas + Mongoose                                       |
| Auth       | JWT + Role-Based Access Control                                |
| Images     | Cloudinary (optional — graceful placeholder fallback)         |
| State      | React Context API                                             |

---

## 📁 Folder Structure

```
Final Year Trashup/
├── server/                     # Express API
│   ├── src/
│   │   ├── index.js            # App entry (mounts auth/users/pickups/dumps/recycle)
│   │   ├── config/             # db.js, cloudinary.js
│   │   ├── models/             # Mongoose schemas
│   │   ├── middleware/         # auth (JWT+RBAC), upload, error
│   │   ├── controllers/        # business logic
│   │   ├── routes/             # route definitions
│   │   ├── utils/              # token, asyncHandler, notify
│   │   └── seed/seed.js        # sample-data generator
│   └── .env.example
│
└── client/                     # React (Vite) app
    └── src/
        ├── main.jsx, App.jsx   # entry + router
        ├── api/client.js       # axios instance (+JWT interceptor)
        ├── context/            # AuthContext
        ├── components/         # layout, UI kit, admin manager
        ├── lib/                # ui helpers, nav config
        └── pages/              # landing, auth, citizen/, admin/, driver/
```

> Note: extra backend modules (smart bins, route optimisation, analytics, notifications, trucks,
> events) remain in `server/src` but are **not mounted** in this lean prototype. Mount their routes
> in `server/src/index.js` to enable them in a future iteration.

---

## 🗄️ Database Schema (active models)

- **User** — `name, email, password(hashed), role(citizen|driver|admin), phone, address, rewardPoints, recyclingImpactScore, licenseNumber, isAvailable, active`
- **PickupRequest** — `requestCode, user, wasteType, weightKg, address, location, scheduledDate/Time, status, driver, completedAt`
- **DumpReport** — `reportCode, user, description, image, location{lat,lng}, severity, status, driver, resolvedAt`
- **RecycleRequest** — `requestCode, user, material, weightKg, image, carbonSavedKg, impactScore, estimatedValue, status, driver, collectedAt`

Status workflows:
`pickup/recycle: pending → assigned → in-progress → completed/collected`
`dump: reported → assigned → in-progress → resolved`

---

## 🔌 API Design

All routes are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint                  | Role            | Purpose                       |
|--------|---------------------------|-----------------|-------------------------------|
| POST   | `/auth/register`          | public          | Citizen sign-up               |
| POST   | `/auth/login`             | public          | Login → JWT                   |
| GET    | `/auth/me`                | any             | Current user                  |
| PUT    | `/auth/me`                | any             | Update profile                |
| GET    | `/users?role=`            | admin           | List users                    |
| POST   | `/users`                  | admin           | Create driver/admin           |
| PUT    | `/users/:id`              | admin           | Update / (de)activate         |
| DELETE | `/users/:id`              | admin           | Remove user                   |
| POST   | `/pickups`                | citizen         | Create pickup                 |
| GET    | `/pickups`                | role-scoped     | List (own/assigned/all)       |
| PUT    | `/pickups/:id/assign`     | admin           | Assign driver                 |
| PUT    | `/pickups/:id/status`     | admin/driver    | Update status                 |
| POST   | `/dumps`                  | citizen (multipart) | Report dump (+image)      |
| GET/PUT| `/dumps` `/dumps/:id/*`   | role-scoped     | List / assign / status        |
| POST   | `/recycle`                | citizen (multipart) | Recycle request (+image)  |
| GET/PUT| `/recycle` `/recycle/:id/*`| role-scoped    | List / assign / status        |

---

## 🚀 Getting Started (local)

### Prerequisites
- Node.js 18+ and npm
- A free **MongoDB Atlas** cluster ([cloud.mongodb.com](https://cloud.mongodb.com))
- (Optional) a **Cloudinary** account for image hosting

### 1. Backend
```bash
cd server
cp .env.example .env          # then fill in MONGO_URI + JWT_SECRET
npm install
npm run seed                  # loads demo accounts + sample requests
npm run dev                   # → http://localhost:5000
```

### 2. Frontend
```bash
cd client
npm install
npm run dev                   # → http://localhost:5173  (proxies /api to :5000)
```

### Demo logins (after seeding) — password `Password123!`
| Role    | Email                |
|---------|----------------------|
| Admin   | `admin@transup.com`  |
| Driver  | `driver1@transup.com`|
| Citizen | `user1@transup.com`  |

---

## ☁️ Deployment

**Backend → Render / Railway**
1. Push the repo to GitHub.
2. New Web Service → root `server/` → Build `npm install` → Start `npm start`.
3. Add env vars from `.env.example` (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, Cloudinary keys).

**Frontend → Vercel / Netlify**
1. New project → root `client/` → Framework **Vite** → Build `npm run build` → Output `dist`.
2. Set `VITE_API_URL` to your deployed backend URL (e.g. `https://transup-api.onrender.com/api`).

Whitelist your host IP (or `0.0.0.0/0` for demos) in MongoDB Atlas → Network Access.

---

## 📜 License
MIT — built for educational / demonstration purposes.
