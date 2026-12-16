<div align="center">
  <img src="frontend/src/assets/planova-logo.png" alt="Planova" height="56" />
  <p><strong>Plan smarter. Work better. Achieve more.</strong></p>
  <p>
    An AI-powered full-stack SaaS task management and team collaboration platform featuring real-time synchronization, Kanban workflows, analytics, and an intelligent task guide.
  </p>
</div>

---

## Overview

**Planova** brings structured project execution, live team collaboration, and AI-guided task planning into one unified workspace. Built with a three-service architecture (**React + Vite** frontend, **Node.js + Express + Socket.io** API server, and **Python + FastAPI + Groq** AI microservice), it supports role-based workspaces for both **Workspace Admins** and **Team Members**.

---

## Key Features

- **Role-Based Workspaces (`Admin` & `Member`)**
  - JWT + HTTP-only cookie authentication, profile photo upload, and optional `ADMIN_JOIN_CODE` registration.
  - Dedicated Admin Console (`Dashboard`, `Overview`, `Manage Tasks`, `Create Task`, `Team Members`, `AI Task Guide`) and Member Workspace (`Dashboard`, `My Tasks`, `AI Task Guide`).
- **Interactive Kanban Board & Task Drawer**
  - Drag-and-drop columns (**Pending**, **In Progress**, **Completed**) powered by `@dnd-kit/core`.
  - Priority filtering, live search, checklist progress tracking, file/URL attachments, and a slide-over **Task Details Drawer**.
- **Real-Time Data Synchronization (Socket.io)**
  - Instant live updates across connected clients for task creation, edits, status moves, checklist toggles, team member changes, notifications, and per-task chat threads.
  - Automated hourly deadline checker emitting real-time notifications for tasks due within 24 hours.
- **AI Task Guide (FastAPI + Groq)**
  - Conversational AI assistant generating step-by-step execution plans, practical tips, and clickable resource links.
  - Admins can convert AI-generated steps directly into a pre-populated task checklist.
  - Includes a built-in fallback guide when no external Groq key is active.
- **Analytics, Reporting & Member Management**
  - KPI cards, task status donut chart, priority distribution bar chart, 7-day completion trend, smart multi-filters, and deadline risk indicators (`Safe`, `At Risk`, `Overdue`).
  - Export team performance summaries to `.xlsx` via `ExcelJS`, and safely add/remove workspace members.
- **Flexible Upgrade Checkout (Razorpay + Built-In Sandbox)**
  - Includes a 5-prompt free tier for AI Task Guide with **Pro** and **Premium** plans.
  - Automatically runs an interactive **Sandbox Checkout** when Razorpay keys are placeholders, or switches seamlessly to live/test **Razorpay** with HMAC-SHA256 verification when real keys are configured.
- **Polished SaaS UI**
  - Light & dark mode support (light by default), collapsible sidebar, `Ctrl+K` global workspace search, skeleton/brand loaders, confirmation dialogs, and toast notifications.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Framer Motion, Redux Toolkit, Redux Persist, `@dnd-kit/core`, Recharts, Lucide React, Socket.io Client, Axios |
| **Backend** | Node.js, Express 5, MongoDB, Mongoose, Socket.io, JSON Web Tokens, bcryptjs, Multer, ExcelJS, Razorpay SDK |
| **AI Service** | Python 3.12, FastAPI, Uvicorn, Groq Python SDK, Pydantic, python-dotenv |

---

## Architecture & Project Structure

