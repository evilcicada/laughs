const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const state = { token: null, user: null, room: 'general', socket: null };

$('#year').textContent = new Date().getFullYear();

$('#btn-scroll').addEventListener('click', () => {
  document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
});

$('#btn-open-auth').addEventListener('click', () => {
  document.getElementById('auth-card').scrollIntoView({ behavior: 'smooth' });
});

// Tabs
$$('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    $$('.tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    document.getElementById('tab-signup').classList.toggle('hidden', tab !== 'signup');
    document.getElementById('tab-login').classList.toggle('hidden', tab !== 'login');
  });
});

// Auth helpers
async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}) },
    credentials: 'include',
    ...options,
  });
  return res.json();
}

function renderUser() {
  const el = $('#user-card');
  if (!state.user) { el.textContent = ''; return; }
  el.innerHTML = `<div><strong>${state.user.username}</strong> · ${state.user.role}</div>
  <div>${state.user.biodata?.fullName || ''}</div>`;
}

function showApp() {
  $('#auth-card').classList.add('hidden');
  $('.app-shell').classList.remove('hidden');
  renderUser();
  attachSocket();
  joinRoom(state.room);
  loadHistory();
}

// Signup
$('#form-signup').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const payload = {
    username: fd.get('username'),
    email: fd.get('email'),
    password: fd.get('password'),
    biodata: {
      fullName: fd.get('fullName'),
      dateOfBirth: fd.get('dateOfBirth'),
      gender: fd.get('gender'),
      phone: fd.get('phone'),
      address: fd.get('address'),
      emergencyContact: fd.get('emergencyContact'),
    },
  };
  const res = await request('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) });
  if (res?.token) {
    state.token = res.token; state.user = res.user; showApp();
  } else alert(res?.error || 'Signup failed');
});

// Login
$('#form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const payload = { email: fd.get('email'), password: fd.get('password') };
  const res = await request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
  if (res?.token) { state.token = res.token; state.user = res.user; showApp(); }
  else alert(res?.error || 'Login failed');
});

// Logout
$('#btn-logout').addEventListener('click', async () => {
  await request('/api/auth/logout', { method: 'POST' });
  state.token = null; state.user = null; state.socket?.disconnect();
  $('.app-shell').classList.add('hidden');
  $('#auth-card').classList.remove('hidden');
});

// Rooms
$$('.room').forEach((btn) => btn.addEventListener('click', () => {
  state.room = btn.dataset.room;
  joinRoom(state.room);
  loadHistory();
}));

function attachSocket() {
  if (state.socket) return;
  state.socket = io({ auth: state.token ? { token: state.token } : undefined });
  state.socket.on('connect', () => { joinRoom(state.room); });
  state.socket.on('message', (msg) => renderMessage(msg));
}

function joinRoom(room) {
  state.socket?.emit('join_room', room);
  $('#messages').innerHTML = '';
}

async function loadHistory() {
  const qs = new URLSearchParams({ room: state.room });
  const history = await request(`/api/chat/history?${qs}`);
  $('#messages').innerHTML = '';
  history.forEach(renderMessage);
}

function renderMessage(msg) {
  const el = document.createElement('div');
  el.className = 'message';
  el.innerHTML = `<div class="meta">${msg.senderName || 'Anon'} · ${msg.senderRole || ''} · ${new Date(msg.createdAt).toLocaleTimeString()}</div>
  <div class="text">${escapeHtml(msg.text)}</div>`;
  $('#messages').appendChild(el);
  $('#messages').scrollTop = $('#messages').scrollHeight;
}

$('#send').addEventListener('click', sendMessage);
$('#input').addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

async function sendMessage() {
  const input = $('#input');
  const text = input.value.trim();
  if (!text) return;
  if (state.room === 'ai') {
    const res = await request('/api/ai/chat', { method: 'POST', body: JSON.stringify({ prompt: text }) });
    renderMessage({ text, senderName: state.user?.username || 'You', senderRole: state.user?.role || 'patient', createdAt: new Date().toISOString() });
    renderMessage({ text: res.reply, senderName: 'Laushs AI', senderRole: 'ai', createdAt: new Date().toISOString() });
  } else {
    state.socket?.emit('message', { text, room: state.room });
  }
  input.value = '';
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}


