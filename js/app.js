/* js/app.js – router, demo auth, sidebar, header wiring, export/import. */

const SESSION_KEY = 'sms_demo_session';
window.currentUser = null;

function login(name, role) {
  window.currentUser = { name: name, role: role };
  localStorage.setItem(SESSION_KEY, JSON.stringify(window.currentUser));
  location.hash = '#/app';
}

function logout() {
  window.currentUser = null;
  localStorage.removeItem(SESSION_KEY);
  location.hash = '#/';
}

function isLoggedIn() { return !!window.currentUser; }

/* Show app chrome or public chrome depending on the route. */
function setChrome(appMode) {
  document.getElementById('siteHeader').hidden = appMode;
  document.getElementById('siteFooter').hidden = appMode;
  document.getElementById('appHeader').hidden = !appMode;
  document.getElementById('appLayout').hidden = !appMode;
  document.getElementById('view').hidden = appMode;
  if (appMode) {
    document.getElementById('roleChip').textContent =
      window.currentUser.name + ' · ' + window.currentUser.role;
    buildSidebar();
  }
}

function buildSidebar() {
  const nav = document.getElementById('sidebarNav');
  const current = (location.hash.match(/#\/app\/(\w+)/) || [])[1];
  nav.innerHTML = '<a href="#/app" class="' + (location.hash === '#/app' ? 'active' : '') + '">Dashboard</a>' +
    MODULE_GROUPS.map(g =>
      '<div class="group">' + g.name + '</div>' +
      g.keys.map(k => '<a href="#/app/' + k + '" class="' + (current === k ? 'active' : '') + '">' +
        MODULES[k].title + '</a>').join('')
    ).join('');
}

/* Router: hash-based so the site works from a sub-folder and file://. */
function route() {
  const h = location.hash || '#/';
  const parts = h.replace(/^#\//, '').split('/');

  if (parts[0] === 'app') {
    if (!isLoggedIn()) { location.hash = '#/login'; return; }
    setChrome(true);
    if (parts[1] && MODULES[parts[1]]) renderModule(parts[1]);
    else renderDashboard();
    return;
  }

  setChrome(false);
  const page = parts[0] || 'home';
  const pages = { home: renderHome, about: renderAbout, features: renderFeatures,
    services: renderServices, pricing: renderPricing, contact: renderContact,
    login: renderLogin, signup: renderSignup, dynamic: renderDynamic };
  (pages[page] || renderHome)();
}
window.addEventListener('hashchange', route);

/* Header buttons */
document.getElementById('logoutBtn').addEventListener('click', logout);
document.getElementById('dynamicBtn').addEventListener('click', () => { location.hash = '#/dynamic'; });

document.getElementById('exportBtn').addEventListener('click', () => {
  const blob = new Blob([exportData()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'cloudischool-data.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Data exported as JSON.', 'success');
});

document.getElementById('importInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try { importData(reader.result); toast('Data imported.', 'success'); route(); }
    catch (err) { toast('Import failed: ' + err.message, 'error'); }
  };
  reader.readAsText(file);
  e.target.value = '';
});

/* Mobile menus */
document.getElementById('menuToggle').addEventListener('click', () => {
  const nav = document.getElementById('publicNav');
  const open = nav.style.display === 'flex';
  nav.style.display = open ? '' : 'flex';
  if (!open) { nav.style.flexDirection = 'column'; nav.style.width = '100%'; }
  document.getElementById('menuToggle').setAttribute('aria-expanded', String(!open));
});

const sidebar = document.getElementById('sidebar');
const backdrop = document.getElementById('sidebarBackdrop');
document.getElementById('sidebarToggle').addEventListener('click', () => {
  sidebar.classList.toggle('sidebar-open');
  backdrop.hidden = !sidebar.classList.contains('sidebar-open');
});
backdrop.addEventListener('click', () => {
  sidebar.classList.remove('sidebar-open');
  backdrop.hidden = true;
});

/* Row actions for every module table (event delegation, attached once). */
document.getElementById('appView').addEventListener('click', e => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const key = (location.hash.match(/#\/app\/(\w+)/) || [])[1];
  if (key) handleRowAction(key, btn.dataset.act, btn.dataset.id);
});

/* Restore session on load, then start. */
(function init() {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    if (saved) window.currentUser = JSON.parse(saved);
  } catch (e) { /* corrupted session: start logged out */ }
  route();
})();