// Q-FLOW Application Main Controller & View Router

class QFlowApp {
  constructor() {
    this.currentView = 'landing';
    this.countdownTimer = null;
    this.init();
  }

  init() {
    // Subscribe to state changes to update all views reactively
    window.qflowState.subscribe((event, state) => {
      this.renderAllViews();
    });

    // Setup global listeners
    window.addEventListener('DOMContentLoaded', () => {
      this.setupEventListeners();
      this.renderAllViews();
      this.startSmartArrivalCountdown();

      // Initialize Chart.js after DOM is ready
      setTimeout(() => {
        window.qflowCharts.init();
      }, 100);
    });
  }

  // Setup UI Event Listeners
  setupEventListeners() {
    // Navigation link clicks
    document.querySelectorAll('[data-view-target]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const viewId = el.getAttribute('data-view-target');
        this.navigateTo(viewId);
      });
    });

    // Emergency SOS Modal triggers
    const sosBtn = document.getElementById('btn-emergency-sos');
    if (sosBtn) {
      sosBtn.addEventListener('click', () => this.openModal('sos-modal'));
    }

    // Modal Close buttons
    document.querySelectorAll('.modal-close-btn, .modal-cancel-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-backdrop');
        if (modal) modal.classList.remove('active');
      });
    });

    // Close modal on outside click
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
      });
    });

    // Search and Filter Listeners for Find Doctor
    const searchInput = document.getElementById('doctor-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => this.renderDoctorCards());
    }

    const sortSelect = document.getElementById('doctor-sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => this.renderDoctorCards());
    }

    // Floating Demo Bar controls
    const btnAutoSim = document.getElementById('btn-auto-sim');
    if (btnAutoSim) {
      btnAutoSim.addEventListener('click', () => window.qflowSimulation.toggleAutoRun());
    }

    const btnStepNext = document.getElementById('btn-step-next');
    if (btnStepNext) {
      btnStepNext.addEventListener('click', () => window.qflowSimulation.stepNext());
    }

    const btnGuidedDemo = document.getElementById('btn-guided-demo');
    if (btnGuidedDemo) {
      btnGuidedDemo.addEventListener('click', () => window.qflowSimulation.startGuidedDemo());
    }

    const btnResetDemo = document.getElementById('btn-reset-demo');
    if (btnResetDemo) {
      btnResetDemo.addEventListener('click', () => {
        window.qflowState.reset();
        this.showToast('Reset data to initial state!', 'info');
      });
    }

    // Guided Demo Modal Next/Prev
    const btnDemoNext = document.getElementById('btn-demo-next');
    if (btnDemoNext) {
      btnDemoNext.addEventListener('click', () => window.qflowSimulation.nextDemoStep());
    }

    const btnDemoPrev = document.getElementById('btn-demo-prev');
    if (btnDemoPrev) {
      btnDemoPrev.addEventListener('click', () => window.qflowSimulation.prevDemoStep());
    }
  }

  // ==========================================
  // NAVIGATION & ROUTING
  // ==========================================

  navigateTo(viewId) {
    this.currentView = viewId;

    // Toggle active view container
    document.querySelectorAll('.view-container').forEach(el => {
      el.classList.remove('active');
    });

    const targetEl = document.getElementById(`view-${viewId}`);
    if (targetEl) {
      targetEl.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update active nav links
    document.querySelectorAll('[data-view-target]').forEach(el => {
      if (el.getAttribute('data-view-target') === viewId) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    // Specific on-view-switch initializations
    if (viewId === 'admin-dashboard') {
      setTimeout(() => {
        window.qflowCharts.init();
        window.qflowCharts.updateAll();
      }, 50);
    }
  }

  // Modal Open / Close helpers
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('active');
  }

  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('active');
  }

  // Toast Notifications
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-item ${type}`;

    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'warning') icon = '⚠️';
    if (type === 'error') icon = '❌';

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      toast.style.transition = '0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // ==========================================
  // VIEW RENDERERS
  // ==========================================

  renderAllViews() {
    const state = window.qflowState.get();
    this.renderLandingMockup(state);
    this.renderPatientDashboard(state);
    this.renderDoctorCards(state);
    this.renderLiveVirtualQueue(state);
    this.renderSmartArrival(state);
    this.renderHeatmapAndBalancer(state);
    this.renderPatientJourney(state);
    this.renderDoctorDashboard(state);
    this.renderAdminDashboard(state);
    this.renderKioskDisplay(state);
    this.renderPrescriptions(state);

    // Update Chart.js if initialized
    if (window.qflowCharts) {
      window.qflowCharts.updateAll();
    }
  }

  // 1. Landing Page Mockup & Statistics
  renderLandingMockup(state) {
    const doc = state.doctors.find(d => d.id === 'DOC-01');
    const patient = state.currentPatient;

    const tokenEl = document.getElementById('mockup-current-serving');
    if (tokenEl && doc) tokenEl.textContent = doc.servingToken;

    const waitEl = document.getElementById('mockup-est-wait');
    if (waitEl && doc) waitEl.textContent = `${patient.smartArrival.initialWaitEstimate} mins`;

    const aheadEl = document.getElementById('mockup-ahead-count');
    if (aheadEl && doc && patient) {
      const pNum = parseInt(patient.token.split('-')[1], 10);
      const sNum = parseInt(doc.servingToken.split('-')[1], 10);
      aheadEl.textContent = Math.max(0, pNum - sNum);
    }
  }

  // 2. Patient Dashboard
  renderPatientDashboard(state) {
    const patient = state.currentPatient;
    const doc = state.doctors.find(d => d.id === patient.doctorId) || state.doctors[0];
    const dept = state.departments.find(dep => dep.id === patient.departmentId) || state.departments[1];

    // Numbers calculation
    const patientNum = parseInt(patient.token.split('-')[1], 10);
    const servingNum = parseInt(doc.servingToken.split('-')[1], 10);
    const patientsAhead = Math.max(0, patientNum - servingNum);
    const estimatedWait = Math.max(0, patientsAhead * 4);

    // Update Token & Status
    const tokenDisplay = document.getElementById('patient-token-badge');
    if (tokenDisplay) tokenDisplay.textContent = patient.token;

    const servingDisplay = document.getElementById('patient-serving-token');
    if (servingDisplay) servingDisplay.textContent = doc.servingToken;

    const aheadDisplay = document.getElementById('patient-ahead-count');
    if (aheadDisplay) aheadDisplay.textContent = patientsAhead;

    const waitDisplay = document.getElementById('patient-est-wait');
    if (waitDisplay) waitDisplay.textContent = `${estimatedWait} mins`;

    // Circular SVG Progress calculation
    const circleProgress = document.getElementById('circular-progress-meter');
    const statusPill = document.getElementById('patient-status-pill');

    if (circleProgress) {
      // Total queue offset calculation (stroke-dasharray = 660)
      const maxAhead = 10;
      const progressFraction = Math.min(1, Math.max(0, (maxAhead - patientsAhead) / maxAhead));
      const offset = 660 - (660 * progressFraction);
      circleProgress.style.strokeDashoffset = offset;

      if (patientsAhead === 0) {
        circleProgress.style.stroke = '#10B981'; // Emerald
      } else if (patientsAhead <= 2) {
        circleProgress.style.stroke = '#F59E0B'; // Amber
      } else {
        circleProgress.style.stroke = '#0284C7'; // Blue
      }
    }

    if (statusPill) {
      if (patientsAhead === 0) {
        statusPill.textContent = 'Token Called (Room 3)';
        statusPill.style.background = '#ECFDF5';
        statusPill.style.color = '#065F46';
        statusPill.style.borderColor = '#A7F3D0';
      } else if (patientsAhead === 1) {
        statusPill.textContent = 'You are next!';
        statusPill.style.background = '#FFFBEB';
        statusPill.style.color = '#92400E';
        statusPill.style.borderColor = '#FDE68A';
      } else {
        statusPill.textContent = 'In Queue';
        statusPill.style.background = '#E0F2FE';
        statusPill.style.color = '#0369A1';
        statusPill.style.borderColor = '#BAE6FD';
      }
    }

    // Doctor info on dashboard
    const docName = document.getElementById('patient-doc-name');
    if (docName) docName.textContent = doc.name;

    const docSpec = document.getElementById('patient-doc-spec');
    if (docSpec) docSpec.textContent = `${doc.specialization} • ${dept.floor}`;

    const docRoom = document.getElementById('patient-doc-room');
    if (docRoom) docRoom.textContent = doc.room;

    // Check-in button status
    const checkinBtn = document.getElementById('btn-patient-checkin');
    if (checkinBtn) {
      if (patient.isCheckedIn) {
        checkinBtn.innerHTML = `✓ Checked In (${patient.checkInTime})`;
        checkinBtn.classList.remove('btn-primary');
        checkinBtn.classList.add('btn-secondary');
      } else {
        checkinBtn.innerHTML = `📍 Self Check-In at Hospital`;
        checkinBtn.classList.add('btn-primary');
        checkinBtn.classList.remove('btn-secondary');
      }
    }
  }

  // 3. Find Doctor & Filtering
  renderDoctorCards(state = window.qflowState.get()) {
    const container = document.getElementById('doctors-grid-container');
    if (!container) return;

    const searchInput = document.getElementById('doctor-search-input');
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const activeDeptBtn = document.querySelector('.dept-pill-btn.active');
    const selectedDeptId = activeDeptBtn ? activeDeptBtn.getAttribute('data-dept-id') : 'ALL';

    const sortSelect = document.getElementById('doctor-sort-select');
    const sortBy = sortSelect ? sortSelect.value : 'recommended';

    let filtered = state.doctors.filter(doc => {
      const matchSearch = doc.name.toLowerCase().includes(query) ||
        doc.specialization.toLowerCase().includes(query) ||
        doc.room.toLowerCase().includes(query);
      const matchDept = selectedDeptId === 'ALL' || doc.departmentId === selectedDeptId;
      return matchSearch && matchDept;
    });

    // Sorting
    if (sortBy === 'wait') {
      filtered.sort((a, b) => a.estimatedWait - b.estimatedWait);
    } else if (sortBy === 'experience') {
      filtered.sort((a, b) => parseInt(b.experience) - parseInt(a.experience));
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    container.innerHTML = filtered.map(doc => {
      const hasRec = doc.timeSlots.some(s => s.isRecommended);
      return `
        <div class="doctor-card">
          ${hasRec ? `<span class="badge-recommended">⭐ Recommended Slot</span>` : ''}
          <div class="doc-card-top">
            <img src="${doc.avatar}" alt="${doc.name}" class="doc-card-avatar" />
            <div class="doc-card-details">
              <h3>${doc.name}</h3>
              <div class="doc-card-specialty">${doc.specialization}</div>
              <div class="doc-card-meta">🎓 ${doc.qualifications}</div>
              <div class="doc-card-meta">⏳ ${doc.experience} • ⭐ ${doc.rating} (${doc.reviewsCount})</div>
            </div>
          </div>
          
          <div class="doc-queue-bar">
            <div>
              <div style="font-size:0.75rem; color:var(--slate-500); font-weight:600;">ACTIVE QUEUE</div>
              <div style="font-size:1.1rem; font-weight:800; color:var(--navy-900);">
                ${doc.queueCount} Patients <span style="font-size:0.8rem; color:var(--slate-400);">(Serving ${doc.servingToken})</span>
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:0.75rem; color:var(--slate-500); font-weight:600;">EST. WAIT</div>
              <div style="font-size:1.1rem; font-weight:800; color:${doc.estimatedWait < 20 ? 'var(--status-low)' : 'var(--status-mod)'};">
                ~${doc.estimatedWait} mins
              </div>
            </div>
          </div>

          <div style="margin-bottom: 1.25rem;">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--slate-500); margin-bottom: 0.4rem;">AVAILABLE SLOTS TODAY:</div>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              ${doc.timeSlots.map(s => `
                <span style="font-size:0.75rem; padding:0.25rem 0.55rem; border-radius:var(--radius-sm); font-weight:700; background:${s.traffic === 'low' ? 'var(--status-low-bg)' : (s.traffic === 'moderate' ? 'var(--status-mod-bg)' : 'var(--status-high-bg)')}; color:${s.traffic === 'low' ? 'var(--status-low-text)' : (s.traffic === 'moderate' ? 'var(--status-mod-text)' : 'var(--status-high-text)')}; border:1px solid ${s.traffic === 'low' ? 'var(--status-low-border)' : (s.traffic === 'moderate' ? 'var(--status-mod-border)' : 'var(--status-high-border)')};">
                  ${s.time} (${s.wait}m)
                </span>
              `).join('')}
            </div>
          </div>

          <button class="btn-primary" style="width: 100%; justify-content: center;" onclick="window.qflowApp.openBookingModal('${doc.id}')">
            📅 Book Smart Slot
          </button>
        </div>
      `;
    }).join('');
  }

  // Filter department pills click
  selectDeptFilter(deptId, element) {
    document.querySelectorAll('.dept-pill-btn').forEach(btn => btn.classList.remove('active'));
    if (element) element.classList.add('active');
    this.renderDoctorCards();
  }

  // 4. Open Smart Booking Modal for Selected Doctor
  openBookingModal(doctorId) {
    const state = window.qflowState.get();
    const doc = state.doctors.find(d => d.id === doctorId) || state.doctors[0];

    const modalDocName = document.getElementById('booking-doc-name');
    const modalDocSpec = document.getElementById('booking-doc-spec');
    const modalDocAvatar = document.getElementById('booking-doc-avatar');
    const slotsContainer = document.getElementById('booking-slots-container');

    if (modalDocName) modalDocName.textContent = doc.name;
    if (modalDocSpec) modalDocSpec.textContent = `${doc.specialization} • ${doc.room}`;
    if (modalDocAvatar) modalDocAvatar.src = doc.avatar;

    if (slotsContainer) {
      slotsContainer.innerHTML = doc.timeSlots.map((slot, idx) => `
        <div class="slot-item-btn ${slot.isRecommended ? 'selected' : ''}" data-slot-idx="${idx}" onclick="window.qflowApp.selectSlot(${idx}, this)">
          ${slot.isRecommended ? `<span class="slot-badge-rec">RECOMMENDED</span>` : ''}
          <div class="slot-time">${slot.time}</div>
          <div class="slot-traffic" style="color: ${slot.traffic === 'low' ? 'var(--status-low)' : (slot.traffic === 'moderate' ? 'var(--status-mod)' : 'var(--status-high)')};">
            ${slot.label}
          </div>
          <div class="slot-wait">Expected Wait: <strong>~${slot.wait} mins</strong></div>
        </div>
      `).join('');
    }

    // Save selected doctor on modal element
    const modal = document.getElementById('booking-modal');
    if (modal) {
      modal.setAttribute('data-selected-doc-id', doc.id);
      modal.setAttribute('data-selected-slot-idx', '0');
      this.openModal('booking-modal');
    }
  }

  selectSlot(idx, element) {
    document.querySelectorAll('.slot-item-btn').forEach(b => b.classList.remove('selected'));
    if (element) element.classList.add('selected');
    const modal = document.getElementById('booking-modal');
    if (modal) modal.setAttribute('data-selected-slot-idx', idx);
  }

  confirmBooking() {
    const modal = document.getElementById('booking-modal');
    const docId = modal.getAttribute('data-selected-doc-id') || 'DOC-01';
    const slotIdx = parseInt(modal.getAttribute('data-selected-slot-idx') || '0', 10);
    const patientNameInput = document.getElementById('booking-patient-name');
    const patientName = patientNameInput ? patientNameInput.value || "Rahul Sharma" : "Rahul Sharma";

    const state = window.qflowState.get();
    const doc = state.doctors.find(d => d.id === docId);
    const slot = doc ? doc.timeSlots[slotIdx] || doc.timeSlots[0] : { time: "10:30 AM", wait: 24 };

    const newPatient = window.qflowState.bookAppointment(docId, slot, patientName);
    this.closeModal('booking-modal');

    this.showToast(`🎉 Appointment Confirmed! Generated Token: ${newPatient.token}`, 'success');
    window.qflowSimulation.playBeep('success');
    this.navigateTo('patient-dashboard');
  }

  // 5. Live Virtual Queue View
  renderLiveVirtualQueue(state) {
    const patient = state.currentPatient;
    const doc = state.doctors.find(d => d.id === patient.doctorId) || state.doctors[0];

    const pNum = parseInt(patient.token.split('-')[1], 10);
    const sNum = parseInt(doc.servingToken.split('-')[1], 10);
    const ahead = Math.max(0, pNum - sNum);
    const wait = Math.max(0, ahead * 4);

    const tokenEl = document.getElementById('live-page-token');
    const servingEl = document.getElementById('live-page-serving');
    const aheadEl = document.getElementById('live-page-ahead');
    const waitEl = document.getElementById('live-page-wait');
    const statusMsgEl = document.getElementById('live-page-status-msg');
    const trackFillEl = document.getElementById('live-queue-track-fill');

    if (tokenEl) tokenEl.textContent = patient.token;
    if (servingEl) servingEl.textContent = doc.servingToken;
    if (aheadEl) aheadEl.textContent = ahead;
    if (waitEl) waitEl.textContent = `${wait} mins`;

    // Linear track fill (0 to 100%)
    if (trackFillEl) {
      const percentage = Math.min(100, Math.max(10, ((10 - ahead) / 10) * 100));
      trackFillEl.style.width = `${percentage}%`;
    }

    if (statusMsgEl) {
      if (ahead === 0) {
        statusMsgEl.className = 'live-status-message status-called-banner';
        statusMsgEl.innerHTML = `🔔 <strong>PLEASE PROCEED TO ${doc.room.toUpperCase()}</strong>`;
      } else if (ahead === 1) {
        statusMsgEl.className = 'live-status-message status-waiting-banner';
        statusMsgEl.innerHTML = `⚠️ <strong>YOU ARE NEXT!</strong> Please stand by near ${doc.room}.`;
      } else {
        statusMsgEl.className = 'live-status-message status-waiting-banner';
        statusMsgEl.innerHTML = `⏳ <strong>Currently in Virtual Queue</strong> — You can wait comfortably at home.`;
      }
    }
  }

  // 6. Smart Arrival System View & Countdown Timer
  renderSmartArrival(state) {
    const patient = state.currentPatient;
    const doc = state.doctors.find(d => d.id === patient.doctorId) || state.doctors[0];

    const apptTimeEl = document.getElementById('smart-scheduled-time');
    const recArrivalEl = document.getElementById('smart-rec-arrival-time');
    const bufferEl = document.getElementById('smart-buffer-mins');

    if (apptTimeEl) apptTimeEl.textContent = patient.appointmentTime;
    if (recArrivalEl) recArrivalEl.textContent = patient.smartArrival.recommendedArrival;
    if (bufferEl) bufferEl.textContent = `${patient.smartArrival.bufferMinutes} mins buffer`;
  }

  startSmartArrivalCountdown() {
    if (this.countdownTimer) clearInterval(this.countdownTimer);

    let totalSeconds = 42 * 60 + 15; // Initial 42m 15s

    this.countdownTimer = setInterval(() => {
      if (totalSeconds > 0) totalSeconds -= 1;
      const mins = Math.floor(totalSeconds / 60);
      const secs = totalSeconds % 60;

      const countdownEl = document.getElementById('smart-countdown-display');
      if (countdownEl) {
        countdownEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
    }, 1000);
  }

  // 7. Department Crowd Heatmap & Queue Balancer
  renderHeatmapAndBalancer(state) {
    const container = document.getElementById('dept-heatmap-container');
    if (!container) return;

    container.innerHTML = state.departments.map(dept => {
      return `
        <div class="heatmap-card border-${dept.status}">
          <div class="heatmap-dept-header">
            <div>
              <h3 style="font-size:1.15rem; font-weight:700; color:var(--navy-900); margin-bottom:0.2rem;">${dept.name}</h3>
              <div style="font-size:0.82rem; color:var(--slate-500);">${dept.floor}</div>
            </div>
            <span class="heatmap-pill" style="font-size:0.75rem; font-weight:800; padding:0.25rem 0.6rem; border-radius:var(--radius-full); background:${dept.status === 'low' ? 'var(--status-low-bg)' : (dept.status === 'moderate' ? 'var(--status-mod-bg)' : 'var(--status-high-bg)')}; color:${dept.status === 'low' ? 'var(--status-low-text)' : (dept.status === 'moderate' ? 'var(--status-mod-text)' : 'var(--status-high-text)')}; border:1px solid ${dept.status === 'low' ? 'var(--status-low-border)' : (dept.status === 'moderate' ? 'var(--status-mod-border)' : 'var(--status-high-border)')};">
              ${dept.crowdLevel}
            </span>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:baseline; margin:1rem 0 0.5rem;">
            <div style="font-size:0.85rem; color:var(--slate-500);">Current Waiting:</div>
            <div style="font-size:1.6rem; font-weight:800; color:${dept.status === 'low' ? 'var(--status-low)' : (dept.status === 'moderate' ? 'var(--status-mod)' : 'var(--status-high)')};">
              ~${dept.currentWait} mins
            </div>
          </div>

          <div style="background:var(--slate-100); height:8px; border-radius:var(--radius-full); overflow:hidden; margin-bottom:1rem;">
            <div style="background:${dept.status === 'low' ? 'var(--status-low)' : (dept.status === 'moderate' ? 'var(--status-mod)' : 'var(--status-high)')}; width:${Math.min(100, (dept.currentWait / 60) * 100)}%; height:100%;"></div>
          </div>

          <div style="font-size:0.82rem; color:var(--slate-500); margin-bottom:0.75rem;">
            👨‍⚕️ ${dept.activeDoctors} Active Doctors • 👥 ${dept.waitingCount} in Queue
          </div>

          <div class="best-time-badge">
            🕒 Best time to visit today: <strong>${dept.bestTimeToday}</strong>
          </div>
        </div>
      `;
    }).join('');
  }

  // 8. Multi-Department Patient Journey
  renderPatientJourney(state) {
    const listEl = document.getElementById('journey-timeline-list');
    if (!listEl) return;

    let totalDuration = 0;

    listEl.innerHTML = state.patientJourney.map((step, idx) => {
      totalDuration += step.duration;
      let statusIcon = '○';
      let statusClass = step.status; // completed, in-progress, upcoming

      if (step.status === 'completed') statusIcon = '✓';
      if (step.status === 'in-progress') statusIcon = '→';

      return `
        <li class="timeline-step-item ${statusClass}">
          <div class="timeline-bullet">${statusIcon}</div>
          <div class="timeline-content-box">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.35rem;">
              <h4 style="font-size:1.05rem; font-weight:700; color:var(--navy-900);">${step.title}</h4>
              <span style="font-size:0.78rem; font-weight:700; padding:0.2rem 0.55rem; border-radius:var(--radius-sm); background:${step.status === 'completed' ? 'var(--status-low-bg)' : (step.status === 'in-progress' ? 'var(--primary-light)' : 'var(--slate-200)')}; color:${step.status === 'completed' ? 'var(--status-low-text)' : (step.status === 'in-progress' ? 'var(--primary)' : 'var(--slate-600)')};">
                ${step.status.toUpperCase()} • ${step.duration} mins
              </span>
            </div>
            <div style="font-size:0.85rem; color:var(--slate-500); margin-bottom:0.25rem;">📍 ${step.location}</div>
            <p style="font-size:0.85rem; color:var(--slate-600); line-height:1.4;">${step.details}</p>
            ${step.timeCompleted ? `<div style="font-size:0.75rem; color:var(--status-low); font-weight:700; margin-top:0.4rem;">Completed at: ${step.timeCompleted}</div>` : ''}
          </div>
        </li>
      `;
    }).join('');

    const totalTimeEl = document.getElementById('journey-total-time');
    if (totalTimeEl) totalTimeEl.textContent = `${totalDuration} minutes`;
  }

  // 9. Doctor Dashboard (Dr. Priya Sharma)
  renderDoctorDashboard(state) {
    const doc = state.doctors.find(d => d.id === 'DOC-01') || state.doctors[0];
    const patient = state.currentPatient;

    const curTokenEl = document.getElementById('doctor-current-patient-token');
    if (curTokenEl) curTokenEl.textContent = doc.servingToken;

    const queueCountEl = document.getElementById('doctor-queue-count');
    if (queueCountEl) queueCountEl.textContent = `${doc.queueCount} Patients Waiting`;

    const nextListEl = document.getElementById('doctor-next-queue-list');
    if (nextListEl && doc.queueList) {
      nextListEl.innerHTML = doc.queueList.slice(0, 5).map(token => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:0.75rem 1rem; background:var(--slate-50); border:1px solid var(--slate-200); border-radius:var(--radius-md); margin-bottom:0.5rem;">
          <span style="font-weight:800; font-size:1.1rem; color:var(--navy-900);">${token}</span>
          <span style="font-size:0.8rem; color:var(--slate-500);">Regular OPD Slot</span>
          <button class="role-badge-btn" onclick="window.qflowApp.callSpecificPatient('${token}')">Call Patient</button>
        </div>
      `).join('');
    }
  }

  callSpecificPatient(token) {
    const doc = window.qflowState.get().doctors.find(d => d.id === 'DOC-01');
    doc.servingToken = token;
    window.qflowState.saveState();
    this.showToast(`Called Token ${token} to Room 3!`, 'success');
    window.qflowSimulation.playBeep('call');
  }

  doctorCallNext() {
    window.qflowState.advanceDoctorQueue('DOC-01');
    this.showToast('Advanced to next patient in queue!', 'info');
    window.qflowSimulation.playBeep('next');
  }

  doctorCompleteConsultation() {
    window.qflowState.advanceDoctorQueue('DOC-01');
    this.showToast('Consultation marked completed. Next token summoned.', 'success');
    window.qflowSimulation.playBeep('call');
  }

  // 10. Admin Command Center & Bottleneck Detector
  renderAdminDashboard(state) {
    const info = state.hospitalInfo;
    const bottleneck = state.bottleneck;

    const totalEl = document.getElementById('admin-total-patients');
    const waitEl = document.getElementById('admin-avg-wait');
    const effEl = document.getElementById('admin-efficiency');
    const noShowEl = document.getElementById('admin-noshow-rate');

    if (totalEl) totalEl.textContent = info.totalDailyPatients.toLocaleString();
    if (waitEl) waitEl.textContent = `${info.avgWaitTime} mins`;
    if (effEl) effEl.textContent = `${info.queueEfficiency}%`;
    if (noShowEl) noShowEl.textContent = `${info.noShowRate}%`;

    // Bottleneck Card
    const bottleneckCard = document.getElementById('bottleneck-card');
    const bottleneckTitle = document.getElementById('bottleneck-title');
    const bottleneckDesc = document.getElementById('bottleneck-desc');
    const bottleneckBtn = document.getElementById('btn-optimize-bottleneck');

    if (bottleneckCard && bottleneck) {
      if (bottleneck.isOptimized) {
        bottleneckCard.className = 'bottleneck-alert-card resolved';
        if (bottleneckTitle) bottleneckTitle.innerHTML = `✓ QUEUE OPTIMIZED (Resolved)`;
        if (bottleneckDesc) bottleneckDesc.textContent = `Neurology waiting time reduced from 54 mins → ${bottleneck.optimizedWait} mins via dynamic counter redistribution.`;
        if (bottleneckBtn) {
          bottleneckBtn.textContent = '✓ Load Rebalanced';
          bottleneckBtn.disabled = true;
          bottleneckBtn.style.opacity = '0.7';
        }
      } else {
        bottleneckCard.className = 'bottleneck-alert-card';
        if (bottleneckTitle) bottleneckTitle.innerHTML = `⚠ BOTTLENECK DETECTED (${bottleneck.department})`;
        if (bottleneckDesc) bottleneckDesc.textContent = `Current Waiting: ${bottleneck.currentWait} mins | ${bottleneck.patientVolume}. Action: ${bottleneck.suggestedAction}`;
        if (bottleneckBtn) {
          bottleneckBtn.innerHTML = `⚡ Optimize Queue Now`;
          bottleneckBtn.disabled = false;
          bottleneckBtn.style.opacity = '1';
        }
      }
    }

    // No-Show Recovery Table
    const tableBody = document.getElementById('no-show-table-body');
    if (tableBody) {
      tableBody.innerHTML = state.noShowSlots.map(slot => `
        <tr>
          <td><strong>${slot.token}</strong></td>
          <td>${slot.patientName}</td>
          <td>${slot.department} (${slot.doctorName})</td>
          <td><span style="color:var(--status-high); font-weight:700;">${slot.missedDuration}</span></td>
          <td>
            ${slot.recoveryState === 'unassigned' ? `
              <button class="demo-btn" style="color:var(--navy-900); background:var(--slate-100); border:1px solid var(--slate-300);" onclick="window.qflowApp.handleReleaseSlot('${slot.id}')">
                🔓 Release Slot
              </button>
            ` : (slot.recoveryState === 'released' ? `
              <button class="btn-primary" style="padding:0.35rem 0.75rem; font-size:0.78rem;" onclick="window.qflowApp.handleAssignSlot('${slot.id}')">
                ⚡ Assign to Next (${slot.waitingListPatient.split(' ')[0]})
              </button>
            ` : `
              <span style="color:var(--status-low); font-weight:800; font-size:0.82rem;">✓ Reassigned to Waiting Patient</span>
            `)}
          </td>
        </tr>
      `).join('');
    }
  }

  handleReleaseSlot(slotId) {
    window.qflowState.releaseNoShowSlot(slotId);
    this.showToast('Slot released for waiting-list patients!', 'info');
  }

  handleAssignSlot(slotId) {
    window.qflowState.assignNoShowSlot(slotId);
    this.showToast('Slot successfully assigned to waiting patient! Doctor idle time eliminated.', 'success');
    window.qflowSimulation.playBeep('success');
  }

  optimizeQueueAI() {
    window.qflowState.optimizeBottleneck();
    this.showToast('AI Queue Optimizer Executed! Neurology wait dropped from 54m → 32m.', 'success');
    window.qflowSimulation.playBeep('success');
  }

  // 11. Waiting Hall TV Display Mode / Kiosk
  renderKioskDisplay(state) {
    const grid = document.getElementById('kiosk-rooms-grid');
    if (!grid) return;

    grid.innerHTML = state.doctors.map(doc => `
      <div class="kiosk-room-card">
        <div style="font-size:0.85rem; font-weight:700; color:#94A3B8; text-transform:uppercase;">${doc.room}</div>
        <div style="font-size:1.15rem; font-weight:800; color:var(--white);">${doc.name}</div>
        <div style="font-size:0.85rem; color:#38BDF8;">${doc.specialization}</div>
        <div class="kiosk-token-num">${doc.servingToken}</div>
        <div style="font-size:0.82rem; color:#94A3B8;">Next: ${doc.queueList[1] || 'None'} • Wait: ~${doc.estimatedWait}m</div>
      </div>
    `).join('');
  }

  // 12. Digital Prescriptions & Reminders
  renderPrescriptions(state) {
    const container = document.getElementById('prescriptions-grid-container');
    if (!container) return;

    container.innerHTML = state.prescriptions.map(med => `
      <div class="med-card">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.5rem;">
            <h3 style="font-size:1.15rem; font-weight:800; color:var(--navy-900);">${med.name}</h3>
            <span style="font-size:0.75rem; font-weight:700; padding:0.2rem 0.5rem; border-radius:var(--radius-sm); background:var(--primary-light); color:var(--primary);">
              ${med.duration}
            </span>
          </div>
          <div style="font-size:0.85rem; color:var(--slate-500); margin-bottom:0.75rem;">${med.type}</div>
          <div style="background:var(--slate-50); padding:0.75rem; border-radius:var(--radius-md); border:1px solid var(--slate-200); margin-bottom:0.75rem;">
            <div style="font-size:0.82rem; font-weight:700; color:var(--navy-900);">🕒 Schedule: ${med.schedule} (${med.timing})</div>
            <div style="font-size:0.78rem; color:var(--slate-500); margin-top:0.2rem;">💡 ${med.notes}</div>
          </div>
        </div>
        
        <button class="demo-btn" style="color:var(--navy-900); background:${med.isReminderActive ? 'var(--status-low-bg)' : 'var(--slate-100)'}; border:1px solid ${med.isReminderActive ? 'var(--status-low-border)' : 'var(--slate-300)'}; justify-content:center;" onclick="window.qflowApp.toggleMedReminder('${med.id}')">
          ${med.isReminderActive ? '🔔 Reminder Active (SMS & Push)' : '🔕 Enable Dose Reminder'}
        </button>
      </div>
    `).join('');
  }

  toggleMedReminder(medId) {
    const med = window.qflowState.togglePrescriptionReminder(medId);
    if (med.isReminderActive) {
      this.showToast(`Dose reminder activated for ${med.name} at ${med.timing}`, 'success');
    } else {
      this.showToast(`Reminder disabled for ${med.name}`, 'info');
    }
  }
}

// Instantiate global app instance
window.qflowApp = new QFlowApp();
