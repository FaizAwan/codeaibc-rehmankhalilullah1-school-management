/* data.js – the ONE storage layer for the whole demo app.
 * Plain script (no ES modules) so index.html works when double-clicked (file://).
 * Every screen talks to the app ONLY through: list, get, create, update,
 * remove, reverse, exportData, importData. Later you can replace the bodies of
 * these functions with fetch() calls to a Python/PostgreSQL API and the
 * screens keep working unchanged.
 */
const STORAGE_KEY = 'sms_demo_data_v1';

/* Modules whose records must never be erased: only Cancel or Reverse. */
const IMMUTABLE_MODULES = ['feeChallans', 'feePayments', 'expenses', 'payroll',
  'auditLog', 'subscriptions', 'subscriptionPayments'];

let _cache = null; // one in-memory copy; saved to localStorage on every write

function loadData() {
  if (_cache) return _cache;
  const raw = localStorage.getItem(STORAGE_KEY);
  _cache = raw ? JSON.parse(raw) : seedData();
  return _cache;
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(_cache));
}

function generateId(prefix) {
  return (prefix || 'id') + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
}

/* Audit log is written automatically on every create/update/remove/reverse. */
function audit(action, module, detail) {
  const d = loadData();
  d.auditLog.push({
    id: generateId('log'),
    time: new Date().toISOString(),
    user: (window.currentUser && window.currentUser.name) || 'admin',
    action: action, module: module, detail: detail
  });
}

/* ---------- CRUD API (the only functions screens may use) ---------- */

function list(module) {
  const d = loadData();
  if (!Array.isArray(d[module])) return [];
  return d[module].map(r => Object.assign({}, r));
}

function get(module, id) {
  const rec = list(module).find(r => r.id === id);
  if (!rec) throw new Error('Record not found in ' + module);
  return rec;
}

function create(module, record) {
  const d = loadData();
  if (!Array.isArray(d[module])) d[module] = [];
  const rec = Object.assign({ id: generateId(module) }, record);
  d[module].push(rec);
  audit('CREATE', module, rec.name || rec.title || rec.id);
  saveData();
  return Object.assign({}, rec);
}

function update(module, id, changes) {
  const d = loadData();
  const i = d[module].findIndex(r => r.id === id);
  if (i === -1) throw new Error('Record not found in ' + module);
  if (IMMUTABLE_MODULES.indexOf(module) !== -1)
    throw new Error(module + ' records cannot be edited; use Cancel or Reverse.');
  d[module][i] = Object.assign({}, d[module][i], changes, { id: id });
  audit('UPDATE', module, id);
  saveData();
  return Object.assign({}, d[module][i]);
}

function remove(module, id) {
  const d = loadData();
  const i = d[module].findIndex(r => r.id === id);
  if (i === -1) throw new Error('Record not found in ' + module);
  if (IMMUTABLE_MODULES.indexOf(module) !== -1)
    throw new Error(module + ' records cannot be deleted; use Cancel or Reverse.');
  const label = d[module][i].name || d[module][i].title || id;
  d[module].splice(i, 1);
  audit('DELETE', module, label);
  saveData();
}

/* Cancel an active immutable record with a reason (record is kept). */
function cancel(module, id, reason) {
  const d = loadData();
  const i = d[module].findIndex(r => r.id === id);
  if (i === -1) throw new Error('Record not found in ' + module);
  if (IMMUTABLE_MODULES.indexOf(module) === -1)
    throw new Error('Module ' + module + ' is not an immutable module.');
  if (d[module][i].status === 'Cancelled')
    throw new Error('Record is already cancelled.');
  d[module][i].status = 'Cancelled';
  d[module][i].reason = reason || '';
  audit('CANCEL', module, id + ' – ' + (reason || 'no reason given'));
  saveData();
}

