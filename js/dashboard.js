/* js/dashboard.js – professional dashboard with live charts.
 * Every number is COMPUTED from the data via list(); nothing is invented.
 * KPI cards are clickable and open the matching module. */

let _charts = []; // Chart.js instances, destroyed on every re-render

function computeStats() {
  const students = list('students');
  const teachers = list('teachers');
  const classes = list('classes');
  const payments = list('feePayments').filter(p => p.status === 'Paid');
  const collected = payments.reduce((s, p) => s + (p.amount || 0), 0);
  const unpaidChallans = list('feeChallans').filter(c => c.status === 'Unpaid');
  const outstanding = unpaidChallans.reduce((s, c) => s + (c.amount || 0), 0);
  const att = list('studentAttendance');
  const present = att.filter(a => a.status === 'Present').length;
  const attPct = att.length ? Math.round(present / att.length * 1000) / 10 : 0;
  const marks = list('marks');
  const avgMark = marks.length
    ? Math.round(marks.reduce((s, m) => s + (m.obtained / m.total) * 100, 0) / marks.length * 10) / 10
    : 0;
  const expenses = list('expenses').filter(e => e.status === 'Paid')
    .reduce((s, e) => s + (e.amount || 0), 0);
  return { students, teachers, classes, collected, outstanding, attPct, avgMark, expenses,
    unpaidCount: unpaidChallans.length, paymentsCount: payments.length, att: att, marks: marks };
}

function renderDashboard() {
  destroyCharts();
  const s = computeStats();
  const pkr = n => 'PKR ' + Number(n).toLocaleString('en-PK');
  const audit = list('auditLog').slice(-8).reverse();

  // Top students: average % across all their marks
  const byStudent = {};
  s.marks.forEach(m => {
    byStudent[m.student] = byStudent[m.student] || { sum: 0, n: 0 };
    byStudent[m.student].sum += (m.obtained / m.total) * 100;
    byStudent[m.student].n++;
  });
  const top = Object.keys(byStudent).map(name => ({
    name: name, avg: Math.round(byStudent[name].sum / byStudent[name].n * 10) / 10
  })).sort((a, b) => b.avg - a.avg).slice(0, 5);

  // Attendance breakdown for the doughnut chart
  const attCount = { Present: 0, Absent: 0, Leave: 0 };
  s.att.forEach(a => { if (attCount[a.status] !== undefined) attCount[a.status]++; });

  // Fees collected per class (paid payments joined via challans is overkill for the
  // demo, so we group challans by class and count paid vs unpaid amounts)
  const feeByClass = {};
  list('feeChallans').forEach(c => {
    feeByClass[c.class] = feeByClass[c.class] || { paid: 0, unpaid: 0 };
    if (c.status === 'Paid') feeByClass[c.class].paid += c.amount || 0;
    else if (c.status === 'Unpaid') feeByClass[c.class].unpaid += c.amount || 0;
  });

  const kpis = [
    { v: s.students.length, l: 'Students', href: '#/app/students', icon: '🎓' },
    { v: s.teachers.length, l: 'Teachers', href: '#/app/teachers', icon: '👩‍🏫' },
    { v: s.classes.length, l: 'Classes', href: '#/app/classes', icon: '🏫' },
    { v: pkr(s.collected), l: 'Fees collected (' + s.paymentsCount + ' payments)', href: '#/app/feePayments', icon: '💰' },
    { v: pkr(s.outstanding), l: 'Outstanding (' + s.unpaidCount + ' unpaid challans)', href: '#/app/feeChallans', icon: '⏳' },
    { v: s.attPct + '%', l: 'Student attendance', href: '#/app/studentAttendance', icon: '📋' },
    { v: s.avgMark + '%', l: 'Average exam score', href: '#/app/marks', icon: '📝' },
    { v: pkr(s.expenses), l: 'Expenses paid', href: '#/app/expenses', icon: '🧾' }
  ];

  document.getElementById('appView').innerHTML =
    '<div class="dash-head">' +
      '<div><h1>Dashboard</h1>' +
      '<p class="muted">Welcome back, ' + esc(window.currentUser ? window.currentUser.name : 'guest') +
      '. All figures are calculated live from the records in this browser.</p></div>' +
      '<button class="btn btn-primary" onclick="window.print()">Print report</button>' +
    '</div>' +
    '<div class="kpis">' +
      kpis.map(k =>
        '<a class="kpi" href="' + k.href + '" aria-label="Open ' + esc(k.l) + '">' +
          '<span class="kpi-icon" aria-hidden="true">' + k.icon + '</span>' +
          '<div><div class="num">' + esc(k.v) + '</div>' +
          '<div class="muted sm">' + esc(k.l) + '</div></div></a>').join('') +
    '</div>' +
    '<div class="dash-grid">' +
      '<div class="card chart-card"><h3>Fees by class (paid vs unpaid)</h3>' +
        '<div class="chart-box"><canvas id="chartFees" role="img" aria-label="Bar chart of paid and unpaid fees per class"></canvas></div></div>' +
      '<div class="card chart-card"><h3>Attendance breakdown</h3>' +
        '<div class="chart-box"><canvas id="chartAtt" role="img" aria-label="Doughnut chart of attendance statuses"></canvas></div></div>' +
    '</div>' +
    '<div class="dash-grid2">' +
      '<div class="card"><h3>Top students (average %)</h3>' +
        (top.length ? '<ol class="top-list">' + top.map(t =>
          '<li><span>' + esc(t.name) + '</span><strong>' + t.avg + '%</strong></li>').join('') + '</ol>'
          : '<p class="muted">No marks recorded yet.</p>') +
        '<a class="btn btn-sm btn-ghost" href="#/app/marks">Open marks →</a></div>' +
      '<div class="card"><h3>Quick actions</h3><div class="quick-grid">' +
        '<a class="btn" href="#/app/students">➕ New student</a>' +
        '<a class="btn" href="#/app/feePayments">💵 Record payment</a>' +
        '<a class="btn" href="#/app/studentAttendance">📋 Mark attendance</a>' +
        '<a class="btn" href="#/app/notifications">🔔 Send notice</a>' +
        '<a class="btn" href="#/app/exams">📝 Exams</a>' +
        '<a class="btn" href="#/app/auditLog">📜 Audit log</a>' +
      '</div></div>' +
      '<div class="card"><h3>Recent activity</h3>' +
        (audit.length ? '<table><tbody>' + audit.map(a =>
          '<tr><td class="sm muted">' + esc(a.time.replace('T', ' ').slice(0, 16)) + '</td>' +
          '<td><span class="chip">' + esc(a.action) + '</span></td>' +
          '<td>' + esc(a.module) + '</td><td class="sm">' + esc(a.detail) + '</td></tr>').join('') +
          '</tbody></table>' : '<p class="muted">No activity yet.</p>') +
      '</div>' +
    '</div>';

  drawCharts(feeByClass, attCount);
}

