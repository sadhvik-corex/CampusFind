'use strict';

const API = '/api';
let token = localStorage.getItem('reunite_token') || '';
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
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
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

function authForm(mode = 'login') {
  const registering = mode === 'register';
  modal(`<h2>${registering ? 'Join Campus Lost &amp; Found' : 'Welcome back'}</h2><p class="sub">${registering ? 'Create your campus account to post and claim items.' : 'Log in to manage listings and claims.'}</p><form id="authForm">${registering ? '<label class="field">Full name<input name="name" required maxlength="80" autocomplete="name"></label>' : ''}<label class="field">Email address<input name="email" type="email" required maxlength="254" autocomplete="email"></label><label class="field">Password<input name="password" type="password" minlength="8" required autocomplete="${registering ? 'new-password' : 'current-password'}"></label><button class="key" type="submit">${registering ? 'Create account' : 'Login'} →</button></form><div class="switch">${registering ? 'Already have an account?' : 'New to Campus Lost &amp; Found?'} <button id="switchAuth" type="button">${registering ? 'Login' : 'Register'}</button></div>`);
  $('#switchAuth').onclick = () => authForm(registering ? 'login' : 'register');
  $('#authForm').onsubmit = async event => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const data = await api(`/auth/${registering ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(body) });
      token = data.token;
      localStorage.setItem('reunite_token', token);
      updateNav(); closeModal(); toast('You are signed in.'); loadItems();
    } catch (error) { toast(error.message); }
  };
}

function updateNav() {
  const button = $('.text-btn');
  button.textContent = token ? 'Logout' : 'Login';
  button.onclick = () => {
    if (!token) return authForm();
    token = ''; localStorage.removeItem('reunite_token'); updateNav(); toast('You are logged out.');
  };
}

function itemForm(type = 'lost') {
  if (!token) return authForm();
  const today = new Date().toISOString().slice(0, 10);
  const categories = ['Electronics', 'ID Cards', 'Wallets', 'Keys', 'Bags', 'Books', 'Clothing', 'Accessories', 'Other'];
  modal(`<h2>Report an item</h2><p class="sub">Give the community enough detail to help it find its way.</p><form id="itemForm"><label class="field">Listing type<select name="type"><option value="lost" ${type === 'lost' ? 'selected' : ''}>I lost something</option><option value="found" ${type === 'found' ? 'selected' : ''}>I found something</option></select></label><label class="field">Item title<input name="title" required maxlength="100" placeholder="e.g. Black wireless headphones"></label><label class="field">Category<select name="category" required>${categories.map(category => `<option>${category}</option>`).join('')}</select></label><label class="field">Description<textarea name="description" required maxlength="1500" placeholder="Distinctive details, colour, brand…"></textarea></label><label class="field">Campus location<input name="location" required maxlength="120" placeholder="e.g. Library, Block C"></label><label class="field">Date<input name="date" type="date" required max="${today}" value="${today}"></label><label class="field">Image URL (optional)<input name="imageUrl" type="url" maxlength="1000" placeholder="https://…"></label><button class="key" type="submit">Publish listing →</button></form>`);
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

document.querySelectorAll('[data-page="login"]').forEach(button => { button.onclick = () => authForm(); });
document.querySelectorAll('[data-page="create"]').forEach(button => { button.onclick = () => itemForm(button.dataset.type || 'lost'); });
document.querySelectorAll('[data-type-link]').forEach(link => { link.onclick = () => { currentFilter = link.dataset.typeLink; $('#searchType').value = ''; updateFilters(); loadItems(); }; });
function updateFilters() { document.querySelectorAll('.filter').forEach(button => button.classList.toggle('active', button.dataset.filter === currentFilter)); }
$('#searchBtn').onclick = () => { currentFilter = ''; updateFilters(); loadItems(); $('#browse').scrollIntoView({ behavior: 'smooth' }); };
$('#search').addEventListener('keydown', event => { if (event.key === 'Enter') $('#searchBtn').click(); });
document.querySelectorAll('.filter').forEach(button => { button.onclick = () => { currentFilter = button.dataset.filter; $('#searchType').value = ''; updateFilters(); loadItems(); }; });
$('#searchType').onchange = loadItems;
$('#categoryFilter').onchange = loadItems;
$('#refresh').onclick = loadItems;
$('#menu').onclick = () => {
  const nav = $('nav'); const expanded = $('#menu').getAttribute('aria-expanded') === 'true';
  nav.style.display = expanded ? '' : 'flex'; $('#menu').setAttribute('aria-expanded', String(!expanded));
};
updateNav();
loadItems();
