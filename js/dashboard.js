/* js/dashboard.js – dashboard + printable report.
 * Every number is COMPUTED from the data via list(); nothing is invented. */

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
    unpaidCount: unpaidChallans.length, paymentsCount: payments.length };
}

function renderDashboard() {
  const s = computeStats();
  const pkr = n => 'PKR ' + Number(n).toLocaleString('en-PK');
  const audit = list('auditLog').slice(-6).reverse();

  document.getElementById('appView').innerHTML =
    '<h1>Dashboard</h1>' +
    '<p class="muted">All figures below are calculated live from the records in this browser.</p>' +
    '<div class="kpis">' +
      kpi(s.students.length, 'Students') +
      kpi(s.teachers.length, 'Teachers') +
      kpi(s.classes.length, 'Classes') +
      kpi(pkr(s.collected), 'Fees collected (' + s.paymentsCount + ' payments)') +
      kpi(pkr(s.outstanding), 'Outstanding fees (' + s.unpaidCount + ' unpaid challans)') +
      kpi(s.attPct + '%', 'Student attendance') +
      kpi(s.avgMark + '%', 'Average exam score') +
      kpi(pkr(s.expenses), 'Expenses paid') +
    '</div>' +
    '<div class="grid">' +
      '<div class="card"><h3>Quick actions</h3>' +
        '<p><a href="#/app/students">Students</a> · <a href="#/app/feePayments">Fee payments</a> · ' +
        '<a href="#/app/marks">Marks</a> · <a href="#/app/auditLog">Audit log</a></p>' +
        '<button class="btn btn-primary" onclick="window.print()">Print dashboard report</button></div>' +
      '<div class="card"><h3>Recent activity (audit log)</h3>' +
        (audit.length ? '<table><tbody>' + audit.map(a =>
          '<tr><td>' + esc(a.time.replace('T', ' ').slice(0, 19)) + '</td><td>' + esc(a.user) +
          '</td><td>' + esc(a.action) + '</td><td>' + esc(a.module) + '</td></tr>').join('') +
          '</tbody></table>' : '<p class="muted">No activity yet.</p>') +
      '</div>' +
    '</div>';
}

function kpi(value, label) {
  return '<div class="kpi"><div class="num">' + esc(value) + '</div><div class="muted sm">' + esc(label) + '</div></div>';
}