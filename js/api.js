/**
 * CareQ & Q-FLOW Unified Backend API Client Bridge
 * Directs requests to Node.js/Express backend (http://localhost:5000/api)
 * with a seamless fallback to LocalStorage/mock data if the backend is offline.
 */

(function () {
  const API_BASE_URL = 'http://localhost:5001/api';
  let isBackendOffline = false;

  // Helper for fetch requests with fallback
  async function apiFetch(endpoint, options = {}) {
    if (isBackendOffline) {
      throw new Error('Backend known to be offline. Using LocalStorage fallback.');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2-second timeout for fast failover

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Server returned error status: ${response.status}`);
      }

      const json = await response.json();
      return json;
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError' || err instanceof TypeError || err.message.includes('status')) {
        console.warn(`⚠️ CareQ Backend offline at ${API_BASE_URL}. Falling back to LocalStorage:`, err.message);
        // Mark backend offline for subsequent calls to avoid waiting for timeouts
        isBackendOffline = true;
        // Reset state after 15 seconds to retry connection
        setTimeout(() => { isBackendOffline = false; }, 15000);
      }
      throw err;
    }
  }

  // Fallback state mapping
  function getLocalState() {
    const stateObj = window.qflowState || window.careqState;
    return stateObj ? stateObj.get() : window.QFLOW_DATA;
  }

  const apiClient = {
    // Check backend health
    async checkHealth() {
      try {
        const res = await apiFetch('/health');
        return res;
      } catch (err) {
        return { success: false, fallback: true };
      }
    },

    // ==========================================
    // DOCTOR ENDPOINTS
    // ==========================================
    async getDoctors(query = {}) {
      try {
        const params = new URLSearchParams(query).toString();
        const res = await apiFetch(`/doctors?${params}`);
        return res.data;
      } catch (err) {
        const state = getLocalState();
        let docs = [...state.doctors];
        if (query.department && query.department !== 'ALL') {
          docs = docs.filter(d => d.departmentId === query.department || d.department === query.department);
        }
        if (query.search) {
          const q = query.search.toLowerCase();
          docs = docs.filter(d => d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q));
        }
        return docs;
      }
    },

    async getDoctor(id) {
      try {
        const res = await apiFetch(`/doctors/${id}`);
        return res.data;
      } catch (err) {
        const state = getLocalState();
        return state.doctors.find(d => d.id === id) || state.doctors[0];
      }
    },

    async getDoctorAvailability(id) {
      try {
        const res = await apiFetch(`/doctors/${id}/availability`);
        return res;
      } catch (err) {
        const doc = await this.getDoctor(id);
        return {
          success: true,
          availableSlots: doc.availableSlots || [],
          availability: doc.availability || {}
        };
      }
    },

    async getRecommendedDoctors() {
      try {
        const res = await apiFetch('/doctors/recommended');
        return res;
      } catch (err) {
        const state = getLocalState();
        const docB = state.doctors[0]; // Priya Sharma
        const docA = state.doctors[1]; // Arvind Patel
        return {
          success: true,
          primary: docA,
          recommended: docB,
          reason: 'A similar available doctor has a shorter waiting time.',
          savingMinutes: 36
        };
      }
    },

    // ==========================================
    // APPOINTMENTS & SLOT SELECTION
    // ==========================================
    async createAppointment(data) {
      try {
        const res = await apiFetch('/appointments', {
          method: 'POST',
          body: JSON.stringify(data)
        });
        return res;
      } catch (err) {
        // Fallback: update local state
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          const slotObj = { time: data.appointmentTime, traffic: 'low', wait: 8 };
          const patient = stateObj.bookAppointment(data.doctorId, slotObj, data.patientName);
          return {
            success: true,
            appointment: {
              id: `APT-${Math.floor(1000 + Math.random() * 9000)}`,
              patientId: patient.id,
              doctorId: data.doctorId,
              appointmentTime: data.appointmentTime,
              token: patient.token,
              status: 'WAITING'
            },
            queueToken: patient.token
          };
        }
        return { success: false, error: 'State unavailable' };
      }
    },

    async getAppointments() {
      try {
        const res = await apiFetch('/appointments');
        return res.data;
      } catch (err) {
        const state = getLocalState();
        return state.appointments || [];
      }
    },

    async cancelAppointment(id) {
      try {
        const res = await apiFetch(`/appointments/${id}`, { method: 'DELETE' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          stateObj.cancelAppointment();
        }
        return { success: true };
      }
    },

    async getAvailableSlots(doctorId) {
      try {
        const res = await apiFetch(`/appointments/available-slots/${doctorId}`);
        return res.slots;
      } catch (err) {
        const doc = await this.getDoctor(doctorId);
        return doc.availableSlots || [];
      }
    },

    // ==========================================
    // LIVE QUEUE & SMART ARRIVAL
    // ==========================================
    async getQueue(token) {
      try {
        const res = await apiFetch(`/queue/${token}`);
        return res;
      } catch (err) {
        const state = getLocalState();
        const patient = state.currentPatient;
        const doc = state.doctors.find(d => d.id === patient.doctorId) || state.doctors[0];
        
        const patNum = parseInt(patient.token?.split('-')[1] || '24', 10);
        const servNum = parseInt(doc.servingToken.split('-')[1], 10);
        const ahead = Math.max(0, patNum - servNum);
        
        let status = 'WAITING';
        let msg = 'Currently in live queue.';
        if (ahead === 1) {
          status = 'NEXT';
          msg = 'You are next. Please proceed to Consultation Room 2.';
        } else if (ahead === 0) {
          status = 'CALLED';
          msg = 'Please proceed to Consultation Room 2.';
        }

        return {
          success: true,
          token,
          currentServing: doc.servingToken,
          patientsAhead: ahead,
          estimatedWait: ahead * 4,
          status,
          message: msg
        };
      }
    },

    async checkIn(token) {
      try {
        const res = await apiFetch(`/queue/${token}/check-in`, { method: 'PATCH' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          stateObj.checkInPatient();
        }
        return { success: true, checkInStatus: true, token };
      }
    },

    async getSmartArrival(token) {
      try {
        const res = await apiFetch(`/queue/${token}/smart-arrival`);
        return res;
      } catch (err) {
        const state = getLocalState();
        const patient = state.currentPatient;
        return {
          success: true,
          appointmentTime: patient.appointmentTime || '10:30 AM',
          estimatedWait: patient.smartArrival?.initialWaitEstimate || 25,
          recommendedArrivalTime: patient.smartArrival?.recommendedArrival || '10:20 AM',
          countdown: '42:15',
          message: 'You don\'t need to arrive too early. Arrive closer to your consultation time.'
        };
      }
    },

    // ==========================================
    // PATIENT JOURNEY
    // ==========================================
    async getPatientJourney(appointmentId) {
      try {
        const res = await apiFetch(`/journey/${appointmentId}`);
        return res.data;
      } catch (err) {
        const state = getLocalState();
        return {
          stages: state.patientJourney,
          totalEstimatedHospitalTime: 58
        };
      }
    },

    async updateJourneyStage(appointmentId, stageId, status) {
      try {
        const res = await apiFetch(`/journey/${appointmentId}/stage`, {
          method: 'PATCH',
          body: JSON.stringify({ stageId, status })
        });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          stateObj.updateJourneyStep(stageId, status);
        }
        return { success: true };
      }
    },

    // ==========================================
    // DOCTOR DASHBOARD & CONSOLE
    // ==========================================
    async getDoctorDashboard(doctorId) {
      try {
        const res = await apiFetch(`/doctors/${doctorId}/dashboard`);
        return res;
      } catch (err) {
        const state = getLocalState();
        const doc = state.doctors.find(d => d.id === doctorId) || state.doctors[0];
        return {
          success: true,
          doctorId: doc.id,
          doctorName: doc.name,
          room: doc.room,
          currentPatient: {
            token: doc.servingToken,
            name: "Rahul Sharma",
            age: 34,
            gender: "Male",
            vitals: { bp: "120/80 mmHg", pulse: "72 bpm", spo2: "99%", temp: "98.4°F" }
          },
          nextPatients: doc.queueList.slice(0, 5),
          queueCount: doc.queueCount,
          estimatedWorkload: `${doc.queueCount * 15} minutes`
        };
      }
    },

    async doctorCallNext(doctorId) {
      try {
        const res = await apiFetch(`/doctors/${doctorId}/call-next`, { method: 'PATCH' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          const result = stateObj.advanceDoctorQueue(doctorId);
          return { success: true, data: result };
        }
        return { success: false };
      }
    },

    async doctorStartConsultation(doctorId) {
      try {
        const res = await apiFetch(`/doctors/${doctorId}/start-consultation`, { method: 'PATCH' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          stateObj.updateJourneyStep('step-doc', 'in-progress');
        }
        return { success: true };
      }
    },

    async doctorCompleteConsultation(doctorId) {
      try {
        const res = await apiFetch(`/doctors/${doctorId}/complete-consultation`, { method: 'PATCH' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          const result = stateObj.advanceDoctorQueue(doctorId);
          stateObj.updateJourneyStep('step-doc', 'completed');
          stateObj.updateJourneyStep('step-pharma', 'in-progress');
          return { success: true, data: result };
        }
        return { success: false };
      }
    },

    // ==========================================
    // DEPARTMENTS
    // ==========================================
    async getDepartments() {
      try {
        const res = await apiFetch('/departments');
        return res.data;
      } catch (err) {
        const state = getLocalState();
        return state.departments;
      }
    },

    // ==========================================
    // ADMIN DASHBOARD & ANALYTICS
    // ==========================================
    async getAdminDashboard() {
      try {
        const res = await apiFetch('/admin/dashboard');
        return res;
      } catch (err) {
        const state = getLocalState();
        return {
          success: true,
          totalPatientsToday: state.hospitalInfo.totalDailyPatients || 1248,
          averageWaitingTime: `${state.hospitalInfo.avgWaitTime || 18} minutes`,
          queueEfficiency: `${state.hospitalInfo.queueEfficiency || 91}%`,
          noShowRate: `${state.hospitalInfo.noShowRate || 7}%`,
          peakHour: state.hospitalInfo.peakHour || '10:00 AM – 12:00 PM'
        };
      }
    },

    async getPatientAnalytics() {
      try {
        const res = await apiFetch('/admin/analytics/patients');
        return res.data;
      } catch (err) {
        const state = getLocalState();
        return state.analytics?.hourlyPatients || { labels: [], patients: [] };
      }
    },

    async getDepartmentAnalytics() {
      try {
        const res = await apiFetch('/admin/analytics/departments');
        return res.data;
      } catch (err) {
        const state = getLocalState();
        return state.analytics?.deptWaitTimes || { labels: [], waitTimes: [] };
      }
    },

    async getDoctorAnalytics() {
      try {
        const res = await apiFetch('/admin/analytics/doctors');
        return res.data;
      } catch (err) {
        const state = getLocalState();
        return state.analytics?.doctorWorkload || { labels: [], patientsHandled: [] };
      }
    },

    async getQueueEfficiencyAnalytics() {
      try {
        const res = await apiFetch('/admin/analytics/queue-efficiency');
        return res.data;
      } catch (err) {
        const state = getLocalState();
        return state.analytics?.queueEfficiency || { labels: [], data: [] };
      }
    },

    // ==========================================
    // BOTTLENECK DETECTION & OPTIMIZATION
    // ==========================================
    async getBottlenecks() {
      try {
        const res = await apiFetch('/admin/bottlenecks');
        return res;
      } catch (err) {
        const state = getLocalState();
        return {
          success: true,
          isDetected: state.bottleneck.isDetected,
          department: state.bottleneck.department,
          currentWait: state.bottleneck.currentWait,
          reason: state.bottleneck.reason,
          suggestedAction: state.bottleneck.suggestedAction,
          isOptimized: state.bottleneck.isOptimized
        };
      }
    },

    async optimizeQueue(departmentId) {
      try {
        const res = await apiFetch(`/admin/optimize-queue/${departmentId}`, { method: 'POST' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          const res = stateObj.optimizeBottleneck();
          return {
            success: true,
            before: 54,
            after: 32,
            message: 'Queue optimized successfully'
          };
        }
        return { success: false };
      }
    },

    // ==========================================
    // NO-SHOW RECOVERY
    // ==========================================
    async getNoShowSlots() {
      try {
        const res = await apiFetch('/appointments'); // We can parse no-show list
        return res.data ? res.data.filter(a => a.status === 'NO_SHOW') : [];
      } catch (err) {
        const state = getLocalState();
        return state.noShowSlots || [];
      }
    },

    async releaseNoShowSlot(id) {
      try {
        const res = await apiFetch(`/appointments/${id}/release-slot`, { method: 'PATCH' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          stateObj.releaseNoShowSlot(id);
        }
        return { success: true };
      }
    },

    async assignNoShowSlot(id) {
      try {
        const res = await apiFetch(`/appointments/${id}/assign-next`, { method: 'PATCH' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          stateObj.assignNoShowSlot(id);
        }
        return { success: true };
      }
    },

    // ==========================================
    // MEDICINES & REMINDERS
    // ==========================================
    async getMedicines(patientId) {
      try {
        const res = await apiFetch(`/medicines/${patientId}`);
        return res;
      } catch (err) {
        const state = getLocalState();
        const meds = state.prescriptions || [];
        return {
          success: true,
          routine: {
            morning: meds.filter(m => m.timing.toLowerCase().includes('morning')),
            afternoon: meds.filter(m => m.timing.toLowerCase().includes('afternoon')),
            night: meds.filter(m => m.timing.toLowerCase().includes('night'))
          },
          pharmacyToken: 'PH-09'
        };
      }
    },

    async toggleMedicineReminder(id) {
      try {
        const res = await apiFetch(`/medicines/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ isReminderActive: true }) // will toggle
        });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          stateObj.togglePrescriptionReminder(id);
        }
        return { success: true };
      }
    },

    // ==========================================
    // NOTIFICATIONS
    // ==========================================
    async getNotifications(patientId) {
      try {
        const res = await apiFetch(`/notifications/${patientId}`);
        return res;
      } catch (err) {
        const state = getLocalState();
        const notifs = state.notifications || [];
        return {
          success: true,
          unreadCount: notifs.filter(n => !n.read).length,
          data: notifs
        };
      }
    },

    async markNotificationAsRead(id) {
      try {
        const res = await apiFetch(`/notifications/${id}/read`, { method: 'PATCH' });
        return res;
      } catch (err) {
        const state = getLocalState();
        const notif = state.notifications?.find(n => n.id === id);
        if (notif) notif.read = true;
        return { success: true };
      }
    },

    // ==========================================
    // EMERGENCY SOS
    // ==========================================
    async getEmergencyInfo() {
      try {
        const res = await apiFetch('/hospital/emergency');
        return res;
      } catch (err) {
        const state = getLocalState();
        const hospital = state.hospitalInfo || {};
        return {
          success: true,
          emergencyDepartment: 'Emergency & Trauma Triage Wing',
          hospitalEmergencyContact: hospital.emergencyContact || '+91 (080) 4567-9911',
          emergencyRoomLocation: hospital.emergencyLocation || 'Ground Floor, Trauma Wing - Gate 1'
        };
      }
    },

    // ==========================================
    // HACKATHON LIVE DEMO SIMULATION
    // ==========================================
    async resetDemo() {
      try {
        const res = await apiFetch('/demo/reset', { method: 'POST' });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          stateObj.reset();
        }
        return { success: true };
      }
    },

    async simulateQueue(doctorId) {
      try {
        const res = await apiFetch('/queue/simulate', {
          method: 'POST',
          body: JSON.stringify({ doctorId })
        });
        return res;
      } catch (err) {
        const stateObj = window.qflowState || window.careqState;
        if (stateObj) {
          const result = stateObj.advanceDoctorQueue(doctorId);
          return {
            success: true,
            stepData: {
              servingToken: result.nextTokenStr,
              patientsAhead: Math.max(0, parseInt(stateObj.get().currentPatient.token?.split('-')[1] || '24') - parseInt(result.nextTokenStr.split('-')[1])),
              estimatedWait: Math.max(0, parseInt(stateObj.get().currentPatient.token?.split('-')[1] || '24') - parseInt(result.nextTokenStr.split('-')[1])) * 4
            }
          };
        }
        return { success: false };
      }
    },

    async stepNextDemo() {
      try {
        const res = await apiFetch('/demo/next', { method: 'POST' });
        return res;
      } catch (err) {
        return this.simulateQueue('DOC-01');
      }
    }
  };

  // Bind to window for universal access
  window.careqAPI = window.qflowAPI = apiClient;
  console.log('✅ CareQ API Client loaded with local storage fallback integration');
})();
