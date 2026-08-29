// Q-FLOW Mock Database & Initial Configuration
window.QFLOW_DATA = {
  appName: "Q-FLOW",
  tagline: "Don't just digitize the queue. Reduce it.",

  // Hospital Summary
  hospitalInfo: {
    name: "Apex Metropolitan Multi-Specialty Hospital",
    city: "Bangalore Central",
    emergencyContact: "+91 (080) 4567-9911 / Toll Free: 108",
    emergencyLocation: "Ground Floor, Trauma Wing - Gate 1",
    totalDailyPatients: 1248,
    avgWaitTime: 18, // minutes
    queueEfficiency: 91, // percentage
    noShowRate: 7, // percentage
    peakHours: "10:00 AM – 12:00 PM"
  },

  // Current Logged-in Patient Profile
  currentPatient: {
    id: "PAT-8842",
    name: "Rahul Sharma",
    age: 34,
    gender: "Male",
    phone: "+91 98765 43210",
    email: "rahul.sharma@example.com",
    hasActiveAppointment: true,
    token: "Q-27",
    appointmentTime: "10:30 AM",
    doctorId: "DOC-01",
    departmentId: "DEP-CARDIO",
    room: "Consultation Room 3",
    status: "Waiting", // "Waiting", "Next", "Called", "In Consultation", "Completed"
    isCheckedIn: false,
    checkInTime: null,
    smartArrival: {
      scheduledTime: "10:30 AM",
      recommendedArrival: "10:20 AM",
      bufferMinutes: 10,
      initialWaitEstimate: 24 // minutes
    }
  },

  // Departments List with Queue Heatmap Data
  departments: [
    {
      id: "DEP-GENMED",
      name: "General Medicine",
      icon: "stethoscope",
      floor: "1st Floor - Wing A",
      currentWait: 12,
      activeDoctors: 4,
      servingCount: 14,
      waitingCount: 6,
      status: "low", // low (green), moderate (yellow), high (red)
      crowdLevel: "Low Queue",
      bestTimeToday: "1:30 PM – 3:30 PM",
      avgConsultationTime: 10,
      description: "Primary care, fever clinic, routine checkups, diagnostic triage."
    },
    {
      id: "DEP-CARDIO",
      name: "Cardiology",
      icon: "heart-pulse",
      floor: "2nd Floor - Wing B",
      currentWait: 28,
      activeDoctors: 3,
      servingCount: 21,
      waitingCount: 15,
      status: "moderate",
      crowdLevel: "Moderate Queue",
      bestTimeToday: "2:00 PM – 3:30 PM",
      avgConsultationTime: 15,
      description: "Echocardiogram, ECG, cardiac consultation, hypertension clinic."
    },
    {
      id: "DEP-NEURO",
      name: "Neurology",
      icon: "brain",
      floor: "3rd Floor - Wing C",
      currentWait: 54,
      activeDoctors: 2,
      servingCount: 18,
      waitingCount: 28,
      status: "high", // Bottleneck alert target
      crowdLevel: "High Queue (Bottleneck)",
      bestTimeToday: "4:00 PM – 5:30 PM",
      avgConsultationTime: 20,
      description: "Stroke rehab, migraine specialist, EEG & neurological assessment."
    },
    {
      id: "DEP-PEDIA",
      name: "Pediatrics",
      icon: "baby",
      floor: "1st Floor - Wing C",
      currentWait: 9,
      activeDoctors: 3,
      servingCount: 12,
      waitingCount: 4,
      status: "low",
      crowdLevel: "Low Queue",
      bestTimeToday: "11:00 AM – 1:00 PM",
      avgConsultationTime: 10,
      description: "Child healthcare, immunization, infant nutrition, developmental clinic."
    },
    {
      id: "DEP-ORTHO",
      name: "Orthopedics",
      icon: "bone",
      floor: "Ground Floor - Wing B",
      currentWait: 22,
      activeDoctors: 3,
      servingCount: 19,
      waitingCount: 11,
      status: "moderate",
      crowdLevel: "Moderate Queue",
      bestTimeToday: "1:00 PM – 2:30 PM",
      avgConsultationTime: 12,
      description: "Joint pain, fracture clinic, sports injury, spine care."
    },
    {
      id: "DEP-ENT",
      name: "ENT (Ear, Nose, Throat)",
      icon: "ear",
      floor: "2nd Floor - Wing A",
      currentWait: 15,
      activeDoctors: 2,
      servingCount: 8,
      waitingCount: 5,
      status: "low",
      crowdLevel: "Low Queue",
      bestTimeToday: "3:00 PM – 4:30 PM",
      avgConsultationTime: 10,
      description: "Sinus care, hearing assessment, allergy clinic, vocal therapy."
    }
  ],

  // Doctors Roster
  doctors: [
    {
      id: "DOC-01",
      name: "Dr. Priya Sharma",
      specialization: "Cardiology",
      departmentId: "DEP-CARDIO",
      qualifications: "MD, DM (Cardiology), FACC",
      experience: "12 years experience",
      rating: 4.9,
      reviewsCount: 340,
      room: "Consultation Room 3",
      avatar: "https://images.unsplash.com/photo-1594824813589-399859f518e9?auto=format&fit=crop&q=80&w=300",
      servingToken: "Q-21",
      queueCount: 8,
      estimatedWait: 24, // in minutes
      queueList: ["Q-21", "Q-22", "Q-23", "Q-24", "Q-25", "Q-26", "Q-27", "Q-28"],
      timeSlots: [
        { time: "10:00 AM", traffic: "high", wait: 42, label: "High Queue 🔴", isRecommended: false },
        { time: "10:30 AM", traffic: "moderate", wait: 24, label: "Moderate Queue 🟡", isRecommended: false, isBookedByCurrent: true },
        { time: "11:15 AM", traffic: "moderate", wait: 21, label: "Moderate Queue 🟡", isRecommended: false },
        { time: "02:30 PM", traffic: "low", wait: 8, label: "Low Queue 🟢", isRecommended: true }
      ]
    },
    {
      id: "DOC-02",
      name: "Dr. Arvind Patel",
      specialization: "Cardiology (Interventional)",
      departmentId: "DEP-CARDIO",
      qualifications: "MD, DNB (Cardio)",
      experience: "16 years experience",
      rating: 4.8,
      reviewsCount: 420,
      room: "Consultation Room 4",
      avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300",
      servingToken: "Q-11",
      queueCount: 14,
      estimatedWait: 38,
      queueList: ["Q-11", "Q-12", "Q-13", "Q-14", "Q-15", "Q-16"],
      timeSlots: [
        { time: "09:30 AM", traffic: "high", wait: 45, label: "High Queue 🔴", isRecommended: false },
        { time: "11:00 AM", traffic: "high", wait: 38, label: "High Queue 🔴", isRecommended: false },
        { time: "03:00 PM", traffic: "low", wait: 10, label: "Low Queue 🟢", isRecommended: true }
      ]
    },
    {
      id: "DOC-03",
      name: "Dr. Rajesh Iyer",
      specialization: "Neurology",
      departmentId: "DEP-NEURO",
      qualifications: "DM (Neurology), AIIMS",
      experience: "15 years experience",
      rating: 4.9,
      reviewsCount: 290,
      room: "Consultation Room 7",
      avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=300",
      servingToken: "N-14",
      queueCount: 18,
      estimatedWait: 54, // Bottleneck doctor
      queueList: ["N-14", "N-15", "N-16", "N-17", "N-18"],
      timeSlots: [
        { time: "10:00 AM", traffic: "high", wait: 58, label: "High Queue 🔴", isRecommended: false },
        { time: "11:30 AM", traffic: "high", wait: 54, label: "High Queue 🔴", isRecommended: false },
        { time: "04:30 PM", traffic: "moderate", wait: 30, label: "Moderate Queue 🟡", isRecommended: true }
      ]
    },
    {
      id: "DOC-04",
      name: "Dr. Ananya Roy",
      specialization: "Neurology (Associate)",
      departmentId: "DEP-NEURO",
      qualifications: "MD, DNB (Neurology)",
      experience: "8 years experience",
      rating: 4.7,
      reviewsCount: 180,
      room: "Consultation Room 8",
      avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300",
      servingToken: "N-08",
      queueCount: 6,
      estimatedWait: 18,
      queueList: ["N-08", "N-09", "N-10"],
      timeSlots: [
        { time: "10:30 AM", traffic: "low", wait: 15, label: "Low Queue 🟢", isRecommended: true },
        { time: "01:00 PM", traffic: "low", wait: 12, label: "Low Queue 🟢", isRecommended: true },
        { time: "03:30 PM", traffic: "low", wait: 14, label: "Low Queue 🟢", isRecommended: true }
      ]
    },
    {
      id: "DOC-05",
      name: "Dr. Sunita Deshmukh",
      specialization: "General Medicine",
      departmentId: "DEP-GENMED",
      qualifications: "MBBS, MD (Internal Medicine)",
      experience: "10 years experience",
      rating: 4.8,
      reviewsCount: 510,
      room: "Consultation Room 1",
      avatar: "https://images.unsplash.com/photo-1594824813630-d3cb0131495c?auto=format&fit=crop&q=80&w=300",
      servingToken: "M-19",
      queueCount: 5,
      estimatedWait: 12,
      queueList: ["M-19", "M-20", "M-21", "M-22"],
      timeSlots: [
        { time: "09:00 AM", traffic: "moderate", wait: 20, label: "Moderate Queue 🟡", isRecommended: false },
        { time: "11:30 AM", traffic: "low", wait: 10, label: "Low Queue 🟢", isRecommended: true },
        { time: "02:00 PM", traffic: "low", wait: 8, label: "Low Queue 🟢", isRecommended: true }
      ]
    },
    {
      id: "DOC-06",
      name: "Dr. Vikram Malhotra",
      specialization: "Orthopedics",
      departmentId: "DEP-ORTHO",
      qualifications: "MS (Ortho), Fellowship Arthroscopy",
      experience: "14 years experience",
      rating: 4.8,
      reviewsCount: 310,
      room: "Consultation Room 5",
      avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=300",
      servingToken: "OR-15",
      queueCount: 9,
      estimatedWait: 22,
      queueList: ["OR-15", "OR-16", "OR-17", "OR-18"],
      timeSlots: [
        { time: "10:15 AM", traffic: "moderate", wait: 25, label: "Moderate Queue 🟡", isRecommended: false },
        { time: "01:30 PM", traffic: "low", wait: 12, label: "Low Queue 🟢", isRecommended: true },
        { time: "04:00 PM", traffic: "low", wait: 10, label: "Low Queue 🟢", isRecommended: true }
      ]
    },
    {
      id: "DOC-07",
      name: "Dr. Kavita Nair",
      specialization: "Pediatrics",
      departmentId: "DEP-PEDIA",
      qualifications: "MD (Pediatrics), DCH",
      experience: "9 years experience",
      rating: 4.9,
      reviewsCount: 450,
      room: "Consultation Room 2",
      avatar: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&q=80&w=300",
      servingToken: "P-09",
      queueCount: 3,
      estimatedWait: 9,
      queueList: ["P-09", "P-10", "P-11"],
      timeSlots: [
        { time: "10:00 AM", traffic: "low", wait: 10, label: "Low Queue 🟢", isRecommended: true },
        { time: "11:30 AM", traffic: "low", wait: 8, label: "Low Queue 🟢", isRecommended: true },
        { time: "03:00 PM", traffic: "low", wait: 6, label: "Low Queue 🟢", isRecommended: true }
      ]
    }
  ],

  // Multi-Department Patient Journey Stages
  patientJourney: [
    {
      id: "step-reg",
      title: "Registration & Digital Token",
      location: "Central Reception Kiosk",
      duration: 5, // minutes
      status: "completed", // "completed", "in-progress", "waiting", "upcoming"
      timeCompleted: "10:05 AM",
      details: "Identity verified, digital token Q-27 generated."
    },
    {
      id: "step-vitals",
      title: "Vitals & Triage Screening",
      location: "Nursing Station 2",
      duration: 8,
      status: "completed",
      timeCompleted: "10:14 AM",
      details: "BP: 120/80 mmHg, SpO2: 99%, Pulse: 72 bpm, Temp: 98.4°F."
    },
    {
      id: "step-lab",
      title: "Diagnostic Screening / ECG",
      location: "Cardio Diagnostics - Room 3B",
      duration: 15,
      status: "in-progress",
      details: "12-Lead resting ECG in progress. Digital report transmitting to Doctor console."
    },
    {
      id: "step-doc",
      title: "Doctor Consultation",
      location: "Consultation Room 3 (Dr. Priya Sharma)",
      duration: 20,
      status: "waiting",
      details: "Review ECG findings, symptomatic review & clinical management."
    },
    {
      id: "step-pharma",
      title: "Smart Pharmacy Dispensation",
      location: "Smart Pharmacy Counter 2",
      duration: 10,
      status: "upcoming",
      details: "Automated e-prescription packing & medication advisory."
    }
  ],

  // Queue Balancer Comparison Profiles
  queueBalancer: {
    specialty: "Cardiology",
    department: "Cardiology OPD",
    primary: {
      doctorId: "DOC-02",
      name: "Dr. Arvind Patel",
      queueCount: 32,
      estimatedWait: 48,
      status: "high"
    },
    recommended: {
      doctorId: "DOC-01",
      name: "Dr. Priya Sharma",
      queueCount: 8,
      estimatedWait: 12,
      status: "low",
      badge: "RECOMMENDED",
      savingMinutes: 36
    },
    alternative: {
      doctorId: "DOC-08",
      name: "Dr. Sameer Khan",
      queueCount: 17,
      estimatedWait: 25,
      status: "moderate"
    }
  },

  // No-Show Recovery Mock Slots
  noShowSlots: [
    {
      id: "NS-101",
      token: "Q-19",
      patientName: "Vikram Sengupta",
      slotTime: "10:15 AM",
      department: "Cardiology",
      doctorName: "Dr. Priya Sharma",
      missedDuration: "18 mins overdue",
      status: "NO-SHOW",
      recoveryState: "unassigned", // "unassigned", "released", "reassigned"
      waitingListPatient: "Meera Krishnan (Token: W-04, Waiting: 35 mins)"
    },
    {
      id: "NS-102",
      token: "N-11",
      patientName: "Anil Bhatia",
      slotTime: "10:00 AM",
      department: "Neurology",
      doctorName: "Dr. Rajesh Iyer",
      missedDuration: "32 mins overdue",
      status: "NO-SHOW",
      recoveryState: "unassigned",
      waitingListPatient: "Deepak Verma (Token: W-07, Waiting: 45 mins)"
    }
  ],

  // Bottleneck Detection Status
  bottleneck: {
    isDetected: true,
    department: "Neurology",
    departmentId: "DEP-NEURO",
    currentWait: 54, // in minutes
    thresholdWait: 30,
    activeDoctorCount: 2,
    patientVolume: "28 Patients in Queue (340% capacity)",
    reason: "High unexpected emergency stroke patient intake & single senior specialist load.",
    suggestedAction: "Redirect incoming queue to Dr. Ananya Roy (Room 8) and activate Tele-Triage Counter 2.",
    isOptimized: false,
    optimizedWait: 32
  },

  // Prescription & Medication Reminders
  prescriptions: [
    {
      id: "MED-01",
      name: "Atorvastatin (10mg)",
      type: "Lipid Lowering / Cardio Support",
      schedule: "Night - After Food",
      timing: "9:30 PM",
      duration: "30 Days",
      isReminderActive: true,
      notes: "Take with water after dinner. Avoid grapefruit juice."
    },
    {
      id: "MED-02",
      name: "Metoprolol Succinate (25mg)",
      type: "Beta-Blocker / BP Regulator",
      schedule: "Morning - After Breakfast",
      timing: "8:30 AM",
      duration: "30 Days",
      isReminderActive: true,
      notes: "Take regularly at the same time each morning."
    },
    {
      id: "MED-03",
      name: "Ecosprin (75mg)",
      type: "Anti-Platelet",
      schedule: "Afternoon - After Lunch",
      timing: "1:30 PM",
      duration: "15 Days",
      isReminderActive: false,
      notes: "Do not take on an empty stomach."
    }
  ],

  // Admin Analytics Initial Metrics & Chart Data
  analytics: {
    hourlyPatients: {
      labels: ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
      patients: [45, 110, 195, 230, 180, 85, 130, 160, 95, 40]
    },
    deptWaitTimes: {
      labels: ["Gen Med", "Cardiology", "Neurology", "Pediatrics", "Orthopedics", "ENT"],
      waitTimes: [12, 28, 54, 9, 22, 15]
    },
    doctorWorkload: {
      labels: ["Dr. Priya", "Dr. Arvind", "Dr. Rajesh", "Dr. Ananya", "Dr. Sunita", "Dr. Vikram"],
      patientsHandled: [18, 22, 26, 12, 19, 15]
    },
    queueEfficiency: {
      labels: ["Served On-Time (<15m)", "Short Delay (15-30m)", "Extended Wait (>30m)"],
      data: [72, 19, 9] // percentages
    }
  }
};