/* Reverse a cancelled immutable record back with a reason. */
function reverse(module, id, reason) {
  const d = loadData();
  const i = d[module].findIndex(r => r.id === id);
  if (i === -1) throw new Error('Record not found in ' + module);
  if (d[module][i].status !== 'Cancelled')
    throw new Error('Only cancelled records can be reversed.');
  d[module][i].status = 'Reversed';
  d[module][i].reason = reason || '';
  audit('REVERSE', module, id + ' – ' + (reason || 'no reason given'));
  saveData();
}

function exportData() {
  return JSON.stringify(loadData(), null, 2);
}

function importData(jsonStr) {
  const obj = JSON.parse(jsonStr); // throws on invalid JSON
  if (!Array.isArray(obj.students)) throw new Error('Imported file must contain a students array.');
  _cache = obj;
  saveData();
}

/* ---------- Seed data (realistic sample data for the demo) ---------- */

function seedData() {
  const d = {};
  const keys = ['students', 'parents', 'admissions', 'classes', 'subjects', 'teachers',
    'timetable', 'studentAttendance', 'staffAttendance', 'homework', 'exams', 'marks',
    'feeStructures', 'feeChallans', 'feePayments', 'scholarships', 'libraryBooks',
    'transportRoutes', 'hostels', 'certificates', 'events', 'expenses', 'payroll',
    'usersRoles', 'branches', 'settings', 'notifications', 'auditLog', 'contactMessages',
    'tenants', 'plans', 'subscriptions', 'subscriptionPayments'];
  keys.forEach(k => { d[k] = []; });

  d.classes = [
    { id: 'cls_1', name: 'Class 9', sections: 'A, B', teacher: 'Sana Malik' },
    { id: 'cls_2', name: 'Class 10', sections: 'A, B', teacher: 'Omar Farooq' },
    { id: 'cls_3', name: 'Class 11', sections: 'A', teacher: 'Hina Raza' },
    { id: 'cls_4', name: 'Class 12', sections: 'A, B', teacher: 'Kashif Ali' }
  ];

  d.subjects = [
    { id: 'sub_1', name: 'Mathematics', code: 'MATH', class: 'Class 10' },
    { id: 'sub_2', name: 'Physics', code: 'PHY', class: 'Class 10' },
    { id: 'sub_3', name: 'English', code: 'ENG', class: 'Class 9' },
    { id: 'sub_4', name: 'Computer Science', code: 'CS', class: 'Class 12' },
    { id: 'sub_5', name: 'Urdu', code: 'URD', class: 'Class 9' }
  ];

  d.teachers = [
    { id: 'tch_1', name: 'Sana Malik', subject: 'Mathematics', phone: '+92-300-111-2201', email: 'sana@cloudischool.pk', salary: 65000 },
    { id: 'tch_2', name: 'Omar Farooq', subject: 'Physics', phone: '+92-300-111-2202', email: 'omar@cloudischool.pk', salary: 60000 },
    { id: 'tch_3', name: 'Hina Raza', subject: 'English', phone: '+92-300-111-2203', email: 'hina@cloudischool.pk', salary: 55000 },
    { id: 'tch_4', name: 'Kashif Ali', subject: 'Computer Science', phone: '+92-300-111-2204', email: 'kashif@cloudischool.pk', salary: 70000 }
  ];

  const names = [
    ['Aisha Khan', 'Class 10', 'A', 'Female'], ['Bilal Ahmed', 'Class 12', 'B', 'Male'],
    ['Fatima Noor', 'Class 9', 'A', 'Female'], ['Hamza Sheikh', 'Class 10', 'B', 'Male'],
    ['Zainab Ali', 'Class 11', 'A', 'Female'], ['Usman Tariq', 'Class 9', 'B', 'Male'],
    ['Maryam Javed', 'Class 12', 'A', 'Female'], ['Ali Raza', 'Class 10', 'A', 'Male'],
    ['Hira Aslam', 'Class 9', 'A', 'Female'], ['Bilal Yousaf', 'Class 11', 'A', 'Male']
  ];
  d.students = names.map((n, i) => ({
    id: 'stu_' + (i + 1), name: n[0], class: n[1], section: n[2], gender: n[3],
    rollNo: 101 + i, fatherName: 'Father of ' + n[0].split(' ')[0],
    phone: '+92-321-555-1' + (100 + i), address: 'House ' + (i + 4) + ', Lahore',
    admissionDate: '2023-04-0' + ((i % 9) + 1), status: 'Active'
  }));

  d.parents = d.students.slice(0, 5).map((s, i) => ({
    id: 'par_' + (i + 1), name: s.fatherName, student: s.name,
    phone: s.phone, relation: 'Father', email: 'parent' + (i + 1) + '@example.com'
  }));

  d.admissions = [
    { id: 'adm_1', applicant: 'Noor Hassan', class: 'Class 9', date: '2024-05-02', status: 'Pending', phone: '+92-333-222-1101' },
    { id: 'adm_2', applicant: 'Saad Baig', class: 'Class 10', date: '2024-05-05', status: 'Approved', phone: '+92-333-222-1102' },
    { id: 'adm_3', applicant: 'Iqra Saleem', class: 'Class 11', date: '2024-05-09', status: 'Pending', phone: '+92-333-222-1103' }
  ];

  d.timetable = [
    { id: 'tt_1', class: 'Class 10', section: 'A', day: 'Monday', period: '1', subject: 'Mathematics', teacher: 'Sana Malik' },
    { id: 'tt_2', class: 'Class 10', section: 'A', day: 'Monday', period: '2', subject: 'Physics', teacher: 'Omar Farooq' },
    { id: 'tt_3', class: 'Class 12', section: 'B', day: 'Tuesday', period: '1', subject: 'Computer Science', teacher: 'Kashif Ali' }
  ];

  /* Attendance: 10 students x 10 school days, mixed statuses. */
  const attStatus = ['Present', 'Present', 'Present', 'Absent', 'Present', 'Leave', 'Present', 'Present'];
  let ai = 0;
  d.students.forEach(s => {
    for (let day = 1; day <= 10; day++) {
      d.studentAttendance.push({
        id: 'satt_' + (++ai), student: s.name, class: s.class, section: s.section,
        date: '2024-05-' + (day < 10 ? '0' + day : day), status: attStatus[(ai + day) % attStatus.length]
      });
    }
  });
  d.staffAttendance = d.teachers.map((t, i) => ({
    id: 'fatt_' + (i + 1), staff: t.name, date: '2024-05-10', status: i === 3 ? 'Leave' : 'Present'
  }));

  d.homework = [
    { id: 'hw_1', class: 'Class 10', section: 'A', subject: 'Mathematics', title: 'Exercise 4.2, Q1–Q10', dueDate: '2024-05-15', teacher: 'Sana Malik' },
    { id: 'hw_2', class: 'Class 12', section: 'B', subject: 'Computer Science', title: 'HTML forms worksheet', dueDate: '2024-05-14', teacher: 'Kashif Ali' }
  ];

  d.exams = [
    { id: 'exm_1', title: 'Mid Term 2024', class: 'Class 10', term: 'Mid Term', startDate: '2024-05-20', endDate: '2024-05-28' },
    { id: 'exm_2', title: 'Mid Term 2024', class: 'Class 12', term: 'Mid Term', startDate: '2024-05-20', endDate: '2024-05-28' }
  ];

  /* Marks: 5 subjects per student, marks out of 100. */
  let mi = 0;
  d.students.forEach(s => {
    ['Mathematics', 'Physics', 'English', 'Computer Science', 'Urdu'].forEach(sub => {
      d.marks.push({
        id: 'mrk_' + (++mi), exam: 'Mid Term 2024', student: s.name, class: s.class,
        subject: sub, total: 100, obtained: 45 + ((mi * 7) % 50)
      });
    });
  });

  d.feeStructures = [
    { id: 'fs_1', class: 'Class 9', monthlyFee: 5500, admissionFee: 8000, examFee: 1500 },
    { id: 'fs_2', class: 'Class 10', monthlyFee: 6500, admissionFee: 9000, examFee: 2000 },
    { id: 'fs_3', class: 'Class 11', monthlyFee: 7000, admissionFee: 10000, examFee: 2000 },
    { id: 'fs_4', class: 'Class 12', monthlyFee: 7500, admissionFee: 10000, examFee: 2500 }
  ];

  const feeFor = c => ({ 'Class 9': 5500, 'Class 10': 6500, 'Class 11': 7000, 'Class 12': 7500 }[c]);
  d.students.forEach((s, i) => {
    d.feeChallans.push({
      id: 'chln_' + (i + 1), student: s.name, class: s.class, month: 'May 2024',
      amount: feeFor(s.class), issueDate: '2024-05-01', dueDate: '2024-05-10',
      status: i < 6 ? 'Paid' : 'Unpaid'
    });
  });

  d.feePayments = d.students.slice(0, 6).map((s, i) => ({
    id: 'pay_' + (i + 1), challan: 'chln_' + (i + 1), student: s.name,
    amount: feeFor(s.class), date: '2024-05-0' + ((i % 9) + 1), method: i % 2 ? 'Cash' : 'Bank',
    status: i === 5 ? 'Cancelled' : 'Paid', reason: i === 5 ? 'Duplicate challan issued by mistake' : ''
  }));
  d.feePayments.push({
    id: 'pay_7', challan: 'chln_6', student: d.students[5].name, amount: 6500,
    date: '2024-05-09', method: 'Bank', status: 'Reversed', reason: 'Cheque bounced, re-verified later'
  });

  d.scholarships = [
    { id: 'sch_1', student: 'Aisha Khan', type: 'Merit', percent: 25, reason: 'Top position in Class 9 exams' },
    { id: 'sch_2', student: 'Maryam Javed', type: 'Need based', percent: 50, reason: 'Financial aid committee approval' }
  ];

  d.libraryBooks = [
    { id: 'bk_1', title: 'Concise Physics', author: 'S. L. Arora', isbn: '978-81-234', copies: 5, available: 3 },
    { id: 'bk_2', title: 'Introduction to Algorithms', author: 'Cormen', isbn: '978-02-620', copies: 2, available: 2 },
    { id: 'bk_3', title: 'Urdu Adab ke Aina', author: 'M. Hasan', isbn: '978-96-350', copies: 4, available: 1 }
  ];

  d.transportRoutes = [
    { id: 'tr_1', route: 'R1 – Model Town', driver: 'Rashid', vehicle: 'LEH-4521', fare: 3500 },
    { id: 'tr_2', route: 'R2 – Johar Town', driver: 'Nadeem', vehicle: 'LEH-8834', fare: 4000 }
  ];

  d.hostels = [
    { id: 'hos_1', name: 'Boys Hostel A', capacity: 40, occupied: 32, warden: 'Mr. Aslam' },
    { id: 'hos_2', name: 'Girls Hostel B', capacity: 30, occupied: 21, warden: 'Mrs. Perveen' }
  ];

  d.certificates = [
    { id: 'cert_1', student: 'Bilal Ahmed', type: 'Character Certificate', issueDate: '2024-04-20', status: 'Issued' },
    { id: 'cert_2', student: 'Maryam Javed', type: 'Bonafide Certificate', issueDate: '2024-05-03', status: 'Issued' }
  ];

  d.events = [
    { id: 'evt_1', title: 'Parent–Teacher Meeting', date: '2024-05-18', type: 'Meeting', details: 'Semester 1 results discussion' },
    { id: 'evt_2', title: 'Annual Sports Day', date: '2024-05-25', type: 'Event', details: 'Inter-house athletics' }
  ];

  d.expenses = [
    { id: 'exp_1', title: 'Electricity bill', category: 'Utilities', amount: 85000, date: '2024-05-05', status: 'Paid' },
    { id: 'exp_2', title: 'Lab equipment', category: 'Academics', amount: 120000, date: '2024-05-07', status: 'Paid' },
    { id: 'exp_3', title: 'Bus maintenance', category: 'Transport', amount: 30000, date: '2024-05-09', status: 'Cancelled', reason: 'Duplicate entry' }
  ];

  d.payroll = d.teachers.map((t, i) => ({
    id: 'prl_' + (i + 1), staff: t.name, month: 'May 2024',
    basic: t.salary, deductions: 2000, net: t.salary - 2000,
    date: '2024-05-01', status: 'Paid'
  }));

  d.usersRoles = [
    { id: 'usr_1', name: 'Admin User', email: 'admin@school.pk', role: 'Admin', status: 'Active' },
    { id: 'usr_2', name: 'Sana Malik', email: 'sana@cloudischool.pk', role: 'Teacher', status: 'Active' },
    { id: 'usr_3', name: 'Parent of Aisha', email: 'parent1@example.com', role: 'Parent', status: 'Active' }
  ];

  d.branches = [
    { id: 'br_1', name: 'Main Campus', city: 'Lahore', students: 10, phone: '+92-42-111-222' },
    { id: 'br_2', name: 'City Campus', city: 'Karachi', students: 0, phone: '+92-21-111-333' }
  ];

  d.settings = [
    { id: 'set_1', key: 'School Name', value: 'CloudiSchool Demo Campus' },
    { id: 'set_2', key: 'Currency', value: 'PKR' },
    { id: 'set_3', key: 'Session Year', value: '2024–25' }
  ];

  d.notifications = [
    { id: 'ntf_1', title: 'Fee due reminder', audience: 'Parents', date: '2024-05-08', status: 'Sent' },
    { id: 'ntf_2', title: 'Sports day announcement', audience: 'All', date: '2024-05-10', status: 'Sent' }
  ];

  d.contactMessages = [
    { id: 'msg_1', name: 'Imran Butt', email: 'imran@example.com', subject: 'Admission query',
      message: 'Is Class 8 admission open for the fall term?', date: '2024-05-06', status: 'New' }
  ];

  d.tenants = [
    { id: 'tnt_1', name: 'CloudiSchool Demo Campus', domain: 'demo.cloudischool.pk', plan: 'Starter', status: 'Active' },
    { id: 'tnt_2', name: 'City Grammar School', domain: 'cityg.cloudischool.pk', plan: 'Growth', status: 'Active' }
  ];

  d.plans = [
    { id: 'pln_1', name: 'Starter', price: 6000, period: 'month', students: 'Up to 300', features: 'All 33 modules, email support' },
    { id: 'pln_2', name: 'Growth', price: 12000, period: 'month', students: 'Up to 1,000', features: 'Everything in Starter, priority support, custom domain' },
    { id: 'pln_3', name: 'Campus', price: 20000, period: 'month', students: 'Unlimited', features: 'Multi-branch, dedicated manager, data export' }
  ];

  d.subscriptions = [
    { id: 'sub_1', tenant: 'CloudiSchool Demo Campus', plan: 'Starter', startDate: '2024-01-01', endDate: '2024-12-31', status: 'Active' },
    { id: 'sub_2', tenant: 'City Grammar School', plan: 'Growth', startDate: '2024-03-01', endDate: '2025-02-28', status: 'Active' }
  ];

  d.subscriptionPayments = [
    { id: 'spay_1', tenant: 'CloudiSchool Demo Campus', plan: 'Starter', amount: 6000, month: 'May 2024', date: '2024-05-02', method: 'Bank', status: 'Paid' },
    { id: 'spay_2', tenant: 'City Grammar School', plan: 'Growth', amount: 12000, month: 'May 2024', date: '2024-05-03', method: 'Bank', status: 'Paid' }
  ];

  d.auditLog.push({ id: 'log_1', time: new Date().toISOString(), user: 'System',
    action: 'SEED', module: 'all', detail: 'Sample data created' });

  _cache = d;
  saveData();
  return d;
}