```text
Planova/
├── frontend/                 # React + Vite SaaS UI (port 5173)
│   ├── public/               # Favicon & static public assets
│   └── src/
│       ├── assets/           # Planova logos, icon & carousel WebP illustrations
│       ├── components/       # Layout, Kanban, Drawer, Chat, Modals & UI primitives
│       ├── context/          # ThemeContext (Light/Dark mode)
│       ├── hooks/            # useSocketSync real-time event hook
│       ├── pages/            # Auth, Admin, User & Payment pages
│       ├── redux/            # Store & userSlice
│       ├── routes/           # Role-protected PrivateRoute
│       └── utils/            # Axios, Socket.io client, helpers & subscription utils
├── backend/                  # Express + Socket.io REST & WebSocket API (port 3000)
│   ├── controller/           # Auth, Task, Overview, Report, Message, Notification, User
│   ├── models/               # Mongoose schemas (User, Task, Message, Notification)
│   ├── routes/               # Express route modules (+ AI proxy & Payment routes)
│   ├── utils/                # JWT verification, Multer uploads & deadlineChecker
│   ├── index.js              # Express & HTTP server entry point
│   └── socket.js             # Socket.io room management & real-time emitters
└── ai-service/               # FastAPI + Groq microservice (port 8000)
    ├── logic/                # Recommendation personalization layer
    ├── routes/               # /ai/recommend endpoint
    ├── services/             # Groq LLM client & structured JSON extractor
    ├── main.py               # FastAPI entry point
    └── requirements.txt      # Python dependencies
```

---

## Getting Started

### Prerequisites
- **Node.js** v18+ and **npm**
- **Python** 3.10+
- **MongoDB** (Atlas connection URI or local MongoDB instance)
- **Groq API Key** *(optional — falls back to built-in task templates if omitted)*
- **Razorpay Test/Live Keys** *(optional — uses built-in Sandbox Checkout if omitted)*

### 1. Clone the Repository
```bash
git clone https://github.com/Preadtor-OJAS/Planova.git
cd Planova
```

### 2. Configure Environment Variables

**Backend (`backend/.env`):**
```bash
cp backend/.env.example backend/.env
```
Update `MONGO_URI`, `JWT_SECRET`, and `ADMIN_JOIN_CODE` in `backend/.env`.

**AI Service (`ai-service/.env`):**
```bash
cp ai-service/.env.example ai-service/.env
```
Add your `GROQ_API_KEY` in `ai-service/.env`.

**Frontend (`frontend/.env`):**
```bash
cp frontend/.env.example frontend/.env
```

### 3. Install & Run All Three Services

**Terminal 1 — AI Service (port `8000`):**
```bash
cd ai-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — Backend Server (port `3000`):**
```bash
cd backend
npm install
npm start
```

**Terminal 3 — Frontend App (port `5173`):**
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173/** in your browser. To create an admin account during signup, enter the `ADMIN_JOIN_CODE` configured in `backend/.env`; leave it blank to register as a standard team member.

---

## API Overview

| Service | Base Path | Key Endpoints |
| :--- | :--- | :--- |
| **Auth** | `/api/auth` | `POST /sign-up`, `POST /sign-in`, `POST /sign-out`, `GET /user-profile`, `PUT /update-profile`, `POST /upload-image` |
| **Tasks** | `/api/tasks` | `GET /`, `POST /create`, `GET /:id`, `PUT /:id`, `DELETE /:id`, `PUT /:id/status`, `PUT /:id/todo`, `PUT /update-status`, `GET /dashboard-data`, `GET /user-dashboard-data` |
| **Users** | `/api/users` | `GET /get-users`, `GET /:id`, `DELETE /:id` |
| **Overview** | `/api/overview` | `GET /stats`, `GET /analytics`, `GET /tasks` |
| **Reports** | `/api/reports` | `GET /export/tasks`, `GET /export/users` |
| **AI Proxy** | `/api/ai` | `POST /recommend` |
| **Payments** | `/api/payment` | `POST /create-order`, `POST /verify`, `POST /demo-complete` |
| **Messaging & Alerts** | `/api/messages`, `/api/notifications` | `GET /:taskId`, `POST /:taskId`, `GET /`, `PUT /mark-all-read` |

---

## License

This project was built for educational and portfolio purposes.
