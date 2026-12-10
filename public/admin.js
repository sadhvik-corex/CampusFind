'use strict';

const API = '/api';
const TOKEN_KEY = 'campusfind_token';
let token = localStorage.getItem(TOKEN_KEY) || localStorage.getItem('reunite_token') || '';
if (token) localStorage.setItem(TOKEN_KEY, token);
const app = document.querySelector('#adminApp');
const logoutButton = document.querySelector('#logoutBtn');
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function toast(message) {
  const element = document.querySelector('#toast');
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(toast.timeout);
  toast.timeout = setTimeout(() => element.classList.remove('show'), 3000);
}

async function api(path, options = {}) {
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API}${path}`, { ...options, headers });
  let data = {};
  try { data = await response.json(); } catch { /* non-JSON error response */ }
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

function clearSession() {
  token = '';
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('reunite_token');
  logoutButton.classList.add('hidden');
}

function showLogin(message = '') {
  clearSession();
  app.innerHTML = `<section class="admin-auth"><span class="eyebrow">RESTRICTED AREA</span><h1>Admin sign in</h1><p class="admin-copy">Use an existing CampusFind administrator account to open the console.</p>${message ? `<p class="admin-error">${escapeHtml(message)}</p>` : ''}<form id="adminLogin"><label class="field">Email address<input name="email" type="email" required autocomplete="username"></label><label class="field">Password<input name="password" type="password" required autocomplete="current-password"></label><button class="key" type="submit">Open dashboard →</button></form><a class="admin-back" href="/">Return to CampusFind</a></section>`;
  document.querySelector('#adminLogin').addEventListener('submit', async event => {
    event.preventDefault();
    const submit = event.currentTarget.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget));
      const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(body) });
      token = data.token;
      localStorage.setItem(TOKEN_KEY, token);
      await startDashboard();
    } catch (error) {
      submit.disabled = false;
      showLogin(error.message);
    }
  });
}

function showDenied() {
  app.innerHTML = '<section class="admin-auth"><span class="eyebrow">ACCESS DENIED</span><h1>Administrator access required</h1><p class="admin-copy">This account is a student account and cannot open the admin console.</p><div class="admin-auth-actions"><a class="key" href="/">Back to CampusFind</a><button class="outline" id="switchAccount" type="button">Use another account</button></div></section>';
  document.querySelector('#switchAccount').addEventListener('click', showLogin);
}

function statCard(label, value, accent = '') {
  return `<article class="admin-stat ${accent}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`;
}

function itemRows(items) {
  if (!items.length) return '<tr><td colspan="6" class="table-empty">No listings found.</td></tr>';
  return items.map(item => `<tr><td><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.type)} · ${escapeHtml(item.category)}</small></td><td>${escapeHtml(item.owner?.name || 'Unknown')}<small>${escapeHtml(item.owner?.email || '')}</small></td><td>${escapeHtml(item.location)}<small>${formatDate(item.date)}</small></td><td><span class="status ${escapeHtml(item.status)}">${escapeHtml(item.status)}</span></td><td><select class="status-select" data-item-status="${escapeHtml(item._id)}" aria-label="Status for ${escapeHtml(item.title)}"><option value="open" ${item.status === 'open' ? 'selected' : ''}>Open</option><option value="claimed" ${item.status === 'claimed' ? 'selected' : ''}>Claimed</option><option value="returned" ${item.status === 'returned' ? 'selected' : ''}>Returned</option><option value="closed" ${item.status === 'closed' ? 'selected' : ''}>Closed</option></select></td><td><button class="table-action danger" type="button" data-delete-item="${escapeHtml(item._id)}">Delete</button></td></tr>`).join('');
}

function claimRows(claims) {
  if (!claims.length) return '<tr><td colspan="6" class="table-empty">No claims found.</td></tr>';
  return claims.map(claim => `<tr><td><strong>${escapeHtml(claim.item?.title || 'Listing removed')}</strong><small>Owner: ${escapeHtml(claim.item?.owner?.name || 'Unknown')}</small></td><td>${escapeHtml(claim.claimant?.name || 'Unknown')}<small>${escapeHtml(claim.claimant?.email || '')}</small></td><td class="claim-message">${escapeHtml(claim.message)}</td><td><span class="status ${escapeHtml(claim.status)}">${escapeHtml(claim.status)}</span></td><td>${formatDate(claim.createdAt)}</td><td>${claim.status === 'pending' ? `<div class="table-actions"><button class="table-action" type="button" data-review="${escapeHtml(claim._id)}" data-status="approved">Approve</button><button class="table-action danger" type="button" data-review="${escapeHtml(claim._id)}" data-status="rejected">Reject</button></div>` : '—'}</td></tr>`).join('');
}

