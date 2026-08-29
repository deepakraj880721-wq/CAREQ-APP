/**
 * CareQ In-Memory / JSON Data Storage Layer
 * Serves as a full-featured fallback database engine when MongoDB is offline.
 */

const bcrypt = require('bcryptjs');
const seedData = require('./seedData');
const { calculateEstimatedWait, classifyQueueLevel, calculateSmartArrival, scoreAndRecommendSlots } = require('../utils/queueCalculator');
const { formatToken, parseToken, getNextToken } = require('../utils/tokenGenerator');

class MemoryStore {
  constructor() {
    this.reset();
  }

  // Deep clone seedData to fresh state
  reset() {
    this.data = JSON.parse(JSON.stringify(seedData));
    
    // Hash default user passwords
    this.data.users.forEach(u => {
      if (!u.password.startsWith('$2a$') && !u.password.startsWith('$2b$')) {
        u.passwordHash = bcrypt.hashSync(u.password, 10);
      } else {
        u.passwordHash = u.password;
      }
    });

    console.log('✅ CareQ MemoryStore initialized with fresh seed data');
  }

  // ==========================================
  // USERS & AUTH
  // ==========================================
  findUserByEmail(email) {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.data.users.find(u => u.id === id);
  }

  createUser(userData) {
    const newUser = {
      id: `USR-${Date.now()}`,
      name: userData.name,
      email: userData.email.toLowerCase(),
      passwordHash: bcrypt.hashSync(userData.password, 10),
      role: userData.role || 'patient',
      patientId: userData.role === 'patient' ? `PAT-${Math.floor(1000 + Math.random() * 9000)}` : null,
      doctorId: userData.role === 'doctor' ? `DOC-${Math.floor(10 + Math.random() * 90)}` : null
    };
    this.data.users.push(newUser);

    if (newUser.role === 'patient') {
      this.data.patient = {
        id: newUser.patientId,
        userId: newUser.id,
        name: newUser.name,
        age: 30,
        gender: "Not specified",
        bloodGroup: "O+",
        phone: "+91 98765 00000",
        email: newUser.email,
        address: "Bangalore",
        emergencyContact: "Emergency Support",
        hasActiveAppointment: false,
        token: null,
        status: "NONE"
      };
    }

    return newUser;
  }

  // ==========================================
  // DOCTORS
  // ==========================================
  getDoctors(filters = {}) {
    let result = [...this.data.doctors];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(d => 
        d.name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.hospital.toLowerCase().includes(q)
      );
    }

    if (filters.department) {
      const dep = filters.department.toLowerCase();
      result = result.filter(d => 
        d.department.toLowerCase() === dep || 
        d.departmentId.toLowerCase() === dep ||
        d.specialization.toLowerCase().includes(dep)
      );
    }

    if (filters.availability === 'today') {
      result = result.filter(d => d.availability && d.availability.today && d.availability.today.length > 0);
    }

    if (filters.maxWait) {
      const max = parseInt(filters.maxWait, 10);
      if (!isNaN(max)) {
        result = result.filter(d => d.estimatedWait <= max);
      }
    }

