/* js/pages.js – public pages, SaaS pages (pricing, login, signup),
 * the contact form (saved to contactMessages) and the DYNAMIC page. */

function pageShell(inner) {
  document.getElementById('view').innerHTML = inner;
  window.scrollTo(0, 0);
}

function renderHome() {
  pageShell(
    '<section class="hero"><h1>Run your whole school from one place</h1>' +
    '<p>CloudiSchool brings students, fees, exams, attendance and 33 modules into one simple system. ' +
    'This is a front-end demo: everything you enter is stored only in your browser.</p>' +
    '<p><a class="btn btn-primary" href="#/login">Try the demo</a> ' +
    '<a class="btn btn-ghost" href="#/pricing">See pricing</a></p></section>' +
    '<section class="section"><h2>What you can try today</h2><div class="grid">' +
    card('Students & parents', 'Full records with search, filters and detail views.') +
    card('Fees', 'Challans, payments, scholarships – with cancel and reverse, never erase.') +
    card('Exams & results', 'Marks entry and result cards with correct totals.') +
    card('Attendance', 'Daily student and staff attendance with a live percentage.') +
    card('SaaS demo', 'Plans from PKR 6,000 per month, tenants and subscriptions.') +
    card('Reports', 'Printable lists and JSON export/import of all data.') +
    '</div></section>');
}

function card(t, d) { return '<div class="card"><h3>' + t + '</h3><p class="muted">' + d + '</p></div>'; }

function renderAbout() {
  pageShell('<section class="section"><h1>About</h1>' +
    '<p>CloudiSchool is a demo school management interface built with plain HTML, CSS and JavaScript. ' +
    'It shows how a school could manage people, academics, money and communication in one place.</p>' +
    '<p>There is no server in this demo. All data lives in your browser’s localStorage, and the ' +
    'storage layer (data.js) is written so it can later be swapped for a real API.</p>' +
    '<p><a class="btn btn-primary" href="#/dynamic">How to make this dynamic →</a></p></section>');
}

function renderFeatures() {
  pageShell('<section class="section"><h1>Features</h1><div class="grid">' +
    card('33 modules', 'From admissions to payroll, every module has create, read, update and delete.') +
    card('Roles', 'Demo login for admin, teacher, student and parent.') +
    card('Audit log', 'Every change is recorded automatically and is read-only.') +
    card('Safe money records', 'Payments, expenses and payroll can only be cancelled or reversed, never erased.') +
    card('Reports', 'Print any list, or export/import all data as JSON.') +
    card('Accessible', 'Keyboard friendly, visible focus, mobile-first layout.') +
    '</div></section>');
}

function renderServices() {
  pageShell('<section class="section"><h1>Services</h1>' +
    '<p>For schools, CloudiSchool-style software typically covers:</p><div class="grid">' +
    card('Admissions', 'Applications, approval and student onboarding.') +
    card('Fee management', 'Structures, challans, payments, scholarships and discounts.') +
    card('Academics', 'Timetable, homework, exams, marks and result cards.') +
    card('Operations', 'Library, transport, hostel, events and notices.') +
    card('Finance', 'Expenses, payroll and branch-level reporting.') +
    card('Communication', 'Notifications and contact messages.') +
    '</div></section>');
}

function renderPricing() {
  const plans = list('plans');
  pageShell('<section class="section"><h1>Pricing</h1>' +
    '<p class="muted">Demo pricing – no card details are ever collected.</p><div class="grid">' +
    plans.map(p => '<div class="card"><h3>' + esc(p.name) + '</h3>' +
      '<div class="price">PKR ' + Number(p.price).toLocaleString('en-PK') + '</div>' +
      '<div class="plan-note">per ' + esc(p.period) + ' · ' + esc(p.students) + '</div>' +
      '<p class="muted">' + esc(p.features) + '</p>' +
      '<a class="btn btn-primary" href="#/signup">Start with ' + esc(p.name) + '</a></div>').join('') +
    '</div></section>');
}

