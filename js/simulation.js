// Q-FLOW Hackathon Simulation Engine & Sound Synthesizer

class QFlowSimulation {
  constructor() {
    this.isRunning = false;
    this.timer = null;
    this.intervalMs = 3500; // 3.5s per step in auto mode
    this.audioCtx = null;
    this.currentDemoStep = 0;
    this.demoSteps = [
      {
        step: 1,
        title: "1. Patient Opens Q-FLOW",
        desc: "Explore the landing page showing core statistics and the 'Stop Waiting. Start Moving.' philosophy.",
        action: () => window.qflowApp.navigateTo('landing'),
        hint: "Notice the 42% Less Waiting metric and live queue preview mockup."
      },
      {
        step: 2,
        title: "2. Search for a Doctor",
        desc: "Navigate to the Find Doctor portal to search specialists across 6 hospital departments.",
        action: () => window.qflowApp.navigateTo('find-doctor'),
        hint: "Search for 'Cardiology' or filter by waiting time."
      },
      {
        step: 3,
        title: "3. Check Doctor Availability",
        desc: "View Dr. Priya Sharma's real-time queue count and estimated waiting times.",
        action: () => {
          window.qflowApp.navigateTo('find-doctor');
        },
        hint: "Card shows 12 years experience, rating 4.9, and live queue status."
      },
      {
        step: 4,
        title: "4. Live Queue & Traffic Comparison",
        desc: "Inspect the Queue Balancer showing Dr. Arvind (32 in queue, 48m wait) vs Dr. Priya (8 in queue, 12m wait).",
        action: () => window.qflowApp.navigateTo('departments'),
        hint: "Queue Balancer recommends Dr. Priya and saves 36 minutes!"
      },
      {
        step: 5,
        title: "5. Select Low-Wait Slot",
        desc: "Open Smart Booking modal and view color-coded crowd predictions: 🔴 High, 🟡 Moderate, 🟢 Low (RECOMMENDED).",
        action: () => window.qflowApp.openBookingModal('DOC-01'),
        hint: "Select the 2:30 PM slot marked with the green RECOMMENDED badge."
      },
      {
        step: 6,
        title: "6. Book Appointment & Get Token",
        desc: "Confirm booking to generate instant digital token Q-27 with dynamic queue assignment.",
        action: () => {
          window.qflowState.bookAppointment('DOC-01', { time: '10:30 AM', traffic: 'moderate', wait: 24 });
          window.qflowApp.closeModal('booking-modal');
          window.qflowApp.showToast('Appointment Confirmed! Token Q-27 generated.', 'success');
          window.qflowApp.navigateTo('patient-dashboard');
        },
        hint: "Digital Token Q-27 generated for Rahul Sharma with Dr. Priya Sharma."
      },
      {
        step: 7,
        title: "7. Track Queue from Home",
        desc: "View the circular queue progress meter: Currently Serving Q-21, 6 Patients Ahead, 24 mins wait.",
        action: () => window.qflowApp.navigateTo('live-queue'),
        hint: "The patient stays comfortably at home instead of waiting in crowded hospital halls."
      },
      {
        step: 8,
        title: "8. Smart Arrival Recommendation",
        desc: "Q-FLOW calculates recommended arrival (10:20 AM) closer to consultation instead of arriving 1 hour early.",
        action: () => window.qflowApp.navigateTo('smart-arrival'),
        hint: "Live countdown timer ensures zero unnecessary waiting room congestion."
      },
      {
        step: 9,
        title: "9. Patient Check-In at Hospital",
        desc: "Simulate arrival and self-service QR check-in at the hospital entrance.",
        action: () => {
          window.qflowState.checkInPatient();
          window.qflowApp.showToast('Checked in successfully at Central Kiosk! Proceeding to Triage.', 'success');
          window.qflowApp.navigateTo('journey');
        },
        hint: "Registration and Vitals screening automatically complete."
      },
      {
        step: 10,
        title: "10. Multi-Department Journey",
        desc: "Track the 5-stage patient journey: Registration → Vitals → Diagnostic/ECG → Doctor → Pharmacy.",
        action: () => window.qflowApp.navigateTo('journey'),
        hint: "Total estimated hospital time: 58 mins with real-time stage status."
      },
      {
        step: 11,
        title: "11. Doctor Dashboard (Dr. Priya)",
        desc: "Switch to Doctor Console: Current Patient Q-21, Next queue Q-22, Q-23, Q-24...",
        action: () => window.qflowApp.navigateTo('doctor-portal'),
        hint: "Dr. Priya can call patients, start consultations, and advance the live queue."
      },
      {
        step: 12,
        title: "12. Advance Queue (Q-21 → Q-22)",
        desc: "Doctor calls next patient. Watch patient waiting count drop dynamically across the entire app!",
        action: () => {
          window.qflowState.advanceDoctorQueue('DOC-01');
          window.qflowApp.showToast('Dr. Priya called next patient! Queue advanced.', 'info');
          window.qflowSimulation.playBeep('next');
        },
        hint: "Patient ahead decreases from 6 to 5."
      },
      {
        step: 13,
        title: "13. Patient Reaches 'You are next!'",
        desc: "Simulate queue advancing rapidly to Q-26 (Patients Ahead: 1).",
        action: () => {
          const doc = window.qflowState.get().doctors.find(d => d.id === 'DOC-01');
          doc.servingToken = 'Q-25';
          window.qflowState.advanceDoctorQueue('DOC-01'); // moves to Q-26
          window.qflowApp.navigateTo('live-queue');
          window.qflowSimulation.playBeep('alert');
          window.qflowApp.showToast('Alert: You are next! Please be near Consultation Room 3.', 'warning');
        },
        hint: "Status banner turns Amber: 'You are next!'"
      },
      {
        step: 14,
        title: "14. Token Called: 'Proceed to Room 3'",
        desc: "Doctor calls Q-27! Loud room chime rings, patient is called into Consultation Room 3.",
        action: () => {
          window.qflowState.advanceDoctorQueue('DOC-01'); // moves to Q-27
          window.qflowApp.navigateTo('live-queue');
          window.qflowSimulation.playBeep('call');
          window.qflowApp.showToast('Ding! Token Q-27: Please proceed to Consultation Room 3!', 'success');
        },
        hint: "Status turns bright Emerald Green with clear room guidance."
      },
      {
        step: 15,
        title: "15. Complete Consultation & Prescriptions",
        desc: "Doctor completes consultation. Digital prescription and medicine reminders appear automatically.",
        action: () => {
          window.qflowState.advanceDoctorQueue('DOC-01'); // completes Q-27
          window.qflowApp.navigateTo('prescriptions');
          window.qflowApp.showToast('Consultation Complete! E-Prescription issued with dose reminders.', 'success');
        },
        hint: "Digital prescription shows Atorvastatin, Metoprolol, and Pharmacy counter token."
      },
      {
        step: 16,
        title: "16. Hospital Admin Command Center",
        desc: "Hospital admin views real-time metrics: 1,248 patients, 18 min avg wait, 91% queue efficiency, and 4 live charts.",
        action: () => window.qflowApp.navigateTo('admin-dashboard'),
        hint: "Chart.js displays hourly patient traffic, department wait times, and doctor workload."
      },
      {
        step: 17,
        title: "17. AI Bottleneck Detection",
        desc: "Admin detects severe 54-min bottleneck in Neurology due to unexpected patient surge.",
        action: () => {
          window.qflowApp.navigateTo('admin-dashboard');
          const alertEl = document.getElementById('bottleneck-card');
          if (alertEl) alertEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        },
        hint: "Warning card highlights 54 min wait and suggests redirecting to Dr. Ananya Roy."
      },
      {
        step: 18,
        title: "18. Admin Optimizes Queue (1-Click)",
        desc: "Admin clicks 'Optimize Queue' to trigger AI load rebalancing across OPD counters.",
        action: () => {
          window.qflowState.optimizeBottleneck();
          window.qflowApp.showToast('AI Queue Optimizer Executed! Neurology load redistributed.', 'success');
          window.qflowSimulation.playBeep('success');
        },
        hint: "Wait time drops from 54 mins to 32 mins instantly!"
      },
      {
        step: 19,
        title: "19. No-Show Slot Recovery",
        desc: "Staff releases unused slot for Token Q-19 and reassigns it to waiting list patient Meera Krishnan.",
        action: () => {
          window.qflowState.releaseNoShowSlot('NS-101');
          setTimeout(() => {
            window.qflowState.assignNoShowSlot('NS-101');
            window.qflowApp.showToast('Recovered No-Show Slot! Reassigned to waiting patient Meera Krishnan.', 'success');
          }, 800);
        },
        hint: "Demonstrates how Q-FLOW eliminates wasted doctor idle time!"
      }
    ];
  }