function userRows(users) {
  if (!users.length) return '<tr><td colspan="4" class="table-empty">No users found.</td></tr>';
  return users.map(user => `<tr><td><strong>${escapeHtml(user.name)}</strong></td><td>${escapeHtml(user.email)}</td><td><span class="status ${user.role === 'admin' ? 'admin' : 'student'}">${escapeHtml(user.role)}</span></td><td>${formatDate(user.createdAt)}</td></tr>`).join('');
}

function renderDashboard(data) {
  const { dashboard, items, claims, users } = data;
  const stats = dashboard.stats;
  app.innerHTML = `<section class="admin-heading"><div><span class="eyebrow">CAMPUSFIND · CONTROL CENTER</span><h1>Admin dashboard</h1><p class="admin-copy">Monitor reports, review claims, and keep the campus board accurate.</p></div><button class="outline" id="refreshAdmin" type="button">Refresh data</button></section><section class="admin-stats">${statCard('Total users', stats.users)}${statCard('Total listings', stats.items)}${statCard('Open listings', stats.openItems, 'accent')}${statCard('Total claims', stats.claims)}${statCard('Pending claims', stats.pendingClaims, 'warning')}</section><section class="admin-panel"><div class="panel-heading"><div><span class="eyebrow">LISTINGS</span><h2>Manage reports</h2></div><span class="panel-count">${items.items.length} shown</span></div><div class="table-wrap"><table><thead><tr><th>Item</th><th>Reporter</th><th>Location</th><th>Status</th><th>Change status</th><th></th></tr></thead><tbody>${itemRows(items.items)}</tbody></table></div></section><section class="admin-panel"><div class="panel-heading"><div><span class="eyebrow">CLAIMS</span><h2>Review claims</h2></div><span class="panel-count">${claims.claims.length} shown</span></div><div class="table-wrap"><table><thead><tr><th>Listing</th><th>Claimant</th><th>Message</th><th>Status</th><th>Submitted</th><th>Action</th></tr></thead><tbody>${claimRows(claims.claims)}</tbody></table></div></section><section class="admin-panel"><div class="panel-heading"><div><span class="eyebrow">DIRECTORY</span><h2>Users</h2></div><span class="panel-count">${users.users.length} shown</span></div><div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>${userRows(users.users)}</tbody></table></div></section>`;
  document.querySelector('#refreshAdmin').addEventListener('click', loadDashboard);
  document.querySelectorAll('[data-item-status]').forEach(select => select.addEventListener('change', updateItemStatus));
  document.querySelectorAll('[data-delete-item]').forEach(button => button.addEventListener('click', deleteItem));
  document.querySelectorAll('[data-review]').forEach(button => button.addEventListener('click', reviewClaim));
}

async function loadDashboard() {
  app.classList.add('is-loading');
  try {
    const data = await Promise.all([api('/admin/dashboard'), api('/admin/items'), api('/admin/claims'), api('/admin/users')]);
    renderDashboard({ dashboard: data[0], items: data[1], claims: data[2], users: data[3] });
  } catch (error) {
    if (error.message.includes('Administrator')) return showDenied();
    if (error.message.includes('session') || error.message.includes('Invalid or expired')) return showLogin(error.message);
    app.innerHTML = `<section class="admin-auth"><h1>Could not load dashboard</h1><p class="admin-copy">${escapeHtml(error.message)}</p><button class="key" id="retryAdmin" type="button">Try again</button></section>`;
    document.querySelector('#retryAdmin').addEventListener('click', loadDashboard);
  } finally {
    app.classList.remove('is-loading');
  }
}

async function updateItemStatus(event) {
  try {
    await api(`/items/${encodeURIComponent(event.currentTarget.dataset.itemStatus)}`, { method: 'PATCH', body: JSON.stringify({ status: event.currentTarget.value }) });
    toast('Listing status updated.');
  } catch (error) {
    toast(error.message);
    loadDashboard();
  }
}

async function deleteItem(event) {
  if (!window.confirm('Delete this listing and its claim history?')) return;
  try {
    await api(`/items/${encodeURIComponent(event.currentTarget.dataset.deleteItem)}`, { method: 'DELETE' });
    toast('Listing deleted.');
    loadDashboard();
  } catch (error) { toast(error.message); }
}

async function reviewClaim(event) {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await api(`/claims/${encodeURIComponent(button.dataset.review)}/review`, { method: 'PATCH', body: JSON.stringify({ status: button.dataset.status }) });
    toast(`Claim ${button.dataset.status}.`);
    loadDashboard();
  } catch (error) {
    button.disabled = false;
    toast(error.message);
  }
}

async function startDashboard() {
  try {
    const { user } = await api('/auth/me');
    if (user.role !== 'admin') return showDenied();
    logoutButton.classList.remove('hidden');
    logoutButton.onclick = () => { clearSession(); showLogin(); };
    await loadDashboard();
  } catch (error) {
    showLogin(error.message);
  }
}

startDashboard();
