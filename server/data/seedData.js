/**
 * CareQ Seed Data
 */

const seedData = {
  // Demo Users
  users: [
    {
      id: "USR-001",
      name: "Rahul Sharma",
      email: "patient@careq.com",
      password: "password123", // Will be hashed in controllers/memoryStore
      role: "patient",
      patientId: "PAT-8842"
    },
    {
      id: "USR-002",
      name: "Dr. Priya Sharma",
      email: "doctor@careq.com",
      password: "password123",
      role: "doctor",
      doctorId: "DOC-01"
    },
    {
      id: "USR-003",
      name: "Hospital Administrator",
      email: "admin@careq.com",
      password: "password123",
      role: "admin"
    }
  ],

  // Hospital Info & KPIs
  hospitalInfo: {
    name: "CityCare Multi-Specialty Hospital",
    city: "Bangalore Central",
    emergencyContact: "+91 (080) 4567-9911 / Toll Free: 108",
    emergencyLocation: "Ground Floor, Trauma Wing - Gate 1",
    totalPatientsToday: 1248,
    averageWaitingTime: 18,
    queueEfficiency: 91,
    noShowRate: 7,
    peakHour: "10:00 AM – 12:00 PM"
  },

  // Logged-in Patient Profile
  patient: {
    id: "PAT-8842",
    userId: "USR-001",
    name: "Rahul Sharma",
    age: 34,
    gender: "Male",
    bloodGroup: "O+",
    phone: "+91 98765 43210",
    email: "rahul.sharma@example.com",
    address: "Indiranagar, Bangalore",
    emergencyContact: "Anjali Sharma (+91 98765 43211)",
    hasActiveAppointment: true,
    token: "Q-024",
    appointmentTime: "10:30 AM",
    appointmentDate: "28 August 2026",
    doctorId: "DOC-01",
    departmentId: "DEP-CARDIO",
    room: "Consultation Room 2",
    status: "WAITING",
    isCheckedIn: false,
    checkInTime: null,
    smartArrival: {
      scheduledTime: "10:30 AM",
      recommendedArrivalTime: "10:20 AM",
      bufferMinutes: 10,
      initialWaitEstimate: 25
    }
  },

  // Departments List
  departments: [
    {
      id: "DEP-GENMED",
      name: "General Medicine",
      departmentName: "General Medicine",
      icon: "stethoscope",
      floor: "1st Floor - Wing A",
      currentWait: 12,
      waitingTime: 12,
      activeDoctors: 4,
      servingCount: 14,
      waitingCount: 6,
      patientCount: 20,
      status: "low",
      queueLevel: "LOW",
      bestTimeToday: "1:30 PM – 3:30 PM",
      recommendedTime: "1:30 PM – 3:30 PM",
      avgConsultationTime: 10,
      description: "Primary care, fever clinic, routine checkups, diagnostic triage."
    },
    {
      id: "DEP-CARDIO",
      name: "Cardiology",
      departmentName: "Cardiology",
      icon: "heart-pulse",
      floor: "2nd Floor - Wing B",
      currentWait: 28,
      waitingTime: 28,
      activeDoctors: 3,
      servingCount: 18,
      waitingCount: 15,
      patientCount: 33,
      status: "moderate",
      queueLevel: "MEDIUM",
      bestTimeToday: "2:00 PM – 3:30 PM",
      recommendedTime: "2:00 PM – 3:30 PM",
      avgConsultationTime: 15,
      description: "Echocardiogram, ECG, cardiac consultation, hypertension clinic."
    },
    {
      id: "DEP-NEURO",
      name: "Neurology",
      departmentName: "Neurology",
      icon: "brain",
      floor: "3rd Floor - Wing C",
      currentWait: 54,
      waitingTime: 54,
      activeDoctors: 2,
      servingCount: 18,
      waitingCount: 28,
      patientCount: 46,
      status: "high",
      queueLevel: "HIGH",
      bestTimeToday: "4:00 PM – 5:30 PM",
      recommendedTime: "4:00 PM – 5:30 PM",
      avgConsultationTime: 20,
      description: "Stroke care, migraine specialist, EEG & neurological assessment."
    },
    {
      id: "DEP-PEDIA",
      name: "Pediatrics",
      departmentName: "Pediatrics",
      icon: "baby",
      floor: "1st Floor - Wing C",
      currentWait: 9,
      waitingTime: 9,
      activeDoctors: 3,
      servingCount: 12,
      waitingCount: 4,
      patientCount: 16,
      status: "low",
      queueLevel: "LOW",
      bestTimeToday: "11:00 AM – 1:00 PM",
      recommendedTime: "11:00 AM – 1:00 PM",
      avgConsultationTime: 10,
      description: "Child healthcare, immunization, infant nutrition, developmental clinic."
    },
    {
      id: "DEP-ORTHO",
      name: "Orthopedics",
      departmentName: "Orthopedics",
      icon: "bone",
      floor: "Ground Floor - Wing B",
      currentWait: 22,
      waitingTime: 22,
      activeDoctors: 3,
      servingCount: 19,
      waitingCount: 11,
      patientCount: 30,
      status: "moderate",
      queueLevel: "MEDIUM",
      bestTimeToday: "1:00 PM – 2:30 PM",
      recommendedTime: "1:00 PM – 2:30 PM",
      avgConsultationTime: 12,
      description: "Joint pain, fracture clinic, sports injury, spine care."
    },
    {
      id: "DEP-DERMA",
      name: "Dermatology",
      departmentName: "Dermatology",
      icon: "sparkles",
      floor: "2nd Floor - Wing A",
      currentWait: 14,
      waitingTime: 14,
      activeDoctors: 2,
      servingCount: 9,
      waitingCount: 5,
      patientCount: 14,
      status: "low",
      queueLevel: "LOW",
      bestTimeToday: "3:00 PM – 4:30 PM",
      recommendedTime: "3:00 PM – 4:30 PM",
      avgConsultationTime: 10,
      description: "Skin conditions, allergy clinic, cosmetic dermatology, hair & nail care."
    }
  ],

  // Doctors Roster
  doctors: [
    {
      id: "DOC-01",
      name: "Dr. Priya Sharma",
      specialization: "Cardiology",
      department: "Cardiology",
      departmentId: "DEP-CARDIO",
      qualifications: "MD, DM (Cardiology), FACC",
      experience: "12 years experience",
      rating: 4.8,
      reviewsCount: 340,
      hospital: "CityCare Hospital",
      consultationRoom: "Consultation Room 2",
      room: "Consultation Room 2",
      consultationFee: "₹800 ($50)",
      availableDays: "Mon, Tue, Wed, Thu, Fri, Sat",
      avatar: "https://images.unsplash.com/photo-1594824813589-399859f518e9?auto=format&fit=crop&q=80&w=300",
      servingToken: "Q-018",
      currentServing: "Q-018",
      currentQueue: 8,
      queueCount: 8,
      estimatedWait: 25,
      status: "Available",
      queueList: ["Q-018", "Q-019", "Q-020", "Q-021", "Q-022", "Q-023", "Q-024", "Q-025"],
      availableSlots: [
        { time: "10:00 AM", traffic: "high", wait: 42, queueLevel: "high", label: "High Queue 🔴", isRecommended: false },
        { time: "10:30 AM", traffic: "moderate", wait: 25, queueLevel: "medium", label: "Moderate Queue 🟡", isRecommended: false, isBookedByCurrent: true },
        { time: "11:30 AM", traffic: "moderate", wait: 21, queueLevel: "medium", label: "Medium Queue 🟡", isRecommended: false },
        { time: "02:30 PM", traffic: "low", wait: 8, queueLevel: "low", label: "Low Queue 🟢", isRecommended: true, recommended: true }
      ],
      availability: {
        today: [
          { time: "10:00 AM", status: "Available", traffic: "high", wait: 42, isRecommended: false },
          { time: "10:30 AM", status: "Available", traffic: "moderate", wait: 25, isRecommended: false },
          { time: "11:30 AM", status: "Available", traffic: "moderate", wait: 21, isRecommended: false },
          { time: "02:30 PM", status: "Available", traffic: "low", wait: 8, isRecommended: true }
        ],
        tomorrow: [
          { time: "09:30 AM", status: "Available", traffic: "low", wait: 10, isRecommended: true },
          { time: "12:00 PM", status: "Available", traffic: "moderate", wait: 18, isRecommended: false },
          { time: "04:00 PM", status: "Available", traffic: "low", wait: 8, isRecommended: true }
        ]
      }
    },
    {
      id: "DOC-02",
      name: "Dr. Arvind Patel",
      specialization: "Cardiology (Interventional)",
      department: "Cardiology",
      departmentId: "DEP-CARDIO",
      qualifications: "MD, DNB (Cardio)",
      experience: "16 years experience",
      rating: 4.8,
      reviewsCount: 420,
      hospital: "CityCare Hospital",
      consultationRoom: "Consultation Room 4",
      room: "Consultation Room 4",
      consultationFee: "₹900 ($55)",
      availableDays: "Mon, Wed, Fri",
      avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300",
      servingToken: "Q-011",
      currentServing: "Q-011",
      currentQueue: 32,
      queueCount: 32,
      estimatedWait: 48,
      status: "Available",
      queueList: ["Q-011", "Q-012", "Q-013", "Q-014", "Q-015"],
      availableSlots: [
        { time: "09:30 AM", traffic: "high", wait: 48, queueLevel: "high", isRecommended: false },
        { time: "11:00 AM", traffic: "high", wait: 38, queueLevel: "high", isRecommended: false },
        { time: "03:00 PM", traffic: "low", wait: 12, queueLevel: "low", isRecommended: true, recommended: true }
      ]
    },
    {
      id: "DOC-03",
      name: "Dr. Rajesh Iyer",
      specialization: "Neurology",
      department: "Neurology",
      departmentId: "DEP-NEURO",
      qualifications: "DM (Neurology), AIIMS",
      experience: "15 years experience",
      rating: 4.9,
      reviewsCount: 290,
      hospital: "CityCare Hospital",
      consultationRoom: "Consultation Room 7",
      room: "Consultation Room 7",
      consultationFee: "₹1000 ($60)",
      availableDays: "Mon, Tue, Thu, Fri",
      avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300",
      servingToken: "N-014",
      currentServing: "N-014",
      currentQueue: 18,
      queueCount: 18,
      estimatedWait: 54,
      status: "Available",
      queueList: ["N-014", "N-015", "N-016", "N-017"],
      availableSlots: [
        { time: "10:00 AM", traffic: "high", wait: 58, queueLevel: "high", isRecommended: false },
        { time: "11:30 AM", traffic: "high", wait: 54, queueLevel: "high", isRecommended: false },
        { time: "04:30 PM", traffic: "moderate", wait: 30, queueLevel: "medium", isRecommended: true, recommended: true }
      ]
    },
    {
      id: "DOC-04",
      name: "Dr. Ananya Roy",
      specialization: "Neurology (Associate)",
      department: "Neurology",
      departmentId: "DEP-NEURO",
      qualifications: "MD, DNB (Neurology)",
      experience: "8 years experience",
      rating: 4.7,
      reviewsCount: 180,
      hospital: "CityCare Hospital",
      consultationRoom: "Consultation Room 8",
      room: "Consultation Room 8",
      consultationFee: "₹800 ($50)",
      availableDays: "Daily",
      avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300",
      servingToken: "N-008",
      currentServing: "N-008",
      currentQueue: 6,
      queueCount: 6,
      estimatedWait: 18,
      status: "Available",
      queueList: ["N-008", "N-009", "N-010"],
      availableSlots: [
        { time: "10:30 AM", traffic: "low", wait: 15, queueLevel: "low", isRecommended: true, recommended: true },
        { time: "01:00 PM", traffic: "low", wait: 12, queueLevel: "low", isRecommended: true, recommended: true },
        { time: "03:30 PM", traffic: "low", wait: 14, queueLevel: "low", isRecommended: true, recommended: true }
      ]
    },
    {
      id: "DOC-05",
      name: "Dr. Sunita Deshmukh",
      specialization: "General Medicine",
      department: "General Medicine",
      departmentId: "DEP-GENMED",
      qualifications: "MBBS, MD (Internal Medicine)",
      experience: "10 years experience",
      rating: 4.8,
      reviewsCount: 510,
      hospital: "CityCare Hospital",
      consultationRoom: "Consultation Room 1",
      room: "Consultation Room 1",
      consultationFee: "₹600 ($40)",
      availableDays: "Mon to Sat",
      avatar: "https://images.unsplash.com/photo-1594824813630-d3cb0131495c?auto=format&fit=crop&q=80&w=300",
      servingToken: "M-019",
      currentServing: "M-019",
      currentQueue: 5,
      queueCount: 5,
      estimatedWait: 12,
      status: "Available",
      queueList: ["M-019", "M-020", "M-021"],
      availableSlots: [
        { time: "09:00 AM", traffic: "moderate", wait: 20, queueLevel: "medium", isRecommended: false },
        { time: "11:30 AM", traffic: "low", wait: 10, queueLevel: "low", isRecommended: true, recommended: true },
        { time: "02:00 PM", traffic: "low", wait: 8, queueLevel: "low", isRecommended: true, recommended: true }
      ]
    },
    {
      id: "DOC-06",
      name: "Dr. Vikram Malhotra",
      specialization: "Orthopedics",
      department: "Orthopedics",
      departmentId: "DEP-ORTHO",
      qualifications: "MS (Ortho), Fellowship Arthroscopy",
      experience: "14 years experience",
      rating: 4.8,
      reviewsCount: 310,
      hospital: "CityCare Hospital",
      consultationRoom: "Consultation Room 5",
      room: "Consultation Room 5",
      consultationFee: "₹850 ($52)",
      availableDays: "Mon, Tue, Thu, Fri, Sat",
      avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300",
      servingToken: "OR-015",
      currentServing: "OR-015",
      currentQueue: 9,
      queueCount: 9,
      estimatedWait: 22,
      status: "Available",
      queueList: ["OR-015", "OR-016", "OR-017"],
      availableSlots: [
        { time: "10:15 AM", traffic: "moderate", wait: 25, queueLevel: "medium", isRecommended: false },
        { time: "01:30 PM", traffic: "low", wait: 12, queueLevel: "low", isRecommended: true, recommended: true },
        { time: "04:00 PM", traffic: "low", wait: 10, queueLevel: "low", isRecommended: true, recommended: true }
      ]
    },
    {
      id: "DOC-07",
      name: "Dr. Kavita Nair",
      specialization: "Pediatrics",
      department: "Pediatrics",
      departmentId: "DEP-PEDIA",
      qualifications: "MD (Pediatrics), DCH",
      experience: "9 years experience",
      rating: 4.9,
      reviewsCount: 450,
      hospital: "CityCare Hospital",
      consultationRoom: "Consultation Room 3",
      room: "Consultation Room 3",
      consultationFee: "₹700 ($45)",
      availableDays: "Daily",
      avatar: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&q=80&w=300",
      servingToken: "P-009",
      currentServing: "P-009",
      currentQueue: 3,
      queueCount: 3,
      estimatedWait: 9,
      status: "Available",
      queueList: ["P-009", "P-010", "P-011"],
      availableSlots: [
        { time: "10:00 AM", traffic: "low", wait: 10, queueLevel: "low", isRecommended: true, recommended: true },
        { time: "11:30 AM", traffic: "low", wait: 8, queueLevel: "low", isRecommended: true, recommended: true },
        { time: "03:00 PM", traffic: "low", wait: 6, queueLevel: "low", isRecommended: true, recommended: true }
      ]
    },
    {
      id: "DOC-08",
      name: "Dr. Rohan Mehra",
      specialization: "Dermatology",
      department: "Dermatology",
      departmentId: "DEP-DERMA",
      qualifications: "MD (Dermatology, Venereology)",
      experience: "11 years experience",
      rating: 4.8,
      reviewsCount: 270,
      hospital: "CityCare Hospital",
      consultationRoom: "Consultation Room 6",
      room: "Consultation Room 6",
      consultationFee: "₹750 ($48)",
      availableDays: "Tue, Wed, Thu, Sat",
      avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300",
      servingToken: "D-009",
      currentServing: "D-009",
      currentQueue: 5,
      queueCount: 5,
      estimatedWait: 14,
      status: "Available",
      queueList: ["D-009", "D-010", "D-011"],
      availableSlots: [
        { time: "11:00 AM", traffic: "moderate", wait: 16, queueLevel: "medium", isRecommended: false },
        { time: "02:00 PM", traffic: "low", wait: 10, queueLevel: "low", isRecommended: true, recommended: true },
        { time: "04:30 PM", traffic: "low", wait: 8, queueLevel: "low", isRecommended: true, recommended: true }
      ]
    }
  ],

  // Appointments
  appointments: [
    {
      id: "APT-1001",
      patientId: "PAT-8842",
      doctorId: "DOC-01",
      doctorName: "Dr. Priya Sharma",
      department: "Cardiology",
      hospital: "CityCare Hospital",
      room: "Consultation Room 2",
      appointmentDate: "28 August 2026",
      appointmentTime: "10:30 AM",
      token: "Q-024",
      status: "WAITING",
      estimatedWait: 25,
      checkInStatus: false,
      isUpcoming: true,
      consultationFee: "₹800 ($50)"
    },
    {
      id: "APT-0982",
      patientId: "PAT-8842",
      doctorId: "DOC-05",
      doctorName: "Dr. Sunita Deshmukh",
      department: "General Medicine",
      hospital: "CityCare Hospital",
      room: "Consultation Room 1",
      appointmentDate: "14 August 2026",
      appointmentTime: "11:00 AM",
      token: "M-014",
      status: "COMPLETED",
      estimatedWait: 0,
      checkInStatus: true,
      isUpcoming: false,
      consultationFee: "₹600 ($40)",
      summary: "Routine annual health checkup & blood workup review."
    },
    {
      id: "APT-0841",
      patientId: "PAT-8842",
      doctorId: "DOC-08",
      doctorName: "Dr. Rohan Mehra",
      department: "Dermatology",
      hospital: "CityCare Hospital",
      room: "Consultation Room 6",
      appointmentDate: "02 July 2026",
      appointmentTime: "03:30 PM",
      token: "D-009",
      status: "COMPLETED",
      estimatedWait: 0,
      checkInStatus: true,
      isUpcoming: false,
      consultationFee: "₹700 ($45)",
      summary: "Seasonal skin allergy consultation. Prescribed topical cream."
    }
  ],

  // Patient Journey Stages
  patientJourney: [
    {
      id: "step-reg",
      name: "Registration",
      title: "Registration & Digital Token",
      location: "Central Reception Kiosk",
      estimatedTime: 5,
      actualTime: 5,
      status: "COMPLETED",
      timeCompleted: "10:05 AM",
      details: "Identity verified, digital token Q-024 generated via CareQ."
    },
    {
      id: "step-vitals",
      name: "Vitals",
      title: "Vitals & Triage Screening",
      location: "Nursing Station 2",
      estimatedTime: 8,
      actualTime: 8,
      status: "COMPLETED",
      timeCompleted: "10:14 AM",
      details: "BP: 120/80 mmHg, SpO2: 99%, Pulse: 72 bpm, Temp: 98.4°F."
    },
    {
      id: "step-lab",
      name: "Laboratory",
      title: "Diagnostic Screening / ECG",
      location: "Cardio Diagnostics - Room 3B",
      estimatedTime: 15,
      actualTime: null,
      status: "CURRENT",
      details: "12-Lead resting ECG in progress. Tele-report transmitting to Doctor Room 2."
    },
    {
      id: "step-doc",
      name: "Doctor Consultation",
      title: "Doctor Consultation",
      location: "Consultation Room 2 (Dr. Priya Sharma)",
      estimatedTime: 20,
      actualTime: null,
      status: "UPCOMING",
      details: "Review ECG findings, symptomatic review & clinical prescription."
    },
    {
      id: "step-pharma",
      name: "Pharmacy",
      title: "Smart Pharmacy Dispensation",
      location: "Smart Pharmacy Counter 2",
      estimatedTime: 10,
      actualTime: null,
      status: "UPCOMING",
      details: "Automated e-prescription packing & medication routine advisory."
    }
  ],

  // Bottleneck Status
  bottleneck: {
    isDetected: true,
    department: "Neurology",
    departmentId: "DEP-NEURO",
    currentWait: 54,
    thresholdWait: 30,
    activeDoctorCount: 2,
    patientVolume: "High patient volume (28 Patients)",
    reason: "High patient volume & emergency stroke intake.",
    suggestedAction: "Redirect new appointments to available neurologists (Dr. Ananya Roy).",
    isOptimized: false,
    optimizedWait: 32
  },

  // No-Show Slots
  noShowSlots: [
    {
      id: "NS-101",
      token: "Q-019",
      patientName: "Vikram Sengupta",
      slotTime: "10:15 AM",
      department: "Cardiology",
      doctorName: "Dr. Priya Sharma",
      missedDuration: "18 mins overdue",
      status: "NO_SHOW",
      recoveryState: "unassigned",
      waitingListPatient: "Meera Krishnan (Token: W-04, Waiting: 35 mins)"
    },
    {
      id: "NS-102",
      token: "N-011",
      patientName: "Anil Bhatia",
      slotTime: "10:00 AM",
      department: "Neurology",
      doctorName: "Dr. Rajesh Iyer",
      missedDuration: "32 mins overdue",
      status: "NO_SHOW",
      recoveryState: "unassigned",
      waitingListPatient: "Deepak Verma (Token: W-07, Waiting: 45 mins)"
    }
  ],

  // Medicines & Routine
  medicines: [
    {
      id: "MED-01",
      patientId: "PAT-8842",
      name: "Medicine A (Atorvastatin 10mg)",
      dosage: "10mg",
      timing: "Morning - After Food",
      timeStr: "08:30 AM",
      foodInstruction: "After Food",
      reminderTime: "08:30 AM",
      type: "Cardio & Lipid Support",
      duration: "30 Days",
      isReminderActive: true,
      notes: "Take with water after breakfast."
    },
    {
      id: "MED-02",
      patientId: "PAT-8842",
      name: "Medicine B (Metoprolol 25mg)",
      dosage: "25mg",
      timing: "Night - After Food",
      timeStr: "09:30 PM",
      foodInstruction: "After Food",
      reminderTime: "09:30 PM",
      type: "BP Regulation",
      duration: "30 Days",
      isReminderActive: true,
      notes: "Take regularly before bed."
    },
    {
      id: "MED-03",
      patientId: "PAT-8842",
      name: "Medicine C (Ecosprin 75mg)",
      dosage: "75mg",
      timing: "Afternoon - After Lunch",
      timeStr: "01:30 PM",
      foodInstruction: "After Food",
      reminderTime: "01:30 PM",
      type: "Anti-Platelet",
      duration: "15 Days",
      isReminderActive: false,
      notes: "Do not take on an empty stomach."
    }
  ],

  // Notifications
  notifications: [
    {
      id: "NOTIF-01",
      patientId: "PAT-8842",
      title: "Appointment Confirmed",
      message: "Your appointment with Dr. Priya Sharma is confirmed for 10:30 AM.",
      time: "10:00 AM",
      type: "success",
      read: false
    },
    {
      id: "NOTIF-02",
      patientId: "PAT-8842",
      title: "Queue Token Generated",
      message: "Your digital queue token is # Q-024. Currently serving Q-018.",
      time: "10:05 AM",
      type: "info",
      read: false
    },
    {
      id: "NOTIF-03",
      patientId: "PAT-8842",
      title: "Queue Updated",
      message: "6 patients ahead. Estimated waiting time: 25 minutes.",
      time: "10:15 AM",
      type: "info",
      read: false
    },
    {
      id: "NOTIF-04",
      patientId: "PAT-8842",
      title: "Smart Arrival Reminder",
      message: "Recommended arrival: 10:20 AM to minimize physical waiting.",
      time: "10:18 AM",
      type: "warning",
      read: false
    }
  ],

  // Analytics for Chart.js
  analytics: {
    hourlyPatients: {
      labels: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
      patients: [45, 110, 195, 230, 180, 85, 130, 160, 95, 40]
    },
    deptWaitTimes: {
      labels: ["Gen Med", "Cardiology", "Neurology", "Pediatrics", "Orthopedics", "Dermatology"],
      waitTimes: [12, 28, 54, 9, 22, 14]
    },
    doctorWorkload: {
      labels: ["Dr. Priya", "Dr. Arvind", "Dr. Rajesh", "Dr. Ananya", "Dr. Sunita", "Dr. Vikram"],
      patientsHandled: [18, 22, 26, 12, 19, 15]
    },
    queueEfficiency: {
      labels: ["Served On-Time (<15m)", "Short Delay (15-30m)", "Extended Wait (>30m)"],
      data: [72, 19, 9]
    }
  }
};

module.exports = seedData;