function renderContact() {
  pageShell('<section class="section"><h1>Contact us</h1>' +
    '<p class="muted">Messages are saved to the Contact Messages module in this demo.</p>' +
    '<form id="contactForm" class="form-narrow" novalidate>' +
    '<div class="field"><label for="cName">Your name *</label><input id="cName" required><div class="field-error" id="cNameE"></div></div>' +
    '<div class="field"><label for="cEmail">Email *</label><input id="cEmail" type="email" required><div class="field-error" id="cEmailE"></div></div>' +
    '<div class="field"><label for="cSubj">Subject *</label><input id="cSubj" required><div class="field-error" id="cSubjE"></div></div>' +
    '<div class="field"><label for="cMsg">Message *</label><textarea id="cMsg" required></textarea><div class="field-error" id="cMsgE"></div></div>' +
    '<button class="btn btn-primary">Send message</button></form></section>');
  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    let ok = true;
    [['cName', 'cNameE'], ['cEmail', 'cEmailE'], ['cSubj', 'cSubjE'], ['cMsg', 'cMsgE']].forEach(pair => {
      const err = document.getElementById(pair[1]);
      err.textContent = v(pair[0]) ? '' : 'This field is required.';
      if (!v(pair[0])) ok = false;
    });
    if (!ok) return;
    try {
      create('contactMessages', { name: v('cName'), email: v('cEmail'), subject: v('cSubj'),
        message: v('cMsg'), date: new Date().toISOString().slice(0, 10), status: 'New' });
      toast('Message sent. See it in Contact Messages.', 'success');
      e.target.reset();
    } catch (err) { toast(err.message, 'error'); }
  });
}

function renderLogin() {
  pageShell('<section class="section"><h1>Log in</h1>' +
    '<div class="auth-note">Demo only: any name and password work. No real passwords are collected.</div>' +
    '<form id="loginForm" class="form-narrow" novalidate>' +
    '<div class="field"><label for="lName">Name</label><input id="lName" value="Admin User" required></div>' +
    '<div class="field"><label for="lPass">Password (any text works)</label><input id="lPass" type="password" value="demo"></div>' +
    '<div class="field"><label for="lRole">Role</label><select id="lRole">' +
      ['Admin', 'Teacher', 'Student', 'Parent'].map(r => '<option>' + r + '</option>').join('') +
    '</select></div>' +
    '<button class="btn btn-primary">Log in</button> ' +
    '<a class="btn btn-ghost" href="#/signup">Sign up</a></form></section>');
  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('lName').value.trim() || 'Demo User';
    login(name, document.getElementById('lRole').value);
  });
}

function renderSignup() {
  pageShell('<section class="section"><h1>Sign up</h1>' +
    '<div class="auth-note">Demo only: signing up creates a local session. No real account or card details.</div>' +
    '<form id="signupForm" class="form-narrow" novalidate>' +
    '<div class="field"><label for="sSchool">School name *</label><input id="sSchool" required><div class="field-error" id="sSchoolE"></div></div>' +
    '<div class="field"><label for="sName">Your name *</label><input id="sName" required><div class="field-error" id="sNameE"></div></div>' +
    '<div class="field"><label for="sPlan">Plan</label><select id="sPlan">' +
      list('plans').map(p => '<option>' + esc(p.name) + ' – PKR ' + Number(p.price).toLocaleString('en-PK') + '/' + esc(p.period) + '</option>').join('') +
    '</select></div>' +
    '<button class="btn btn-primary">Create demo account</button></form></section>');
  document.getElementById('signupForm').addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    [['sSchool', 'sSchoolE'], ['sName', 'sNameE']].forEach(p => {
      const v = document.getElementById(p[0]).value.trim();
      document.getElementById(p[1]).textContent = v ? '' : 'This field is required.';
      if (!v) ok = false;
    });
    if (!ok) return;
    login(document.getElementById('sName').value.trim(), 'Admin');
  });
}

function renderDynamic() {
  pageShell('<section class="section"><h1>Do you want to make this DYNAMIC?</h1>' +
    '<p>Right now this app is a front-end demo. <strong>All data lives only in this browser</strong> ' +
    '(localStorage): clear your browser data and it is gone. There are no real logins, and only one ' +
    'person can use it at a time on one device.</p>' +
    '<h2>The next step: Python + PostgreSQL</h2>' +
    '<ol class="steps">' +
    '<li>Keep every screen as it is – they all talk to data.js through list, get, create, update, remove and reverse.</li>' +
    '<li>Build a Python (Flask or Django) API with real tables: students, classes, fees, exams and the other modules.</li>' +
    '<li>Use PostgreSQL as the database, with one table per module and foreign keys between them.</li>' +
    '<li>Add real logins with hashed passwords and roles (admin, teacher, student, parent) – many users at once.</li>' +
    '<li>Replace the bodies of the functions in data.js with fetch() calls to the API. The screens do not change.</li>' +
    '<li>Host it on a live server so every teacher, parent and student sees the same live data.</li>' +
    '</ol>' +
    '<p><a class="btn btn-primary" href="#/app">Back to dashboard</a></p></section>');
}