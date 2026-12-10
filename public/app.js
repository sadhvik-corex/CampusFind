'use strict';

const API = '/api';
const TOKEN_KEY = 'campusfind_token';
let token = localStorage.getItem(TOKEN_KEY) || localStorage.getItem('reunite_token') || '';
if (token) localStorage.setItem(TOKEN_KEY, token);
let currentFilter = '';
const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function toast(message) {
  const element = $('#toast');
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
  if (!response.ok) {
    if (response.status === 401 && token && !path.endsWith('/auth/login')) {
      token = ''; localStorage.removeItem(TOKEN_KEY); localStorage.removeItem('reunite_token'); updateNav();
    }
    throw new Error(data.message || 'Something went wrong.');
  }
  return data;
}

function modal(markup) {
  $('#modalContent').innerHTML = markup;
  $('#modal').classList.remove('hidden');
  $('.dialog').scrollTop = 0;
}
function closeModal() { $('#modal').classList.add('hidden'); }
$('#close').addEventListener('click', closeModal);
$('#modal').addEventListener('click', event => { if (event.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeNavMenu(); });

function authForm(mode = 'login') {
  const registering = mode === 'register';
  modal(`<span class="eyebrow">CAMPUSFIND · CAMPUS LOST &amp; FOUND PORTAL</span><h2>${registering ? 'Create your CampusFind account' : 'Welcome back to CampusFind'}</h2><p class="sub">${registering ? 'Join your campus community to post and claim items.' : 'Log in to manage listings and claims.'}</p><form id="authForm">${registering ? '<label class="field">Full name<input name="name" required maxlength="80" autocomplete="name"></label>' : ''}<label class="field">Email address<input name="email" type="email" required maxlength="254" autocomplete="email"></label><label class="field">Password<input name="password" type="password" minlength="8" required autocomplete="${registering ? 'new-password' : 'current-password'}"></label><button class="key" type="submit">${registering ? 'Create account' : 'Login'} →</button></form><div class="switch">${registering ? 'Already have an account?' : 'New to CampusFind?'} <button id="switchAuth" type="button">${registering ? 'Login' : 'Register'}</button></div>`);
  $('#switchAuth').onclick = () => authForm(registering ? 'login' : 'register');
  $('#authForm').onsubmit = async event => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const data = await api(`/auth/${registering ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(body) });
      token = data.token;
      localStorage.setItem(TOKEN_KEY, token);
      updateNav(); closeModal(); toast('You are signed in.'); loadItems();
    } catch (error) { toast(error.message); }
  };
}

function updateNav() {
  const loginButton = $('#loginBtn');
  const accountButton = $('#accountBtn');
  document.body.classList.toggle('authenticated', Boolean(token));
  loginButton.textContent = token ? 'Logout' : 'Login';
  accountButton.classList.toggle('hidden', !token);
  loginButton.onclick = () => {
    if (!token) return authForm();
    signOut();
  };
  accountButton.onclick = showAccount;
}

function signOut() {
  token = ''; localStorage.removeItem(TOKEN_KEY); localStorage.removeItem('reunite_token'); updateNav(); closeModal(); toast('You are logged out.');
}

function shortDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString();
}

async function showAccount() {
  modal('<div class="account-panel"><span class="eyebrow">CAMPUSFIND ACCOUNT</span><h2>My activity</h2><p class="sub">Loading your listings and claims…</p></div>');
  try {
    const { user } = await api('/auth/me');
    const [itemData, claimData, receivedData] = await Promise.all([
      api('/items/mine'), api('/claims/mine'), api('/claims/received'),
    ]);
    let adminMarkup = '';
    if (user.role === 'admin') {
      const [dashboard, users] = await Promise.all([api('/admin/dashboard'), api('/admin/users')]);
      const stats = dashboard.stats;
      adminMarkup = `<section class="account-section"><h3>Admin overview</h3><p class="account-stats">${escapeHtml(stats.users)} users · ${escapeHtml(stats.items)} items · ${escapeHtml(stats.openItems)} open · ${escapeHtml(stats.pendingClaims)} pending claims</p><a class="outline admin-console-link" href="/admin">Open admin dashboard</a><details><summary>Recent users (${users.users.length})</summary><ul>${users.users.map(entry => `<li>${escapeHtml(entry.name)} · ${escapeHtml(entry.email)} · ${escapeHtml(entry.role)}</li>`).join('')}</ul></details></section>`;
    }
    const myItems = itemData.items.length ? itemData.items.map(item => `<article class="account-row"><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.type)} · ${escapeHtml(item.status)} · ${escapeHtml(item.location)}</small></div><div class="row-actions"><button class="outline" type="button" data-edit-item="${escapeHtml(item._id)}">Edit</button><button class="outline danger" type="button" data-delete-item="${escapeHtml(item._id)}">Delete</button></div></article>`).join('') : '<p class="account-empty">You have not posted any items yet.</p>';
    const claims = claimData.claims.length ? claimData.claims.map(claim => `<article class="account-row"><div><strong>${escapeHtml(claim.item?.title || 'Listing no longer available')}</strong><small>Submitted ${shortDate(claim.createdAt)} · ${escapeHtml(claim.status)}</small><p>${escapeHtml(claim.message)}</p></div></article>`).join('') : '<p class="account-empty">You have not submitted any claims yet.</p>';
    const received = receivedData.claims.length ? receivedData.claims.map(claim => `<article class="account-row"><div><strong>${escapeHtml(claim.item?.title || 'Listing')} · ${escapeHtml(claim.claimant?.name || 'Campus member')}</strong><small>${escapeHtml(claim.claimant?.email || '')} · ${escapeHtml(claim.status)} · ${shortDate(claim.createdAt)}</small><p>${escapeHtml(claim.message)}</p></div>${claim.status === 'pending' ? `<div class="row-actions"><button class="outline" type="button" data-review="${escapeHtml(claim._id)}" data-status="approved">Approve</button><button class="outline danger" type="button" data-review="${escapeHtml(claim._id)}" data-status="rejected">Reject</button></div>` : ''}</article>`).join('') : '<p class="account-empty">No claims have been received on your listings.</p>';
    modal(`<div class="account-panel"><div class="account-heading"><div><span class="eyebrow">CAMPUSFIND ACCOUNT</span><h2>My activity</h2></div><button class="outline" id="accountLogout" type="button">Log out</button></div><p class="sub">Signed in as ${escapeHtml(user.name)} · ${escapeHtml(user.role)}</p><section class="account-section"><h3>My items (${itemData.items.length})</h3>${myItems}</section><section class="account-section"><h3>My claims (${claimData.claims.length})</h3>${claims}</section><section class="account-section"><h3>Claims to review (${receivedData.claims.length})</h3>${received}</section>${adminMarkup}</div>`);
    $('#accountLogout').onclick = signOut;
    document.querySelectorAll('[data-edit-item]').forEach(button => button.onclick = () => editItemForm(itemData.items.find(item => item._id === button.dataset.editItem)));
    document.querySelectorAll('[data-delete-item]').forEach(button => button.onclick = async () => {
      if (!confirm('Delete this listing and its claim history?')) return;
      try { await api(`/items/${encodeURIComponent(button.dataset.deleteItem)}`, { method: 'DELETE' }); toast('Listing deleted.'); loadItems(); showAccount(); }
      catch (error) { toast(error.message); }
    });
    document.querySelectorAll('[data-review]').forEach(button => button.onclick = async () => {
      try { await api(`/claims/${encodeURIComponent(button.dataset.review)}/review`, { method: 'PATCH', body: JSON.stringify({ status: button.dataset.status }) }); toast(`Claim ${button.dataset.status}.`); showAccount(); }
      catch (error) { toast(error.message); }
    });
  } catch (error) {
    if (error.message.includes('session') || error.message.includes('Account not found')) {
      token = ''; localStorage.removeItem(TOKEN_KEY); localStorage.removeItem('reunite_token'); updateNav();
    }
    modal(`<div class="account-panel"><h2>Could not load account</h2><p class="sub">${escapeHtml(error.message)}</p><button class="outline" type="button" id="accountLogin">Log in again</button></div>`);
    $('#accountLogin').onclick = () => authForm();
  }
}

function editItemForm(item) {
  if (!item) return toast('Listing not found. Refresh and try again.');
  const categories = ['Electronics', 'ID Cards', 'Wallets', 'Keys', 'Bags', 'Books', 'Clothing', 'Accessories', 'Other'];
  const dateValue = new Date(item.date).toISOString().slice(0, 10);
  modal(`<h2>Edit listing</h2><p class="sub">Update the details for your CampusFind listing.</p><form id="editItemForm"><label class="field">Title<input name="title" required maxlength="100" value="${escapeHtml(item.title)}"></label><label class="field">Category<select name="category">${categories.map(category => `<option ${category === item.category ? 'selected' : ''}>${category}</option>`).join('')}</select></label><label class="field">Description<textarea name="description" required maxlength="1500">${escapeHtml(item.description)}</textarea></label><label class="field">Location<input name="location" required maxlength="120" value="${escapeHtml(item.location)}"></label><label class="field">Date<input name="date" type="date" required max="${new Date().toISOString().slice(0, 10)}" value="${dateValue}"></label><label class="field">Image URL<input name="imageUrl" type="url" maxlength="1000" value="${escapeHtml(item.imageUrl || '')}"></label><button class="key" type="submit">Save changes</button></form>`);
  $('#editItemForm [name="imageUrl"]').pattern = 'https://.*';
  $('#editItemForm [name="imageUrl"]').title = 'Use a secure HTTPS image URL';
  $('#editItemForm').onsubmit = async event => {
    event.preventDefault();
    try { await api(`/items/${encodeURIComponent(item._id)}`, { method: 'PATCH', body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) }); toast('Listing updated.'); loadItems(); showAccount(); }
    catch (error) { toast(error.message); }
  };
}

function itemForm(type = 'lost') {
  if (!token) return authForm();
  const today = new Date().toISOString().slice(0, 10);
  const categories = ['Electronics', 'ID Cards', 'Wallets', 'Keys', 'Bags', 'Books', 'Clothing', 'Accessories', 'Other'];
  modal(`<h2>Report an item</h2><p class="sub">Give the community enough detail to help it find its way.</p><form id="itemForm"><label class="field">Listing type<select name="type"><option value="lost" ${type === 'lost' ? 'selected' : ''}>I lost something</option><option value="found" ${type === 'found' ? 'selected' : ''}>I found something</option></select></label><label class="field">Item title<input name="title" required maxlength="100" placeholder="e.g. Black wireless headphones"></label><label class="field">Category<select name="category" required>${categories.map(category => `<option>${category}</option>`).join('')}</select></label><label class="field">Description<textarea name="description" required maxlength="1500" placeholder="Distinctive details, colour, brand…"></textarea></label><label class="field">Campus location<input name="location" required maxlength="120" placeholder="e.g. Library, Block C"></label><label class="field">Date<input name="date" type="date" required max="${today}" value="${today}"></label><label class="field">Image URL (optional)<input name="imageUrl" type="url" maxlength="1000" placeholder="https://…"></label><button class="key" type="submit">Publish listing →</button></form>`);
  $('#itemForm [name="imageUrl"]').pattern = 'https://.*';
  $('#itemForm [name="imageUrl"]').title = 'Use a secure HTTPS image URL';
  $('#itemForm').onsubmit = async event => {
    event.preventDefault();
    try {
      await api('/items', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) });
      closeModal(); toast('Your listing is live.'); loadItems();
    } catch (error) { toast(error.message); }
  };
}

function listingCard(item) {
  const date = new Date(item.date);
  return `<article class="card"><div class="card-image" aria-hidden="true">${({ Electronics: '⌁', 'ID Cards': '▤', Wallets: '▣', Keys: '⚿', Bags: '▱', Books: '▤', Clothing: '◇', Accessories: '✧', Other: '◈' })[item.category] || '◈'}</div><div class="card-body"><span class="tag">${escapeHtml(item.type)} · ${escapeHtml(item.category)}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description.slice(0, 100))}${item.description.length > 100 ? '…' : ''}</p><div class="meta">⌖ ${escapeHtml(item.location)} &nbsp;·&nbsp; ${Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString()}</div><button type="button" data-item="${escapeHtml(item._id)}">View details →</button></div></article>`;
}

async function loadItems() {
  const params = new URLSearchParams();
  const selectedType = $('#searchType').value || currentFilter;
  if (selectedType) params.set('type', selectedType);
  if ($('#categoryFilter').value) params.set('category', $('#categoryFilter').value);
  if ($('#search').value.trim()) params.set('q', $('#search').value.trim());
  if ($('#locationFilter').value.trim()) params.set('location', $('#locationFilter').value.trim());
  $('#items').innerHTML = '<div class="empty">Loading listings…</div>';
  try {
    const data = await api(`/items?${params}`);
    $('#items').innerHTML = data.items.length ? data.items.map(listingCard).join('') : '<div class="empty">No matching listings yet. Try another search or be the first to post.</div>';
    document.querySelectorAll('[data-item]').forEach(button => { button.onclick = () => showItem(button.dataset.item); });
  } catch (error) {
    $('#items').innerHTML = `<div class="empty">${escapeHtml(error.message)} Check that the server and database are running.</div>`;
  }
}

async function showItem(id) {
  try {
    const { item } = await api(`/items/${encodeURIComponent(id)}`);
    const date = new Date(item.date);
    const image = item.imageUrl ? `<img src="${escapeHtml(item.imageUrl)}" alt="Photo of ${escapeHtml(item.title)}" referrerpolicy="no-referrer" style="width:100%;border-radius:8px;object-fit:cover;max-height:300px">` : '';
    modal(`<span class="tag">${escapeHtml(item.type)} · ${escapeHtml(item.category)}</span><h2 style="margin-top:12px">${escapeHtml(item.title)}</h2><p class="sub">${escapeHtml(item.description)}</p><p class="meta">⌖ ${escapeHtml(item.location)} · ${Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString()}<br>Posted by ${escapeHtml(item.owner?.name || 'Campus member')} · Status: ${escapeHtml(item.status)}</p>${image}<button class="key" id="claimBtn" type="button" ${item.status !== 'open' ? 'disabled' : ''}>Submit a claim →</button>`);
    $('#claimBtn').onclick = async () => {
      if (!token) { closeModal(); return authForm(); }
      const message = prompt('Share details that help verify this item is yours (at least 10 characters):');
      if (!message) return;
      try { await api(`/claims/${encodeURIComponent(id)}`, { method: 'POST', body: JSON.stringify({ message }) }); toast('Claim submitted for review.'); closeModal(); }
      catch (error) { toast(error.message); }
    };
  } catch (error) { toast(error.message); }
}

document.querySelectorAll('[data-page="create"]').forEach(button => { button.onclick = () => itemForm(button.dataset.type || 'lost'); });
document.querySelectorAll('[data-type-link]').forEach(link => { link.onclick = () => { currentFilter = link.dataset.typeLink; $('#searchType').value = ''; updateFilters(); loadItems(); closeNavMenu(); }; });
document.querySelectorAll('#mainNav a:not([data-type-link])').forEach(link => link.addEventListener('click', closeNavMenu));
function updateFilters() { document.querySelectorAll('.filter').forEach(button => button.classList.toggle('active', button.dataset.filter === currentFilter)); }
$('#searchBtn').onclick = () => { currentFilter = ''; updateFilters(); loadItems(); $('#browse').scrollIntoView({ behavior: 'smooth' }); };
$('#search').addEventListener('keydown', event => { if (event.key === 'Enter') $('#searchBtn').click(); });
document.querySelectorAll('.filter').forEach(button => { button.onclick = () => { currentFilter = button.dataset.filter; $('#searchType').value = ''; updateFilters(); loadItems(); }; });
$('#searchType').onchange = loadItems;
$('#categoryFilter').onchange = loadItems;
$('#locationFilter').addEventListener('change', loadItems);
$('#locationFilter').addEventListener('keydown', event => { if (event.key === 'Enter') loadItems(); });
$('#refresh').onclick = loadItems;
function closeNavMenu() {
  $('.nav').classList.remove('menu-open');
  $('#menu').setAttribute('aria-expanded', 'false');
  $('#menu').setAttribute('aria-label', 'Open navigation menu');
}
$('#menu').onclick = () => {
  const opened = $('.nav').classList.toggle('menu-open');
  $('#menu').setAttribute('aria-expanded', String(opened));
  $('#menu').setAttribute('aria-label', opened ? 'Close navigation menu' : 'Open navigation menu');
};
window.addEventListener('resize', () => { if (window.innerWidth > 860) closeNavMenu(); });
updateNav();
loadItems();
