# CareQ Backend REST API Documentation

The CareQ backend is built with Node.js and Express.js. It runs on `http://localhost:5001/api` by default to avoid macOS AirPlay Port 5000 conflicts.

---

## 🏥 Health Check

### Health Status
- **Method:** `GET`
- **URL:** `/health`
- **Purpose:** Verifies that the server is online.
- **Request Body:** None
- **Response:**
```json
{
  "success": true,
  "message": "CareQ backend is running"
}
```

---

## 🔑 Authentication

### Register Patient
- **Method:** `POST`
- **URL:** `/auth/register`
- **Purpose:** Registers a new patient.
- **Request Body:**
```json
{
  "name": "Rahul Sharma",
  "email": "patient@careq.com",
  "password": "password123",
  "role": "patient"
}
```
- **Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "USR-1724813589",
    "name": "Rahul Sharma",
    "email": "patient@careq.com",
    "role": "patient",
    "patientId": "PAT-8842"
  }
}
```

### Login
- **Method:** `POST`
- **URL:** `/auth/login`
- **Purpose:** Authenticates user and returns JWT.
- **Request Body:**
```json
{
  "email": "patient@careq.com",
  "password": "password123"
}
```
- **Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "USR-1724813589",
    "name": "Rahul Sharma",
    "email": "patient@careq.com",
    "role": "patient",
    "patientId": "PAT-8842"
  }
}
```

### Current User Profile
- **Method:** `GET`
- **URL:** `/auth/me`
- **Purpose:** Fetches the logged-in user profile from JWT token.
- **Headers:** `Authorization: Bearer <token>`
- **Response:**
```json
{
  "success": true,
  "user": {
    "id": "USR-1724813589",
    "name": "Rahul Sharma",
    "email": "patient@careq.com",
    "role": "patient",
    "patientId": "PAT-8842"
  }
}
```

---

## 👨‍⚕️ Doctors

### List Doctors
- **Method:** `GET`
- **URL:** `/doctors`
- **Purpose:** Fetches doctors with search, department, and max wait filters.
- **Query Parameters:**
  - `search`: Filter by name, specialty, or department.
  - `department`: Filter by department ID or name.
  - `availability`: `today` (shows active today).
  - `maxWait`: Filter by maximum wait time in minutes.
