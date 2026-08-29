// Q-FLOW State Management with LocalStorage & Reactive Event Bus
// Synchronized with Node.js/Express backend via api.js

const STORAGE_KEY = 'QFLOW_STATE_V1';

class QFlowState {
  constructor() {
    this.state = this.loadState();
    this.listeners = [];
    
    // Sync with backend on startup
    setTimeout(() => {
      this.syncWithBackend();
    }, 500);
  }

  // Load from localStorage or clone default mock data
  loadState() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load state from localStorage, using defaults', e);
    }
    return JSON.parse(JSON.stringify(window.QFLOW_DATA));
  }

  // Save to localStorage and notify all subscribers
  saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error('Failed to save state to localStorage', e);
    }
    this.notify('state_updated', this.state);
    window.dispatchEvent(new CustomEvent('qflow:state-changed', { detail: this.state }));
  }

  // Sync state from backend
  async syncWithBackend() {
    if (!window.qflowAPI) return;
    try {
      const res = await window.qflowAPI.getDemoStatus();
      if (res.success) {
        this.state.currentPatient = res.patient;
        // Merge or replace primary doctor details
        const updatedDoc = res.doctor;
        this.state.doctors = this.state.doctors.map(d => d.id === updatedDoc.id ? { ...d, ...updatedDoc } : d);
        this.state.departments = res.departments;
        this.state.patientJourney = res.journey;
        this.state.notifications = res.notifications;
        this.state.bottleneck = res.bottleneck;
        this.state.hospitalInfo = res.hospital;
        
        console.log('🔄 careq/qflowState synced with Express backend live data.');
        this.saveState();
      }
    } catch (err) {
      console.log('ℹ️ Offline fallback active: Q-FLOW state operating locally.');
    }
  }

  // Reset to initial mock data
  reset() {
    this.state = JSON.parse(JSON.stringify(window.QFLOW_DATA));
    this.saveState();
    this.notify('state_reset', this.state);

    if (window.qflowAPI) {
      window.qflowAPI.resetDemo().catch(() => {});
    }
  }

  // Get current snapshot
  get() {
    return this.state;
  }

  // Subscribe to changes
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notify(event, data) {
    this.listeners.forEach(cb => {
      try {
        cb(event, data);
      } catch (err) {
        console.error('Error in state subscriber', err);
      }
    });
  }

  // ==========================================
  // CORE BUSINESS ACTIONS
  // ==========================================

  // Advance Doctor Queue (e.g. Q-21 -> Q-22 -> ... -> Q-27)
  advanceDoctorQueue(doctorId = 'DOC-01') {
    const doctor = this.state.doctors.find(d => d.id === doctorId);
    if (!doctor) return null;

    // Parse current serving number
    const currentTokenStr = doctor.servingToken; // e.g. "Q-21"
    const prefix = currentTokenStr.split('-')[0];
    const currentNum = parseInt(currentTokenStr.split('-')[1], 10);
    const nextNum = currentNum + 1;
    const nextTokenStr = `${prefix}-${nextNum}`;

    doctor.servingToken = nextTokenStr;

    // Remove first from queueList if exists
    if (doctor.queueList && doctor.queueList.length > 0) {
      doctor.queueList = doctor.queueList.filter(t => t !== currentTokenStr);
      if (!doctor.queueList.includes(nextTokenStr)) {
        // keep list populated
        const lastNum = parseInt(doctor.queueList[doctor.queueList.length - 1]?.split('-')[1] || nextNum, 10);
        doctor.queueList.push(`${prefix}-${lastNum + 1}`);
      }
    }

    // Update doctor metrics
    if (doctor.queueCount > 0) {
      doctor.queueCount = Math.max(0, doctor.queueCount - 1);
    }
    doctor.estimatedWait = Math.max(0, Math.round(doctor.queueCount * 3));

    // Update matching Department wait time
    const dept = this.state.departments.find(dep => dep.id === doctor.departmentId);
    if (dept) {
      dept.servingCount = nextNum;
      dept.waitingCount = Math.max(0, dept.waitingCount - 1);
      dept.currentWait = Math.max(5, Math.round(dept.waitingCount * (dept.avgConsultationTime / dept.activeDoctors)));
      if (dept.currentWait < 15) dept.status = 'low';
      else if (dept.currentWait < 35) dept.status = 'moderate';
      else dept.status = 'high';
    }

    // Update Patient Status if this is Rahul's doctor
    const patient = this.state.currentPatient;
    if (patient.hasActiveAppointment && patient.doctorId === doctorId) {
      const patientTokenNum = parseInt(patient.token.split('-')[1], 10);
      const patientsAhead = Math.max(0, patientTokenNum - nextNum);

      if (nextNum < patientTokenNum) {
        if (patientsAhead === 1) {
          patient.status = 'Next'; // "You are next!"
          patient.smartArrival.recommendedArrival = 'Immediate (Proceed to Door)';
        } else {
          patient.status = 'Waiting';
        }
        patient.smartArrival.initialWaitEstimate = Math.max(4, patientsAhead * 4);
      } else if (nextNum === patientTokenNum) {
        patient.status = 'Called'; // "Please proceed to Consultation Room 3"
        patient.smartArrival.initialWaitEstimate = 0;

        // Progress Patient Journey Step to Doctor Consultation
        this.updateJourneyStep('step-lab', 'completed');
        this.updateJourneyStep('step-doc', 'in-progress');
      } else if (nextNum === patientTokenNum + 1) {
        patient.status = 'In Consultation';
      } else {
        patient.status = 'Completed';
        patient.smartArrival.initialWaitEstimate = 0;

        // Progress Patient Journey to Pharmacy
        this.updateJourneyStep('step-doc', 'completed');
        this.updateJourneyStep('step-pharma', 'in-progress');
      }
    }

    // Update Admin overall counter
    this.state.hospitalInfo.totalDailyPatients += 1;
    this.saveState();

    // Trigger backend simulation call asynchronously
    if (window.qflowAPI) {
      window.qflowAPI.simulateQueue(doctorId).catch(() => {});
    }

    return { nextTokenStr, doctor, patient: this.state.currentPatient };
  }

  // Update Journey Step Status
  updateJourneyStep(stepId, status) {
    const step = this.state.patientJourney.find(s => s.id === stepId);
    if (step) {
      step.status = status;
      if (status === 'completed' && !step.timeCompleted) {
        const now = new Date();
        step.timeCompleted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
      this.saveState();

      if (window.qflowAPI && this.state.currentPatient.hasActiveAppointment) {
        window.qflowAPI.updateJourneyStage(this.state.currentPatient.token, stepId, status).catch(() => {});
      }
    }
  }

  // Patient Check-in
  checkInPatient() {
    this.state.currentPatient.isCheckedIn = true;
    this.state.currentPatient.checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.updateJourneyStep('step-reg', 'completed');
    this.updateJourneyStep('step-vitals', 'completed');
    this.updateJourneyStep('step-lab', 'in-progress');
    this.saveState();

    if (window.qflowAPI) {
      window.qflowAPI.checkIn(this.state.currentPatient.token).catch(() => {});
    }
  }

  // Book Smart Appointment
  bookAppointment(doctorId, timeSlot, patientName = "Rahul Sharma") {
    const doctor = this.state.doctors.find(d => d.id === doctorId);
    if (!doctor) return null;

    // Generate new token
    const prefix = doctor.servingToken.split('-')[0] || 'Q';
    const lastNum = parseInt(doctor.servingToken.split('-')[1] || '20', 10);
    const newTokenNum = lastNum + doctor.queueCount + 1;
    const newToken = `${prefix}-${newTokenNum}`;

    doctor.queueCount += 1;
    doctor.queueList.push(newToken);
    const estWait = doctor.queueCount * 4;

    this.state.currentPatient = {
      id: `PAT-${Math.floor(1000 + Math.random() * 9000)}`,
      name: patientName,
      age: 34,
      gender: 'Male',
      phone: '+91 98765 43210',
      email: 'rahul.sharma@example.com',
      hasActiveAppointment: true,
      token: newToken,
      appointmentTime: timeSlot.time,
      doctorId: doctor.id,
      departmentId: doctor.departmentId,
      room: doctor.room,
      status: 'Waiting',
      isCheckedIn: false,
      checkInTime: null,
      smartArrival: {
        scheduledTime: timeSlot.time,
        recommendedArrival: calculateArrivalOffset(timeSlot.time, 15),
        bufferMinutes: 15,
        initialWaitEstimate: estWait
      }
    };

    // Reset Journey to fresh state
    this.state.patientJourney = [
      {
        id: "step-reg",
        title: "Registration & Digital Token",
        location: "Central Reception Kiosk",
        duration: 5,
        status: "completed",
        timeCompleted: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        details: `Digital token ${newToken} generated via Q-FLOW Smart Booking.`
      },
      {
        id: "step-vitals",
        title: "Vitals & Triage Screening",
        location: "Nursing Station 2",
        duration: 8,
        status: "upcoming",
        details: "BP, Pulse, SpO2 & basic triage prior to consultation."
      },
      {
        id: "step-lab",
        title: "Diagnostic Screening / Pre-check",
        location: "Cardio Diagnostics - Room 3B",
        duration: 15,
        status: "upcoming",
        details: "Scheduled preliminary diagnostics."
      },
      {
        id: "step-doc",
        title: "Doctor Consultation",
        location: `${doctor.room} (${doctor.name})`,
        duration: 20,
        status: "upcoming",
        details: "Clinical examination and prescription."
      },
      {
        id: "step-pharma",
        title: "Smart Pharmacy Dispensation",
        location: "Smart Pharmacy Counter 2",
        duration: 10,
        status: "upcoming",
        details: "Automated e-prescription packing & medication advisory."
      }
    ];

    this.saveState();

    if (window.qflowAPI) {
      window.qflowAPI.createAppointment({
        doctorId,
        appointmentTime: timeSlot.time,
        patientName
      }).catch(() => {});
    }

    return this.state.currentPatient;
  }

  // Cancel Appointment
  cancelAppointment() {
    this.state.currentPatient.hasActiveAppointment = false;
    this.state.currentPatient.status = 'Cancelled';
    this.saveState();

    if (window.qflowAPI) {
      window.qflowAPI.cancelAppointment(this.state.currentPatient.token).catch(() => {});
    }
  }

  // Optimize Bottleneck (AI Queue Optimizer)
  optimizeBottleneck() {
    const bottleneck = this.state.bottleneck;
    bottleneck.isOptimized = true;
    bottleneck.currentWait = bottleneck.optimizedWait; // 54 -> 32
    bottleneck.patientVolume = "14 Patients (Rebalanced via Dr. Ananya & Counter 2)";

    // Update Neurology Dept
    const neuroDept = this.state.departments.find(d => d.id === 'DEP-NEURO');
    if (neuroDept) {
      neuroDept.currentWait = 32;
      neuroDept.status = 'moderate';
      neuroDept.crowdLevel = 'Balanced (AI Optimized)';
      neuroDept.waitingCount = 14;
    }

    // Update Dr. Rajesh Iyer wait time
    const drRajesh = this.state.doctors.find(d => d.id === 'DOC-03');
    if (drRajesh) {
      drRajesh.estimatedWait = 32;
      drRajesh.queueCount = 10;
    }

    // Update Dr. Ananya Roy load
    const drAnanya = this.state.doctors.find(d => d.id === 'DOC-04');
    if (drAnanya) {
      drAnanya.queueCount += 4;
      drAnanya.estimatedWait = 24;
    }

    // Admin Metrics Boost
    this.state.hospitalInfo.queueEfficiency = 95;
    this.state.hospitalInfo.avgWaitTime = 14;

    this.saveState();

    if (window.qflowAPI) {
      window.qflowAPI.optimizeQueue('DEP-NEURO').catch(() => {});
    }

    return bottleneck;
  }

  // Release No-Show Slot
  releaseNoShowSlot(slotId) {
    const slot = this.state.noShowSlots.find(s => s.id === slotId);
    if (slot) {
      slot.recoveryState = 'released';
      this.saveState();

      if (window.qflowAPI) {
        window.qflowAPI.releaseNoShowSlot(slotId).catch(() => {});
      }
    }
    return slot;
  }

  // Assign Released Slot to Waiting Patient
  assignNoShowSlot(slotId) {
    const slot = this.state.noShowSlots.find(s => s.id === slotId);
    if (slot) {
      slot.recoveryState = 'reassigned';
      this.state.hospitalInfo.noShowRate = Math.max(2, this.state.hospitalInfo.noShowRate - 1);
      this.state.hospitalInfo.queueEfficiency = Math.min(99, this.state.hospitalInfo.queueEfficiency + 2);
      this.saveState();

      if (window.qflowAPI) {
        window.qflowAPI.assignNoShowSlot(slotId).catch(() => {});
      }
    }
    return slot;
  }

  // Toggle Prescription Reminder
  togglePrescriptionReminder(medId) {
    const med = this.state.prescriptions.find(m => m.id === medId);
    if (med) {
      med.isReminderActive = !med.isReminderActive;
      this.saveState();

      if (window.qflowAPI) {
        window.qflowAPI.toggleMedicineReminder(medId).catch(() => {});
      }
    }
    return med;
  }

  // Switch doctor in Queue Balancer
  switchQueueBalancerDoctor() {
    const rec = this.state.queueBalancer.recommended;
    const doctor = this.state.doctors.find(d => d.id === rec.doctorId);
    if (doctor) {
      return this.bookAppointment(doctor.id, { time: "02:30 PM", traffic: "low", wait: 8 });
    }
    return null;
  }
}

// Helper: Calculate arrival time offset string (e.g. 10:30 AM - 15 mins -> 10:15 AM)
function calculateArrivalOffset(timeStr, offsetMinutes) {
  try {
    const [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    const date = new Date();
    date.setHours(hours, minutes - offsetMinutes, 0, 0);

    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '10:15 AM';
  }
}

// Global Singleton Instance
window.qflowState = new QFlowState();
window.careqState = window.qflowState; // Alias for universal fallback
