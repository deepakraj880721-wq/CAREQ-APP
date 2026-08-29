// Q-FLOW Chart.js Visualizations for Hospital Admin Command Center

class QFlowCharts {
  constructor() {
    this.charts = {};
  }

  // Initialize all 4 charts on the Admin Dashboard
  init() {
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js not yet loaded');
      return;
    }

    // Configure Chart.js global defaults for clean healthcare dark/light aesthetics
    Chart.defaults.font.family = "'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif";
    Chart.defaults.color = '#64748B';
    Chart.defaults.borderColor = '#E2E8F0';

    this.renderHourlyTraffic();
    this.renderDeptWaitTimes();
    this.renderDoctorWorkload();
    this.renderQueueEfficiency();
  }

  // Chart 1: Patient Traffic by Hour (Line Chart)
  renderHourlyTraffic() {
    const canvas = document.getElementById('chart-hourly-traffic');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const state = window.qflowState.get();
    const data = state.analytics.hourlyPatients;

    // Create subtle gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(14, 165, 233, 0.35)');
    gradient.addColorStop(1, 'rgba(14, 165, 233, 0.0)');

    if (this.charts.hourly) this.charts.hourly.destroy();

    this.charts.hourly = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: [{
          label: 'Patient Inflow',
          data: data.patients,
          borderColor: '#0EA5E9',
          borderWidth: 3,
          pointBackgroundColor: '#0284C7',
          pointBorderColor: '#FFFFFF',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          fill: true,
          backgroundColor: gradient,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            titleColor: '#F8FAFC',
            bodyColor: '#94A3B8',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => ` ${ctx.raw} Patients / hr`
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            grid: { color: '#F1F5F9' },
            ticks: { stepSize: 50 }
          }
        }
      }
    });
  }

  // Chart 2: Department Waiting Times (Color-coded Bar Chart)
  renderDeptWaitTimes() {
    const canvas = document.getElementById('chart-dept-wait');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const state = window.qflowState.get();
    const depts = state.departments;

    const labels = depts.map(d => d.name.replace(' (Ear, Nose, Throat)', ''));
    const waitTimes = depts.map(d => d.currentWait);

    // Dynamic color coding based on queue thresholds
    const backgroundColors = waitTimes.map(w => {
      if (w < 18) return '#10B981'; // Green
      if (w < 35) return '#F59E0B'; // Amber
      return '#EF4444'; // Red
    });

    if (this.charts.deptWait) this.charts.deptWait.destroy();

    this.charts.deptWait = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Current Wait (Mins)',
          data: waitTimes,
          backgroundColor: backgroundColors,
          borderRadius: 6,
          barThickness: 24
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => ` Estimated Wait: ${ctx.raw} mins`
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            grid: { color: '#F1F5F9' },
            ticks: {
              callback: (val) => `${val}m`
            }
          }
        }
      }
    });
  }

  // Chart 3: Doctor Workload Distribution (Horizontal Bar Chart)
  renderDoctorWorkload() {
    const canvas = document.getElementById('chart-doctor-workload');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const state = window.qflowState.get();
    const doctors = state.doctors.slice(0, 6);

    const labels = doctors.map(d => d.name.replace('Dr. ', ''));
    const activeQueues = doctors.map(d => d.queueCount);

    if (this.charts.workload) this.charts.workload.destroy();

    this.charts.workload = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Active Queue Load',
          data: activeQueues,
          backgroundColor: '#6366F1',
          borderRadius: 6,
          barThickness: 16
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => ` ${ctx.raw} patients in active queue`
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: '#F1F5F9' },
            ticks: { stepSize: 5 }
          },
          y: { grid: { display: false } }
        }
      }
    });
  }

  // Chart 4: Queue Efficiency & SLA Breakdown (Doughnut Chart)
  renderQueueEfficiency() {
    const canvas = document.getElementById('chart-queue-efficiency');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const state = window.qflowState.get();
    const data = state.analytics.queueEfficiency;

    if (this.charts.efficiency) this.charts.efficiency.destroy();

    this.charts.efficiency = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: data.labels,
        datasets: [{
          data: data.data,
          backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
          borderWidth: 2,
          borderColor: '#FFFFFF',
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              padding: 12,
              font: { size: 11 }
            }
          },
          tooltip: {
            backgroundColor: '#0F172A',
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.raw}%`
            }
          }
        }
      }
    });
  }

  // Update charts reactively when state changes
  updateAll() {
    const state = window.qflowState.get();

    // Update Dept Wait Times chart
    if (this.charts.deptWait) {
      const waitTimes = state.departments.map(d => d.currentWait);
      this.charts.deptWait.data.datasets[0].data = waitTimes;
      this.charts.deptWait.data.datasets[0].backgroundColor = waitTimes.map(w => {
        if (w < 18) return '#10B981';
        if (w < 35) return '#F59E0B';
        return '#EF4444';
      });
      this.charts.deptWait.update();
    }

    // Update Workload chart
    if (this.charts.workload) {
      const activeQueues = state.doctors.slice(0, 6).map(d => d.queueCount);
      this.charts.workload.data.datasets[0].data = activeQueues;
      this.charts.workload.update();
    }

    // Update Efficiency chart
    if (this.charts.efficiency) {
      this.charts.efficiency.data.datasets[0].data = state.analytics.queueEfficiency.data;
      this.charts.efficiency.update();
    }
  }
}

// Global Singleton Instance
window.qflowCharts = new QFlowCharts();
