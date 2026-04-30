# 🌿 Avartana Care — AI-Powered Ayurvedic Therapy Management Platform

A full-stack, production-ready web application for managing Ayurvedic therapy centers with AI-powered recommendations, role-based dashboards, real-time features, and comprehensive management tools.

---

## 🗂️ Project Structure

```
avartana-care/
├── frontend/                     # React.js Admin Panel
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── DashboardLayout.js   # Shared sidebar + topbar
│   │   │       └── UI.js                # Reusable components
│   │   ├── context/
│   │   │   └── AuthContext.js           # Global auth state
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.js
│   │   │   │   └── RegisterPage.js
│   │   │   ├── patient/
│   │   │   │   ├── PatientDashboard.js
│   │   │   │   ├── PatientAppointments.js
│   │   │   │   ├── PatientPrescriptions.js
│   │   │   │   ├── PatientProgress.js
│   │   │   │   └── PatientNotifications.js
│   │   │   ├── doctor/
│   │   │   │   ├── DoctorDashboard.js
│   │   │   │   ├── DoctorPatients.js
│   │   │   │   ├── DoctorAttendance.js
│   │   │   │   ├── DoctorAppointments.js
│   │   │   │   └── DoctorPrescriptions.js
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.js
│   │   │       ├── AdminUsers.js
│   │   │       ├── AdminAppointments.js
│   │   │       ├── AdminBeds.js
│   │   │       ├── AdminAnalytics.js
│   │   │       └── AdminCenters.js
│   │   ├── services/
│   │   │   └── api.js                   # All API calls (Axios)
│   │   ├── App.js
│   │   └── index.js
│   ├── tailwind.config.js
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
│
├── backend/                             # Node.js + Express API
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── appointmentController.js
│   │   └── mainController.js            # Prescriptions, Beds, Notifications, AI...
│   ├── middleware/
│   │   └── auth.js                      # JWT + RBAC middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Appointment.js
│   │   └── index.js                     # Therapy, Prescription, Bed, Notification, Center
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── appointments.js
│   │   ├── therapies.js
│   │   ├── prescriptions.js
│   │   ├── attendance.js
│   │   ├── beds.js
│   │   ├── notifications.js
│   │   ├── analytics.js
│   │   └── ai.js
│   ├── utils/
│   │   └── seed.js                      # Database seeder
│   ├── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
│
└── docker-compose.yml
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)
- npm or yarn

### Method 1: Manual Setup

#### 1. Clone and setup Backend
```bash
cd avartana-care/backend
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run seed        # Seed demo data
npm run dev         # Start on port 5000
```

#### 2. Setup Frontend
```bash
cd avartana-care/frontend
npm install
npm start           # Start on port 3000
```

### Method 2: Docker Compose
```bash
cd avartana-care
docker-compose up --build
```

Access: http://localhost:3000

---

## 🔐 Login Credentials (After Seeding)

| Role    | Email                        | Password    |
|---------|------------------------------|-------------|
| Admin   | admin@avartanacare.com       | Admin@123   |
| Doctor  | doctor@avartanacare.com      | Doctor@123  |
| Doctor  | doctor2@avartanacare.com     | Doctor@123  |
| Patient | patient@avartanacare.com     | Patient@123 |
| Patient | patient2@avartanacare.com    | Patient@123 |

---

## 📡 API Reference

### Authentication
```
POST /api/auth/register     Register new user
POST /api/auth/login        Login (returns JWT)
GET  /api/auth/me           Get current user (protected)
PUT  /api/auth/change-password
```

### Users (Admin)
```
GET    /api/users           List all users (filterable by role, search)
GET    /api/users/:id       Get user by ID
PUT    /api/users/:id       Update user
PATCH  /api/users/:id/toggle-status   Activate/Deactivate
GET    /api/users/doctors   List all doctors
GET    /api/users/doctor-patients/:id  Doctor's patients
POST   /api/users/assign-doctor        Assign doctor to patient
```

### Appointments
```
GET    /api/appointments           List appointments (role-filtered)
GET    /api/appointments/upcoming  Upcoming 5 appointments
POST   /api/appointments           Create appointment (auto-assigns bed)
PUT    /api/appointments/:id       Update (marks progress on complete)
PATCH  /api/appointments/:id/cancel Cancel with reason
```

### Prescriptions
```
GET    /api/prescriptions          List (role-filtered)
POST   /api/prescriptions          Create (Doctor/Admin only)
PUT    /api/prescriptions/:id      Update
```

### Attendance
```
GET    /api/attendance             List with month/year/doctor filter
POST   /api/attendance             Mark/update attendance
```

### Beds
```
GET    /api/beds                   List (filter by center, status)
POST   /api/beds                   Create bed (Admin)
PUT    /api/beds/:id               Update bed status
```

### Notifications
```
GET    /api/notifications          Get user's notifications
PATCH  /api/notifications/:id/read Mark as read ('all' for bulk)
```

### Analytics (Admin)
```
GET    /api/analytics              Full platform stats + chart data
GET    /api/analytics/centers      List centers
POST   /api/analytics/centers      Create center
```

### AI (Placeholder)
```
POST   /api/ai/recommend           Get AI therapy recommendations by dosha
```

---

## 🗄️ MongoDB Schema

### Users Collection
- `name`, `email`, `password` (hashed), `role`, `phone`, `isActive`
- `patientProfile`: dosha, therapyProgress, assignedDoctor, medicalHistory, allergies
- `doctorProfile`: specialization, experience, availability schedule

### Appointments Collection
- `patient`, `doctor`, `therapy`, `center`, `bed` (references)
- `date`, `startTime`, `endTime`, `status`, `type`
- `vitals`, `sessionNotes`, `followUpDate`

### Therapies Collection
- `name`, `category`, `duration`, `sessionDuration`, `benefits`
- `recommendedFor` (dosha types), `price`

### Prescriptions Collection
- `medicines[]`: name, dosage, frequency, duration, timing
- `therapyPlan`, `dietaryAdvice[]`, `restrictions[]`, `followUpDate`

### Attendance Collection
- `doctor`, `date`, `status`, `checkIn`, `checkOut`, `leaveType`

### Beds Collection
- `bedNumber`, `center`, `room`, `floor`, `type`
- `status`: available | occupied | maintenance | reserved
- `currentPatient`, `currentAppointment`

### Notifications Collection
- `recipient`, `title`, `message`, `type`, `priority`, `isRead`

### Centers Collection
- `name`, `address`, `city`, `totalBeds`, `availableBeds`, `facilities`

---

## 🎨 Features by Role

### 👤 Patient
- Dashboard with therapy progress bars & AI wellness score
- View upcoming appointments
- View/download prescriptions
- Track therapy milestones
- Notification center with read/unread state

### 🧑‍⚕️ Doctor
- Dashboard with today's schedule
- One-click attendance marking (Present/Half-day/Absent)
- Patient list with interactive progress update slider
- Appointment management (Complete/In-Progress)
- Full prescription writer with multi-medicine form

### 🛠️ Admin
- Analytics dashboard with Recharts (bar, pie, line charts)
- User management with CRUD + activate/deactivate
- Visual bed grid with color-coded status
- Appointment scheduler with conflict detection
- Center management
- Real-time occupancy bar visualization

---

## 🤖 AI Integration (Placeholder)

The `/api/ai/recommend` endpoint simulates Vertex AI/TensorFlow:
- Takes patient's dosha + symptoms as input
- Returns therapy recommendations, dietary plan, lifestyle advice
- Returns wellness risk score (0–100) and confidence level
- Ready to be wired to real Vertex AI endpoint via `VERTEX_AI_ENDPOINT` env var

To integrate real Vertex AI:
```javascript
// In backend/controllers/mainController.js → getAIRecommendations()
// Replace the mock logic with:
const { PredictionServiceClient } = require('@google-cloud/aiplatform');
const client = new PredictionServiceClient();
const [response] = await client.predict({ endpoint, instances, parameters });
```

---

## 🔧 Environment Variables

```env
# Backend (.env)
PORT=5000
MONGODB_URI=mongodb://localhost:27017/avartana_care
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000

# Firebase Admin (for real-time features)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email

# Vertex AI
VERTEX_AI_PROJECT=your-gcp-project
VERTEX_AI_ENDPOINT=your-endpoint-id

# Frontend (.env)
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_FIREBASE_API_KEY=your-firebase-api-key
```

---

## 🌐 Multilingual Ready

The UI structure supports i18n. To add languages:
1. Install `react-i18next`
2. Create `/src/locales/en.json`, `/src/locales/hi.json`, `/src/locales/ml.json`
3. Wrap text in `t('key')` calls
4. Use `patientProfile.preferredLanguage` from DB to set default

---

## 📦 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, React Router 6 |
| Charts | Recharts |
| HTTP Client | Axios |
| Backend | Node.js, Express 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Real-time | Firebase Firestore (structure ready) |
| AI | Vertex AI placeholder (REST) |
| Containerization | Docker + Docker Compose |
| Web Server | Nginx (production) |
