/**
 * CareQ Backend API Validation & Integration Test Suite
 */

const http = require('http');

const BASE_URL = 'http://localhost:5001/api';

function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${BASE_URL}${path}`);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: `${url.pathname}${url.search}`,
      method: method.toUpperCase(),
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting CareQ Backend Integration Tests...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      passed++;
      console.log(`✅ [PASS] ${message}`);
    } else {
      failed++;
      console.error(`❌ [FAIL] ${message}`);
    }
  }

  try {
    // Test 1: Health Endpoint
    const health = await makeRequest('GET', '/health');
    assert(health.status === 200 && health.body.success === true, 'GET /api/health');

    // Test 2: Auth Registration
    const regEmail = `test-patient-${Date.now()}@careq.com`;
    const reg = await makeRequest('POST', '/auth/register', {
      name: 'Test Patient',
      email: regEmail,
      password: 'password123',
      role: 'patient'
    });
    assert(reg.status === 201 && reg.body.success === true && reg.body.token, 'POST /api/auth/register');
    const token = reg.body.token;

    // Test 3: Auth Login
    const login = await makeRequest('POST', '/auth/login', {
      email: regEmail,
      password: 'password123'
    });
    assert(login.status === 200 && login.body.success === true && login.body.token, 'POST /api/auth/login');

    // Test 4: Auth /me
    const me = await makeRequest('GET', '/auth/me', null, { 'Authorization': `Bearer ${token}` });
    assert(me.status === 200 && me.body.user.email === regEmail, 'GET /api/auth/me');

    // Test 5: Doctors List
    const doctors = await makeRequest('GET', '/doctors');
    assert(doctors.status === 200 && doctors.body.data.length > 0, 'GET /api/doctors');

    // Test 6: Doctor Search
    const searchDocs = await makeRequest('GET', '/doctors?search=Priya');
    assert(searchDocs.status === 200 && searchDocs.body.data[0].name.includes('Priya'), 'GET /api/doctors?search=Priya');

    // Test 7: Doctor Specialty Filter
    const filterDocs = await makeRequest('GET', '/doctors?department=Cardiology');
    assert(filterDocs.status === 200 && filterDocs.body.data.every(d => d.specialization.includes('Cardiology')), 'GET /api/doctors?department=Cardiology');

    // Test 8: Doctor Recommendation
    const recDocs = await makeRequest('GET', '/doctors/recommended');
    assert(recDocs.status === 200 && recDocs.body.recommended, 'GET /api/doctors/recommended');

    // Test 9: Slot Selection Queue Scoring
    const slots = await makeRequest('GET', '/appointments/available-slots/DOC-01');
    assert(slots.status === 200 && slots.body.slots.some(s => s.recommended), 'GET /api/appointments/available-slots/DOC-01');

    // Test 10: Create Appointment with Token Generation
    const booking = await makeRequest('POST', '/appointments', {
      doctorId: 'DOC-01',
      appointmentTime: '02:30 PM',
      appointmentDate: '28 August 2026',
      patientId: 'PAT-8842'
    });
    assert(booking.status === 201 && booking.body.queueToken.startsWith('Q-'), 'POST /api/appointments (Token generated)');
    const queueToken = booking.body.queueToken;

    // Test 11: Live Queue Tracking
    const queue = await makeRequest('GET', `/queue/${queueToken}`);
    assert(queue.status === 200 && queue.body.token === queueToken, `GET /api/queue/${queueToken}`);

    // Test 12: Smart Arrival Computation
    const arrival = await makeRequest('GET', `/queue/${queueToken}/smart-arrival`);
    assert(arrival.status === 200 && arrival.body.recommendedArrivalTime, 'GET /api/queue/:token/smart-arrival');

    // Test 13: Journey Stages
    const journey = await makeRequest('GET', '/journey/APT-1001');
    assert(journey.status === 200 && journey.body.data.stages.length === 5, 'GET /api/journey/APT-1001');

    // Test 14: Medicines Prescriptions
    const meds = await makeRequest('GET', '/medicines/PAT-8842');
    assert(meds.status === 200 && meds.body.routine.morning, 'GET /api/medicines/PAT-8842');

    // Test 15: Admin Dashboard Metrics
    const admin = await makeRequest('GET', '/admin/dashboard');
    assert(admin.status === 200 && admin.body.totalPatientsToday, 'GET /api/admin/dashboard');

    // Test 16: Admin Analytics Patients
    const patientsAn = await makeRequest('GET', '/admin/analytics/patients');
    assert(patientsAn.status === 200 && patientsAn.body.data.patients, 'GET /api/admin/analytics/patients');

    // Test 17: Admin Analytics Departments
    const deptAn = await makeRequest('GET', '/admin/analytics/departments');
    assert(deptAn.status === 200 && deptAn.body.data.waitTimes, 'GET /api/admin/analytics/departments');

    // Test 18: Admin Analytics Doctors
    const docAn = await makeRequest('GET', '/admin/analytics/doctors');
    assert(docAn.status === 200 && docAn.body.data.patientsHandled, 'GET /api/admin/analytics/doctors');

    // Test 19: Admin Analytics SLA Queue
    const slaAn = await makeRequest('GET', '/admin/analytics/queue-efficiency');
    assert(slaAn.status === 200 && slaAn.body.data, 'GET /api/admin/analytics/queue-efficiency');

    // Test 20: Bottleneck Detector
    const bottlenecks = await makeRequest('GET', '/admin/bottlenecks');
    assert(bottlenecks.status === 200 && bottlenecks.body.isDetected === true, 'GET /api/admin/bottlenecks');

    // Test 21: AI Bottleneck Optimizer
    const optimize = await makeRequest('POST', '/admin/optimize-queue/DEP-NEURO');
    assert(optimize.status === 200 && optimize.body.after === 32, 'POST /api/admin/optimize-queue/DEP-NEURO');

    // Test 22: Demo Simulation Advance
    const sim = await makeRequest('POST', '/demo/next');
    assert(sim.status === 200 && sim.body.data.currentServing, 'POST /api/demo/next');

    // Test 23: Demo Simulation Reset
    const reset = await makeRequest('POST', '/demo/reset');
    assert(reset.status === 200 && reset.body.success === true, 'POST /api/demo/reset');

    console.log(`\n📊 Test Execution Report: ${passed} passed, ${failed} failed.`);
    if (failed > 0) {
      process.exit(1);
    } else {
      console.log('🚀 All integration tests passed successfully!');
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Integration Test Failed with exception:', error);
    process.exit(1);
  }
}

runTests();
