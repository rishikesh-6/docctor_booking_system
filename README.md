# DocCare - Full-Stack Doctor Appointment Booking System (Unified)

DocCare is a medical appointment booking platform built with **React.js**, **Node.js**, **Express.js**, **MongoDB**, and **Socket.IO**.

The application has been **concatenated and unified**: the Node/Express backend now directly serves both the REST API / WebSockets and the compiled React production application on a single port (`http://localhost:5000`).

---

## 🌟 Architecture Summary

- **Unified Single Server**:
  - Express serves the compiled React single page application (`frontend/dist`) at `/`.
  - All client routes (`/doctors`, `/login`, `/register`, `/patient`, `/doctor`, `/admin`, etc.) cleanly fall back to `index.html`.
  - API endpoints remain mounted at `/api/*`.
  - Real-time communication is handled by `Socket.IO` on the same HTTP server instance.
  - Auto-seeds realistic doctors, patients, and initial appointments into MongoDB (with automatic in-memory fallback if a local MongoDB service is not running).

---

## 🚀 Running the Unified Application

From the root project directory:

### 1. Build & Run in One Step
```bash
npm run build
npm start
```

### 2. Access the Application
Open your browser and navigate to:
**[http://localhost:5000](http://localhost:5000)**

---

## 👨‍💻 Development Mode (Separate Watchers)
If you wish to develop with hot module reloading:

- **Run Backend in watch mode**:
  ```bash
  npm run dev:backend
  ```
- **Run Frontend with Vite live reload**:
  ```bash
  npm run dev:frontend
  ```

---

## 🔑 Pre-Seeded Test Credentials

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@doccare.com` | `adminpassword123` |
| **Doctor** | `doctor@doccare.com` | `doctorpassword123` |
| **Patient** | `patient@doccare.com` | `patientpassword123` |

*(One-click demo login buttons are provided on the `/login` page).*