  // Web Audio API Synthesizer for hospital chimes & notifications
  playBeep(type = 'info') {
    try {
      if (!this.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioContext();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      if (type === 'call') {
        // Two-tone airport/hospital ding-dong chime (F5 -> C5)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(698.46, now); // F5
        osc.frequency.setValueAtTime(523.25, now + 0.25); // C5
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.start(now);
        osc.stop(now + 0.8);
      } else if (type === 'alert') {
        // Double pulse alert
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now); // A5
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'success') {
        // Uplifting major triad arpeggio
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
      } else {
        // Gentle soft pop
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch (e) {
      // Audio context might be restricted before user gesture
    }
  }

  // Toggle Live Auto-Simulation
  toggleAutoRun() {
    if (this.isRunning) {
      this.stopAutoRun();
    } else {
      this.startAutoRun();
    }
  }

  startAutoRun() {
    this.isRunning = true;
    this.updateSimulatorUI();
    window.qflowApp.showToast('▶ Live Simulation Started! Queues advancing automatically.', 'info');

    this.timer = setInterval(() => {
      // Advance Cardiology queue
      const res = window.qflowState.advanceDoctorQueue('DOC-01');
      this.playBeep('next');

      // Randomly advance one other doctor to show live activity
      const otherDocs = ['DOC-03', 'DOC-05', 'DOC-06'];
      const randomDoc = otherDocs[Math.floor(Math.random() * otherDocs.length)];
      window.qflowState.advanceDoctorQueue(randomDoc);

      if (res && res.patient.status === 'Called') {
        this.playBeep('call');
        window.qflowApp.showToast(`DING! ${res.patient.token}: Please proceed to ${res.patient.room}!`, 'success');
      }
    }, this.intervalMs);
  }

  stopAutoRun() {
    this.isRunning = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.updateSimulatorUI();
    window.qflowApp.showToast('⏸ Live Simulation Paused.', 'info');
  }

  // Step next manually
  stepNext() {
    const res = window.qflowState.advanceDoctorQueue('DOC-01');
    this.playBeep('next');
    if (res) {
      window.qflowApp.showToast(`Advanced Doctor Queue to ${res.nextTokenStr}`, 'info');
      if (res.patient.status === 'Called') {
        this.playBeep('call');
        window.qflowApp.showToast(`DING! ${res.patient.token}: Please proceed to ${res.patient.room}!`, 'success');
      }
    }
  }

  // Guided Walkthrough Stepper
  startGuidedDemo() {
    this.currentDemoStep = 0;
    this.runDemoStep(0);
  }

  runDemoStep(index) {
    if (index < 0 || index >= this.demoSteps.length) {
      this.currentDemoStep = 0;
      window.qflowApp.closeModal('guided-demo-modal');
      return;
    }
    this.currentDemoStep = index;
    const stepData = this.demoSteps[index];

    // Execute step action
    try {
      stepData.action();
    } catch (e) {
      console.error("Error executing demo step", e);
    }

    // Update guided modal UI
    const modalTitle = document.getElementById('demo-step-title');
    const modalDesc = document.getElementById('demo-step-desc');
    const modalHint = document.getElementById('demo-step-hint');
    const modalProgress = document.getElementById('demo-step-progress');

    if (modalTitle) modalTitle.textContent = stepData.title;
    if (modalDesc) modalDesc.textContent = stepData.desc;
    if (modalHint) modalHint.textContent = `💡 Presentation Tip: ${stepData.hint}`;
    if (modalProgress) modalProgress.textContent = `Step ${index + 1} of ${this.demoSteps.length}`;

    window.qflowApp.openModal('guided-demo-modal');
  }

  nextDemoStep() {
    if (this.currentDemoStep < this.demoSteps.length - 1) {
      this.runDemoStep(this.currentDemoStep + 1);
    } else {
      window.qflowApp.closeModal('guided-demo-modal');
      window.qflowApp.showToast('🎉 Hackathon Demo Flow Completed Successfully!', 'success');
      this.playBeep('success');
    }
  }

  prevDemoStep() {
    if (this.currentDemoStep > 0) {
      this.runDemoStep(this.currentDemoStep - 1);
    }
  }

  // Update button text / state on floating toolbar
  updateSimulatorUI() {
    const btn = document.getElementById('btn-auto-sim');
    if (btn) {
      if (this.isRunning) {
        btn.innerHTML = `<span class="sim-pulse"></span> ⏸ Pause Simulation`;
        btn.classList.add('active');
      } else {
        btn.innerHTML = `▶ Run Live Simulation`;
        btn.classList.remove('active');
      }
    }
  }
}

// Global Singleton Instance
window.qflowSimulation = new QFlowSimulation();