- **Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "DOC-01",
      "name": "Dr. Priya Sharma",
      "specialization": "Cardiology",
      "department": "Cardiology",
      "departmentId": "DEP-CARDIO",
      "room": "Consultation Room 2",
      "experience": "12 years experience",
      "rating": 4.8,
      "servingToken": "Q-018",
      "queueCount": 8,
      "estimatedWait": 25
    }
  ]
}
```

### Smart Doctor Recommendation
- **Method:** `GET`
- **URL:** `/doctors/recommended`
- **Purpose:** Compares doctors in the same department and recommends the one with the lowest queue wait.
- **Response:**
```json
{
  "success": true,
  "primary": { "name": "Dr. Arvind Patel", "estimatedWait": 48 },
  "recommended": { "name": "Dr. Priya Sharma", "estimatedWait": 12 },
  "reason": "A similar available doctor has a shorter waiting time.",
  "savingMinutes": 36
}
```

---

## 📅 Appointments & Slot Selection

### Available Slots with Queue Levels
- **Method:** `GET`
- **URL:** `/appointments/available-slots/:doctorId`
- **Purpose:** Retrieves time slots with wait levels and recommendations.
- **Response:**
```json
{
  "success": true,
  "doctorId": "DOC-01",
  "doctorName": "Dr. Priya Sharma",
  "slots": [
    {
      "time": "10:00 AM",
      "traffic": "high",
      "wait": 42,
      "queueLevel": "high",
      "isRecommended": false
    },
    {
      "time": "02:30 PM",
      "traffic": "low",
      "wait": 8,
      "queueLevel": "low",
      "isRecommended": true
    }
  ]
}
```

### Book Appointment
- **Method:** `POST`
- **URL:** `/appointments`
- **Purpose:** Books an appointment and generates a queue token (e.g. `Q-027`).
- **Request Body:**
```json
{
  "doctorId": "DOC-01",
  "appointmentTime": "02:30 PM",
  "appointmentDate": "28 August 2026",
  "patientId": "PAT-8842"
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Your appointment is confirmed.",
  "appointment": {
    "id": "APT-4284",
    "patientId": "PAT-8842",
    "doctorId": "DOC-01",
    "token": "Q-027",
    "status": "WAITING",
    "estimatedWait": 28
  },
  "queueToken": "Q-027"
}
```

---

## 📡 Live Queue System

### Track Live Queue
- **Method:** `GET`
- **URL:** `/queue/:token`
- **Purpose:** Tracks patients ahead and wait times in real time.
- **Response:**
```json
{
  "success": true,
  "token": "Q-027",
  "currentServing": "Q-021",
  "patientsAhead": 6,
  "estimatedWait": 24,
  "status": "WAITING",
  "message": "Currently in live queue."
}
```

### Patient Kiosk Check-In
- **Method:** `PATCH`
- **URL:** `/queue/:token/check-in`
- **Purpose:** Performs QR/Kiosk check-in, updating journey status.
- **Response:**
```json
{
  "success": true,
  "checkInStatus": true,
  "token": "Q-027",
  "message": "Check-in successful. Your queue is being tracked."
}
```

### Smart Arrival Advice
- **Method:** `GET`
- **URL:** `/queue/:token/smart-arrival`
- **Purpose:** Calculates arrival recommendation closer to consultation time.
- **Response:**
```json
{
  "success": true,
  "appointmentTime": "11:30 AM",
  "estimatedWait": 18,
  "recommendedArrivalTime": "11:20 AM",
  "countdown": "42:15",
  "message": "You don't need to arrive too early. Arrive closer to your consultation time."
}
```

---

## 🗺 Patient Journey Timeline

### Get Journey Timeline
- **Method:** `GET`
- **URL:** `/journey/:appointmentId`
- **Purpose:** Retrieves the 5-stage patient journey.
- **Response:**
```json
{
  "success": true,
  "data": {
    "stages": [
      { "id": "step-reg", "name": "Registration", "status": "COMPLETED" },
      { "id": "step-vitals", "name": "Vitals", "status": "COMPLETED" },
      { "id": "step-lab", "name": "Laboratory", "status": "CURRENT" }
    ],
    "totalEstimatedHospitalTime": 58
  }
}
```

---

## 📈 Admin Operations & Optimization

### Admin KPI Summary
- **Method:** `GET`
- **URL:** `/admin/dashboard`
- **Response:**
```json
{
  "success": true,
  "totalPatientsToday": 1248,
  "averageWaitingTime": "18 minutes",
  "queueEfficiency": "91%",
  "noShowRate": "7%",
  "peakHour": "10:00 AM – 12:00 PM"
}
```

### AI Bottleneck Optimization
- **Method:** `POST`
- **URL:** `/admin/optimize-queue/:departmentId`
- **Purpose:** Reduces waiting time in overcrowded departments.
- **Response:**
```json
{
  "success": true,
  "before": 54,
  "after": 32,
  "message": "Queue optimized successfully"
}
```

---

## 🎯 Demo & Simulation Controllers

### Reset Simulation
- **Method:** `POST`
- **URL:** `/demo/reset`
- **Response:**
```json
{
  "success": true,
  "message": "CareQ Demo state reset successfully"
}
```

### Advance Simulation Step
- **Method:** `POST`
- **URL:** `/demo/next`
- **Response:**
```json
{
  "success": true,
  "message": "Simulated advance to token # Q-019",
  "data": {
    "nextToken": "Q-019",
    "patientsAhead": 5,
    "estimatedWait": 20
  }
}
```