function drawCharts(feeByClass, attCount) {
  if (typeof Chart === 'undefined') return; // CDN blocked: tables/lists still work
  const css = getComputedStyle(document.documentElement);
  const c = n => css.getPropertyValue(n).trim() || '#1f4fd8';

  const fees = document.getElementById('chartFees');
  if (fees) _charts.push(new Chart(fees, {
    type: 'bar',
    data: {
      labels: Object.keys(feeByClass),
      datasets: [
        { label: 'Paid', data: Object.keys(feeByClass).map(k => feeByClass[k].paid), backgroundColor: c('--success') },
        { label: 'Unpaid', data: Object.keys(feeByClass).map(k => feeByClass[k].unpaid), backgroundColor: c('--warning') }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } },
      scales: { y: { beginAtZero: true } } }
  }));

  const att = document.getElementById('chartAtt');
  if (att) _charts.push(new Chart(att, {
    type: 'doughnut',
    data: {
      labels: ['Present', 'Absent', 'Leave'],
      datasets: [{ data: [attCount.Present, attCount.Absent, attCount.Leave],
        backgroundColor: [c('--success'), c('--error'), c('--warning')] }]
    },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom' } } }
  }));
}

function destroyCharts() {
  _charts.forEach(ch => { try { ch.destroy(); } catch (e) { /* already gone */ } });
  _charts = [];
}

function kpi(value, label) { // kept for compatibility with older callers
  return '<div class="kpi"><div class="num">' + esc(value) + '</div><div class="muted sm">' + esc(label) + '</div></div>';
}