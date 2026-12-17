/* js/crud.js – ONE generic CRUD screen used by every module.
 * Features: list, search, filter, sort (click headers), pagination,
 * detail view, create/update modal with validation, delete confirm,
 * and Cancel/Reverse with reason for immutable modules. */

const crudState = {}; // per-module UI state: search, filter, sort, dir, page

function esc(s) { // escape user data before putting it in HTML (XSS safety)
  return String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fieldLabel(cfg, name) {
  const f = cfg.fields.find(x => x.name === name);
  return f ? f.label : name;
}

function renderModule(key) {
  const cfg = MODULES[key];
  if (!cfg) { document.getElementById('appView').innerHTML =
    '<div class="empty">Unknown module.</div>'; return; }
  const st = crudState[key] = crudState[key] ||
    { q: '', filter: 'all', sort: cfg.sort || 'name', dir: cfg.sortDesc ? -1 : 1, page: 1, per: 8 };

  let rows = list(key);
  // search across all text fields
  if (st.q) {
    const q = st.q.toLowerCase();
    rows = rows.filter(r => cfg.fields.some(f =>
      String(r[f.name] || '').toLowerCase().includes(q)));
  }
  // filter
  if (cfg.filter && st.filter !== 'all')
    rows = rows.filter(r => String(r[cfg.filter]) === st.filter);
  // sort
  rows.sort((a, b) => {
    const x = a[st.sort], y = b[st.sort];
    return (x === y ? 0 : (x > y ? 1 : -1)) * st.dir;
  });
  // pagination
  const pages = Math.max(1, Math.ceil(rows.length / st.per));
  if (st.page > pages) st.page = pages;
  const pageRows = rows.slice((st.page - 1) * st.per, st.page * st.per);

  // filter options
  let filterHtml = '';
  if (cfg.filter) {
    const opts = [...new Set(list(key).map(r => String(r[cfg.filter])))].sort();
    filterHtml = '<select id="crudFilter" aria-label="Filter">' +
      '<option value="all">All</option>' +
      opts.map(o => '<option ' + (st.filter === o ? 'selected' : '') + '>' + esc(o) + '</option>').join('') +
      '</select>';
  }

  const canCreate = !cfg.readOnly;
  const html =
    '<div class="toolbar">' +
      '<input type="search" id="crudSearch" placeholder="Search ' + esc(cfg.title) + '…" value="' + esc(st.q) + '" aria-label="Search">' +
      filterHtml +
      (canCreate ? '<button class="btn btn-primary" id="crudNew">+ New</button>' : '') +
      '<button class="btn btn-ghost" onclick="window.print()">Print report</button>' +
    '</div>' +
    '<div class="table-wrap"><table><thead><tr>' +
      cfg.columns.map(c => '<th tabindex="0" data-sort="' + esc(c) + '" title="Sort">' +
        esc(fieldLabel(cfg, c)) + (st.sort === c ? (st.dir === 1 ? ' ▲' : ' ▼') : '') + '</th>').join('') +
      '<th>Actions</th></tr></thead><tbody>' +
      (pageRows.length === 0
        ? '<tr><td colspan="' + (cfg.columns.length + 1) + '"><div class="empty">No records yet.' +
          (canCreate ? ' Click “+ New” to add the first one.' : '') + '</div></td></tr>'
        : pageRows.map(r => rowHtml(cfg, key, r)).join('')) +
    '</tbody></table></div>' +
    '<div class="pager">' +
      '<button class="btn btn-sm" id="pgPrev" ' + (st.page <= 1 ? 'disabled' : '') + '>‹ Prev</button>' +
      '<span>Page ' + st.page + ' of ' + pages + ' (' + rows.length + ' records)</span>' +
      '<button class="btn btn-sm" id="pgNext" ' + (st.page >= pages ? 'disabled' : '') + '>Next ›</button>' +
    '</div>';

  const el = document.getElementById('appView');
  el.innerHTML = html;

  // wire events
  const searchEl = document.getElementById('crudSearch');
  searchEl.addEventListener('input', () => { st.q = searchEl.value; st.page = 1; renderModule(key); });
  const filterEl = document.getElementById('crudFilter');
  if (filterEl) filterEl.addEventListener('change', () => { st.filter = filterEl.value; st.page = 1; renderModule(key); });
  el.querySelectorAll('th[data-sort]').forEach(th => {
    const act = () => {
      if (st.sort === th.dataset.sort) st.dir *= -1; else { st.sort = th.dataset.sort; st.dir = 1; }
      renderModule(key);
    };
    th.addEventListener('click', act);
    th.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });
  const prev = document.getElementById('pgPrev'), next = document.getElementById('pgNext');
  if (prev) prev.addEventListener('click', () => { st.page--; renderModule(key); });
  if (next) next.addEventListener('click', () => { st.page++; renderModule(key); });
  const newBtn = document.getElementById('crudNew');
  if (newBtn) newBtn.addEventListener('click', () => openForm(key, null));
}

function rowHtml(cfg, key, r) {
  const cells = cfg.columns.map(c => {
    let v = r[c.name] !== undefined ? r[c.name] : '';
    if (c.name === cfg.filter || c.name === 'status') v = '<span class="status-' + esc(v) + '">' + esc(v) + '</span>';
    return '<td>' + esc(v) + '</td>';
  }).join('');
  let actions = '<button class="btn btn-sm btn-ghost" data-act="view" data-id="' + esc(r.id) + '">View</button>';
  if (!cfg.readOnly) {
    if (!cfg.immutable)
      actions += '<button class="btn btn-sm btn-ghost" data-act="edit" data-id="' + esc(r.id) + '">Edit</button>';
    if (cfg.immutable) {
      if (r.status !== 'Cancelled' && r.status !== 'Reversed')
        actions += '<button class="btn btn-sm btn-danger" data-act="cancel" data-id="' + esc(r.id) + '">Cancel</button>';
      if (r.status === 'Cancelled')
        actions += '<button class="btn btn-sm btn-primary" data-act="reverse" data-id="' + esc(r.id) + '">Reverse</button>';
    } else {
      actions += '<button class="btn btn-sm btn-danger" data-act="delete" data-id="' + esc(r.id) + '">Delete</button>';
    }
  }
  return '<tr>' + cells + '<td><div class="actions-cell">' + actions + '</div></td></tr>';
}

/* Row action dispatch is attached once in app.js via delegation. */
function handleRowAction(key, act, id) {
  try {
    if (act === 'view') openDetail(key, id);
    else if (act === 'edit') openForm(key, id);
    else if (act === 'delete') confirmDelete(key, id);
    else if (act === 'cancel') openCancelReverse(key, id, 'cancel');
    else if (act === 'reverse') openCancelReverse(key, id, 'reverse');
  } catch (e) { toast(e.message, 'error'); }
}

function openDetail(key, id) {
  const cfg = MODULES[key], r = get(key, id);
  openModal('<h2>' + esc(cfg.title) + ' – details</h2>' +
    '<dl class="detail-grid">' + cfg.fields.map(f =>
      '<div><dt>' + esc(f.label) + '</dt><dd>' + esc(r[f.name]) + '</dd></div>').join('') + '</dl>' +
    '<div class="modal-actions"><button class="btn" data-close>Close</button></div>');
}

function confirmDelete(key, id) {
  const r = get(key, id);
  openModal('<h2>Delete record?</h2>' +
    '<p>This will permanently delete “' + esc(r.name || r.title || r.student || id) + '” from ' +
    esc(MODULES[key].title) + '. This cannot be undone.</p>' +
    '<div class="modal-actions">' +
      '<button class="btn" data-close>Keep it</button>' +
      '<button class="btn btn-danger" id="doDelete">Yes, delete</button></div>');
  document.getElementById('doDelete').addEventListener('click', () => {
    try { remove(key, id); closeModal(); toast('Record deleted.', 'success'); renderModule(key); }
    catch (e) { toast(e.message, 'error'); }
  });
}

function openCancelReverse(key, id, mode) {
  const cfg = MODULES[key], r = get(key, id);
  const isCancel = mode === 'cancel';
  openModal('<h2>' + (isCancel ? 'Cancel' : 'Reverse') + ' record?</h2>' +
    '<p class="muted">Immutable records are never erased. ' +
    (isCancel ? 'Cancelling' : 'Reversing') + ' keeps the history in ' + esc(cfg.title) + '.</p>' +
    '<div class="field"><label for="rrReason">Reason (required)</label>' +
    '<textarea id="rrReason" required></textarea><div class="field-error" id="rrReasonErr"></div></div>' +
    '<div class="modal-actions">' +
      '<button class="btn" data-close>Back</button>' +
      '<button class="btn ' + (isCancel ? 'btn-danger' : 'btn-primary') + '" id="doRR">' +
      (isCancel ? 'Cancel record' : 'Reverse record') + '</button></div>');
  document.getElementById('doRR').addEventListener('click', () => {
    const reason = document.getElementById('rrReason').value.trim();
    if (!reason) { document.getElementById('rrReasonErr').textContent = 'Please give a reason.'; return; }
    try {
      if (isCancel) cancel(key, id, reason); else reverse(key, id, reason);
      closeModal(); toast(isCancel ? 'Record cancelled.' : 'Record reversed.', 'success');
      renderModule(key);
    } catch (e) { toast(e.message, 'error'); }
  });
}

function openForm(key, id) {
  const cfg = MODULES[key];
  const r = id ? get(key, id) : null;
  const body = cfg.fields.map(f => {
    if (f.type === 'textarea')
      return '<div class="field"><label for="f_' + f.name + '">' + esc(f.label) + '</label>' +
        '<textarea id="f_' + f.name + '">' + esc(r ? r[f.name] : '') + '</textarea>' +
        '<div class="field-error" id="e_' + f.name + '"></div></div>';
    let input;
    if (f.type === 'select')
      input = '<select id="f_' + f.name + '">' + f.options.map(o =>
        '<option ' + (r && r[f.name] === o ? 'selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
    else
      input = '<input id="f_' + f.name + '" type="' + f.type + '" value="' + esc(r ? r[f.name] : '') + '">';
    return '<div class="field"><label for="f_' + f.name + '">' + esc(f.label) +
      (f.required ? ' *' : '') + '</label>' + input +
      '<div class="field-error" id="e_' + f.name + '"></div></div>';
  }).join('');

  openModal('<h2>' + (r ? 'Edit' : 'New') + ' – ' + esc(cfg.title) + '</h2>' +
    '<form id="crudForm" novalidate>' + body + '</form>' +
    '<div class="modal-actions"><button class="btn" data-close>Cancel</button>' +
    '<button class="btn btn-primary" id="doSave">Save</button></div>');

  document.getElementById('doSave').addEventListener('click', () => {
    const rec = {}; let ok = true;
    cfg.fields.forEach(f => {
      const el = document.getElementById('f_' + f.name);
      const err = document.getElementById('e_' + f.name);
      const v = el.value.trim();
      err.textContent = '';
      if (f.required && !v) { err.textContent = 'This field is required.'; ok = false; }
      if (v && f.type === 'number' && isNaN(Number(v))) { err.textContent = 'Enter a valid number.'; ok = false; }
      rec[f.name] = f.type === 'number' ? (v === '' ? null : Number(v)) : v;
    });
    if (!ok) return;
    // immutable records: on create apply the default status; on edit block (only via cancel/reverse)
    try {
      if (cfg.immutable) {
        if (r) throw new Error('Immutable records cannot be edited; use Cancel or Reverse.');
        rec.status = cfg.defaultStatus || 'Paid';
        create(key, rec);
      } else if (r) {
        update(key, id, rec);
      } else {
        create(key, rec);
      }
      closeModal(); toast('Saved successfully.', 'success'); renderModule(key);
    } catch (e) { toast(e.message, 'error'); }
  });
}

/* ---------- Modal + toast helpers (shared by all screens) ---------- */

function openModal(html) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
  root.querySelector('.modal-backdrop').addEventListener('click', e => {
    if (e.target === e.currentTarget || e.target.hasAttribute('data-close')) closeModal();
  });
  const first = root.querySelector('input,textarea,select,button');
  if (first) first.focus();
  document.addEventListener('keydown', escClose);
}

function escClose(e) { if (e.key === 'Escape') closeModal(); }

function closeModal() {
  document.getElementById('modalRoot').innerHTML = '';
  document.removeEventListener('keydown', escClose);
}

function toast(msg, type) {
  const box = document.getElementById('toasts');
  const t = document.createElement('div');
  t.className = 'toast toast-' + (type || 'success');
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}