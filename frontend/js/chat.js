/* =============================================
   chat.js – WebSocket Client & Chat Logic
   ============================================= */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  let stompClient = null;
  let currentUser = null;   // { email, role }
  let reconnectTimer = null;

  // ── Toast ──
  function toast(msg, type) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'toast ' + (type || 'info') + ' show';
    clearTimeout(t._tid);
    t._tid = setTimeout(() => t.classList.remove('show'), 3500);
  }

  // ── Auth guard ──
  async function checkAuth() {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (!res.ok) { window.location.href = '/index.html'; return null; }
      return await res.json();
    } catch { window.location.href = '/index.html'; return null; }
  }

  // ── Format timestamp ──
  function fmtTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    if (isNaN(d)) {
      // Try parsing LocalDateTime format: 2026-04-27T15:30:00
      const parts = ts.split('T');
      if (parts.length === 2) {
        const timeParts = parts[1].split(':');
        return timeParts[0] + ':' + timeParts[1];
      }
      return '';
    }
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // ── Render a single message ──
  function renderMessage(msg) {
    const container = $('#messageContainer');
    const type = msg.messageType;

    if (type === 'JOIN' || type === 'LEAVE') {
      const el = document.createElement('div');
      el.className = 'msg-system';
      el.textContent = msg.content;
      container.appendChild(el);
    } else {
      const isMine = msg.senderEmail === currentUser.email;
      const wrapper = document.createElement('div');
      wrapper.className = 'msg ' + (isMine ? 'msg-mine' : 'msg-other');

      const sender = document.createElement('div');
      sender.className = 'msg-sender';
      sender.textContent = isMine ? 'You' : msg.senderEmail;

      const bubble = document.createElement('div');
      bubble.className = 'msg-bubble';
      bubble.textContent = msg.content;

      const time = document.createElement('div');
      time.className = 'msg-time';
      time.textContent = fmtTime(msg.timestamp);

      wrapper.appendChild(sender);
      wrapper.appendChild(bubble);
      wrapper.appendChild(time);
      container.appendChild(wrapper);
    }

    // Auto-scroll
    container.scrollTop = container.scrollHeight;
  }

  // ── Fetch & render chat history ──
  async function loadHistory() {
    try {
      const res = await fetch('/api/chat/history', { credentials: 'include' });
      if (res.ok) {
        const messages = await res.json();
        messages.forEach(renderMessage);
      }
    } catch (e) {
      console.error('Failed to load history', e);
    }
  }

  // ── Load participants ──
  async function loadParticipants() {
    try {
      const res = await fetch('/api/auth/users', { credentials: 'include' });
      if (!res.ok) return;
      const users = await res.json();

      // Sidebar participant list
      const list = $('#participantList');
      list.innerHTML = '';
      users.forEach(u => {
        const div = document.createElement('div');
        div.className = 'participant';
        const isHost = u.role === 'HOST';
        div.innerHTML =
          '<div class="avatar ' + (isHost ? 'host' : 'guest') + '">' +
            u.email.charAt(0).toUpperCase() +
          '</div>' +
          '<div class="participant-info">' +
            '<div class="participant-name">' + u.email + '</div>' +
            '<div class="participant-role">' + u.role + '</div>' +
          '</div>';
        list.appendChild(div);
      });

      // Admin panel (host only)
      if (currentUser.role === 'HOST') {
        const admin = $('#adminSection');
        admin.style.display = '';
        const mgmt = $('#userManagement');
        mgmt.innerHTML = '';
        const guests = users.filter(u => u.role === 'GUEST');
        if (guests.length === 0) {
          mgmt.innerHTML = '<p style="font-size:12px;color:var(--text-3)">No guests registered</p>';
        }
        guests.forEach(u => {
          const row = document.createElement('div');
          row.className = 'user-row';
          row.innerHTML =
            '<span class="user-row-info">' + u.email + '</span>' +
            '<button class="btn-delete" data-id="' + u.id + '">Remove</button>';
          row.querySelector('.btn-delete').addEventListener('click', () => deleteUser(u.id, u.email));
          mgmt.appendChild(row);
        });
      }
    } catch (e) {
      console.error('Failed to load participants', e);
    }
  }

  // ── Delete user (host only) ──
  async function deleteUser(id, email) {
    if (!confirm('Remove ' + email + ' from the seminar?')) return;
    try {
      const res = await fetch('/api/auth/users/' + id, {
        method: 'DELETE',
        credentials: 'include'
      });
      const data = await res.json();
      if (res.ok) {
        toast(email + ' removed', 'success');
        loadParticipants();
      } else {
        toast(data.error || 'Failed to remove user', 'error');
      }
    } catch {
      toast('Network error', 'error');
    }
  }

  // ── WebSocket connection ──
  function connectWebSocket() {
    const socket = new SockJS('/ws-seminar');
    stompClient = Stomp.over(socket);
    stompClient.debug = null; // disable noisy logs

    stompClient.connect({}, function () {
      // Connected
      $('#statusDot').classList.remove('offline');
      $('#statusText').textContent = 'Live Connection: Active';
      $('#reconnectOverlay').classList.add('hidden');

      // Subscribe to public topic
      stompClient.subscribe('/topic/public', function (payload) {
        const msg = JSON.parse(payload.body);
        renderMessage(msg);
        // Refresh participants on JOIN/LEAVE
        if (msg.messageType === 'JOIN' || msg.messageType === 'LEAVE') {
          loadParticipants();
        }
      });

      // Send JOIN message
      stompClient.send('/app/chat.addUser', {},
        JSON.stringify({ senderEmail: currentUser.email })
      );

    }, function () {
      // Disconnected – show overlay & retry
      $('#statusDot').classList.add('offline');
      $('#statusText').textContent = 'Disconnected';
      $('#reconnectOverlay').classList.remove('hidden');
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connectWebSocket, 4000);
    });
  }

  // ── Send message ──
  function sendMessage() {
    const input = $('#messageInput');
    const text = input.value.trim();
    if (!text || !stompClient || !stompClient.connected) return;

    stompClient.send('/app/chat.sendMessage', {},
      JSON.stringify({ senderEmail: currentUser.email, content: text })
    );
    input.value = '';
    input.focus();
  }

  // ── Logout ──
  async function logout() {
    try {
      if (stompClient && stompClient.connected) stompClient.disconnect();
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch { /* ignore */ }
    window.location.href = '/index.html';
  }

  // ── Init ──
  async function init() {
    currentUser = await checkAuth();
    if (!currentUser) return;

    // UI bindings
    $('#userTag').textContent = currentUser.email + ' (' + currentUser.role + ')';
    $('#loggedInAs').textContent = 'Signed in as ' + currentUser.email;
    $('#sendBtn').addEventListener('click', sendMessage);
    $('#messageInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendMessage();
    });
    $('#logoutBtn').addEventListener('click', logout);

    // Load data
    await loadHistory();
    loadParticipants();

    // Connect WebSocket
    connectWebSocket();
  }

  init();
})();