    return result;
  }

  getDoctorById(id) {
    return this.data.doctors.find(d => d.id === id);
  }

  getRecommendedDoctors() {
    // Recommends doctor with shortest queue in Cardiology by default
    const cardioDocs = this.data.doctors.filter(d => d.departmentId === 'DEP-CARDIO' || d.department === 'Cardiology');
    const sorted = [...cardioDocs].sort((a, b) => a.estimatedWait - b.estimatedWait);
    
    return {
      primary: sorted[sorted.length - 1] || this.data.doctors[1],
      recommended: sorted[0] || this.data.doctors[0],
      reason: "A similar available doctor has a shorter waiting time.",
      savingMinutes: (sorted[sorted.length - 1]?.estimatedWait || 48) - (sorted[0]?.estimatedWait || 12)
    };
  }

  // ==========================================
  // APPOINTMENTS
  // ==========================================
  getAppointments(patientId = null) {
    if (patientId) {
      return this.data.appointments.filter(a => a.patientId === patientId);
    }
    return this.data.appointments;
  }

  getAppointmentById(id) {
    return this.data.appointments.find(a => a.id === id);
  }

  createAppointment(aptData) {
    const doc = this.getDoctorById(aptData.doctorId) || this.data.doctors[0];
    
    // Generate new token
    const prefix = doc.servingToken ? doc.servingToken.split('-')[0] : 'Q';
    const currentNum = parseInt((doc.servingToken || 'Q-018').split('-')[1], 10);
    const newTokenNum = currentNum + doc.queueCount + 1;
    const newToken = formatToken(prefix, newTokenNum);

    doc.queueCount += 1;
    doc.currentQueue = doc.queueCount;
    doc.queueList.push(newToken);
    const estWait = calculateEstimatedWait(doc.queueCount);

    const newAppointment = {
      id: `APT-${Math.floor(1000 + Math.random() * 9000)}`,
      patientId: aptData.patientId || this.data.patient.id,
      doctorId: doc.id,
      doctorName: doc.name,
      department: doc.department,
      departmentId: doc.departmentId,
      hospital: doc.hospital,
      room: doc.consultationRoom || doc.room,
      appointmentDate: aptData.appointmentDate || "28 August 2026",
      appointmentTime: aptData.appointmentTime || "02:30 PM",
      token: newToken,
      status: "WAITING",
      estimatedWait: estWait,
      checkInStatus: false,
      isUpcoming: true,
      consultationFee: doc.consultationFee
    };

    this.data.appointments.unshift(newAppointment);

    // Update patient active appointment
    this.data.patient.hasActiveAppointment = true;
    this.data.patient.token = newToken;
    this.data.patient.doctorId = doc.id;
    this.data.patient.departmentId = doc.departmentId;
    this.data.patient.room = doc.consultationRoom || doc.room;
    this.data.patient.appointmentTime = newAppointment.appointmentTime;
    this.data.patient.status = "WAITING";
    this.data.patient.isCheckedIn = false;
    this.data.patient.smartArrival = {
      scheduledTime: newAppointment.appointmentTime,
      recommendedArrivalTime: calculateSmartArrival(newAppointment.appointmentTime, 10),
      bufferMinutes: 10,
      initialWaitEstimate: estWait
    };

    // Add notification
    this.addNotification(
      newAppointment.patientId,
      "Appointment Confirmed",
      `Token #${newToken} generated with ${doc.name} for ${newAppointment.appointmentTime}.`,
      "success"
    );

    return {
      appointment: newAppointment,
      queueToken: newToken
    };
  }

  updateAppointment(id, updates) {
    const apt = this.getAppointmentById(id);
    if (!apt) return null;

    Object.assign(apt, updates);
    return apt;
  }

  deleteAppointment(id) {
    const idx = this.data.appointments.findIndex(a => a.id === id);
    if (idx === -1) return false;

    const apt = this.data.appointments[idx];
    this.data.appointments.splice(idx, 1);

    if (this.data.patient.token === apt.token) {
      this.data.patient.hasActiveAppointment = false;
      this.data.patient.status = "CANCELLED";
    }

    return true;
  }

  // ==========================================
  // QUEUE OPERATIONS
  // ==========================================
  getQueueByToken(token) {
    const apt = this.data.appointments.find(a => a.token === token) || {
      token,
      doctorId: "DOC-01",
      status: "WAITING"
    };

    const doc = this.getDoctorById(apt.doctorId) || this.data.doctors[0];
    const { number: patientNum } = parseToken(token);
    const { number: servingNum } = parseToken(doc.servingToken);
    
    const patientsAhead = Math.max(0, patientNum - servingNum);
    const estimatedWait = calculateEstimatedWait(patientsAhead);

    let status = apt.status || "WAITING";
    let message = "Currently in live queue.";

    if (patientsAhead === 1) {
      status = "NEXT";
      message = `You are next. Please proceed to ${doc.consultationRoom || doc.room}.`;
    } else if (patientsAhead === 0 && servingNum === patientNum) {
      status = "CALLED";
      message = `Please proceed to ${doc.consultationRoom || doc.room}.`;
    } else if (servingNum > patientNum) {
      status = "COMPLETED";
      message = "Consultation completed.";
    }

    return {
      token,
      currentServing: doc.servingToken,
      servingToken: doc.servingToken,
      patientsAhead,
      estimatedWait,
      status,
      message,
      doctorName: doc.name,
      room: doc.consultationRoom || doc.room,
      department: doc.department
    };
  }

  advanceQueue(doctorId = 'DOC-01') {
    const doc = this.getDoctorById(doctorId);
    if (!doc) return null;

    const nextTokenStr = getNextToken(doc.servingToken);
    doc.servingToken = nextTokenStr;
    doc.currentServing = nextTokenStr;

    if (doc.queueCount > 0) {
      doc.queueCount = Math.max(0, doc.queueCount - 1);
      doc.currentQueue = doc.queueCount;
    }
    doc.estimatedWait = calculateEstimatedWait(doc.queueCount);

    // Update queue list
    doc.queueList = doc.queueList.filter(t => t !== doc.servingToken);
    if (doc.queueList.length < 5) {
      const lastToken = doc.queueList[doc.queueList.length - 1] || nextTokenStr;
      doc.queueList.push(getNextToken(lastToken));
    }

    // Update matching Department
    const dept = this.data.departments.find(d => d.id === doc.departmentId);
    if (dept) {
      dept.servingCount = parseToken(nextTokenStr).number;
      dept.waitingCount = Math.max(0, dept.waitingCount - 1);
      dept.currentWait = Math.max(5, Math.round(dept.waitingCount * (dept.avgConsultationTime / dept.activeDoctors)));
      dept.waitingTime = dept.currentWait;
      dept.queueLevel = classifyQueueLevel(dept.currentWait);
    }

    // Update active patient status if applicable
    const patient = this.data.patient;
    const { number: patientTokenNum } = parseToken(patient.token || 'Q-024');
    const { number: currentServingNum } = parseToken(nextTokenStr);
    const patientsAhead = Math.max(0, patientTokenNum - currentServingNum);

    if (currentServingNum < patientTokenNum) {
      if (patientsAhead === 1) {
        patient.status = "NEXT";
        this.addNotification(patient.id, "Your Turn is Approaching!", `You are next. Please stand by near ${doc.consultationRoom || doc.room}.`, "warning");
      } else {
        patient.status = "WAITING";
        this.addNotification(patient.id, "Queue Updated", `${patientsAhead} patients ahead. Estimated wait: ${patientsAhead * 4} mins.`, "info");
      }
    } else if (currentServingNum === patientTokenNum) {
      patient.status = "CALLED";
      this.updateJourneyStage("step-lab", "COMPLETED");
      this.updateJourneyStage("step-doc", "CURRENT");
      this.addNotification(patient.id, "Token Called!", `Please proceed to ${doc.consultationRoom || doc.room}!`, "success");
    } else if (currentServingNum === patientTokenNum + 1) {
      patient.status = "IN_CONSULTATION";
    } else {
      patient.status = "COMPLETED";
      this.updateJourneyStage("step-doc", "COMPLETED");
      this.updateJourneyStage("step-pharma", "CURRENT");
      this.addNotification(patient.id, "Consultation Completed", "Your prescription and medicine routine are ready.", "success");
    }

    this.data.hospitalInfo.totalPatientsToday += 1;

    return {
      nextToken: nextTokenStr,
      currentServing: nextTokenStr,
      patientsAhead,
      estimatedWait: calculateEstimatedWait(patientsAhead),
      doctor: doc,
      patient
    };
  }

  checkIn(token) {
    const patient = this.data.patient;
    patient.isCheckedIn = true;
    patient.checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    patient.status = "CHECKED_IN";

    const apt = this.data.appointments.find(a => a.token === token);
    if (apt) apt.checkInStatus = true;

    this.updateJourneyStage("step-reg", "COMPLETED");
    this.updateJourneyStage("step-vitals", "COMPLETED");
    this.updateJourneyStage("step-lab", "CURRENT");

    this.addNotification(patient.id, "Check-in Successful", "Check-in successful. Your queue is being tracked.", "success");

    return {
      success: true,
      checkInStatus: true,
      token,
      message: "Check-in successful. Your queue is being tracked."
    };
  }

  getSmartArrival(token) {
    const queueData = this.getQueueByToken(token);
    const scheduledTime = this.data.patient.appointmentTime || "11:30 AM";
    const recommendedArrival = calculateSmartArrival(scheduledTime, 10);

    return {
      appointmentTime: scheduledTime,
      estimatedWait: queueData.estimatedWait,
      recommendedArrivalTime: recommendedArrival,
      countdown: "42:15",
      message: "You don't need to arrive too early. Arrive closer to your consultation time."
    };
  }

  // ==========================================
  // JOURNEY
  // ==========================================
  getJourney(appointmentId) {
    const totalEstimatedTime = this.data.patientJourney.reduce((sum, s) => sum + (s.estimatedTime || 0), 0);
    return {
      appointmentId,
      stages: this.data.patientJourney,
      totalEstimatedHospitalTime: totalEstimatedTime
    };
  }

  updateJourneyStage(stageId, status) {
    const stage = this.data.patientJourney.find(s => s.id === stageId || s.name.toLowerCase() === stageId.toLowerCase());
    if (stage) {
      stage.status = status;
      if (status === 'COMPLETED' && !stage.timeCompleted) {
        stage.timeCompleted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        stage.actualTime = stage.estimatedTime;
      }
      return stage;
    }
    return null;
  }

  // ==========================================
  // MEDICINES & PRESCRIPTIONS
  // ==========================================
  getMedicines(patientId) {
    return this.data.medicines.filter(m => !patientId || m.patientId === patientId);
  }

  createMedicine(medData) {
    const newMed = {
      id: `MED-${Date.now()}`,
      patientId: medData.patientId || this.data.patient.id,
      name: medData.name,
      dosage: medData.dosage || "10mg",
      timing: medData.timing || "Morning - After Food",
      timeStr: medData.timeStr || "08:30 AM",
      foodInstruction: medData.foodInstruction || "After Food",
      reminderTime: medData.reminderTime || "08:30 AM",
      type: medData.type || "Prescription Medicine",
      duration: medData.duration || "30 Days",
      isReminderActive: true,
      notes: medData.notes || "Take with water."
    };
    this.data.medicines.push(newMed);
    return newMed;
  }

  updateMedicine(id, updates) {
    const med = this.data.medicines.find(m => m.id === id);
    if (med) {
      Object.assign(med, updates);
      return med;
    }
    return null;
  }

  // ==========================================
  // NOTIFICATIONS
  // ==========================================
  getNotifications(patientId) {
    return this.data.notifications.filter(n => !patientId || n.patientId === patientId);
  }

  addNotification(patientId, title, message, type = 'info') {
    const newNotif = {
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      patientId: patientId || this.data.patient.id,
      title,
      message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type,
      read: false
    };
    this.data.notifications.unshift(newNotif);
    return newNotif;
  }

  markNotificationAsRead(id) {
    const notif = this.data.notifications.find(n => n.id === id);
    if (notif) {
      notif.read = true;
      return notif;
    }
    return null;
  }

  // ==========================================
  // ADMIN & BOTTLENECK OPTIMIZATION
  // ==========================================
  getAdminDashboard() {
    return {
      ...this.data.hospitalInfo,
      totalPatientsToday: this.data.hospitalInfo.totalPatientsToday,
      averageWaitingTime: `${this.data.hospitalInfo.averageWaitingTime} minutes`,
      queueEfficiency: `${this.data.hospitalInfo.queueEfficiency}%`,
      noShowRate: `${this.data.hospitalInfo.noShowRate}%`,
      peakHour: this.data.hospitalInfo.peakHour
    };
  }

  getBottlenecks() {
    return this.data.bottleneck;
  }

  optimizeQueue(departmentId = 'DEP-NEURO') {
    const bottleneck = this.data.bottleneck;
    const beforeWait = bottleneck.currentWait;
    const afterWait = bottleneck.optimizedWait;

    bottleneck.isOptimized = true;
    bottleneck.currentWait = afterWait;
    bottleneck.patientVolume = "14 Patients (Rebalanced via Dr. Ananya Roy)";

    const dept = this.data.departments.find(d => d.id === departmentId || d.id === 'DEP-NEURO');
    if (dept) {
      dept.currentWait = afterWait;
      dept.waitingTime = afterWait;
      dept.queueLevel = "MEDIUM";
      dept.waitingCount = 14;
    }

    const drRajesh = this.data.doctors.find(d => d.id === 'DOC-03');
    if (drRajesh) {
      drRajesh.estimatedWait = afterWait;
      drRajesh.queueCount = 10;
      drRajesh.currentQueue = 10;
    }

    this.data.hospitalInfo.queueEfficiency = 95;
    this.data.hospitalInfo.averageWaitingTime = 14;

    return {
      success: true,
      before: beforeWait,
      after: afterWait,
      message: "Queue optimized successfully"
    };
  }

  // No-Show Recovery Desk
  getNoShowSlots() {
    return this.data.noShowSlots;
  }

  markNoShow(appointmentId) {
    const apt = this.getAppointmentById(appointmentId);
    if (apt) {
      apt.status = "NO_SHOW";
      return apt;
    }
    return null;
  }

  releaseNoShowSlot(slotId) {
    const slot = this.data.noShowSlots.find(s => s.id === slotId || s.token === slotId);
    if (slot) {
      slot.recoveryState = "released";
      return slot;
    }
    return null;
  }

  assignNextPatient(slotId) {
    const slot = this.data.noShowSlots.find(s => s.id === slotId || s.token === slotId);
    if (slot) {
      slot.recoveryState = "reassigned";
      this.data.hospitalInfo.noShowRate = Math.max(2, this.data.hospitalInfo.noShowRate - 1);
      this.data.hospitalInfo.queueEfficiency = Math.min(99, this.data.hospitalInfo.queueEfficiency + 2);
      return slot;
    }
    return null;
  }
}

// Global Singleton Memory Store
const memoryStore = new MemoryStore();
module.exports = memoryStore;
