# 🎨 ChatRoomEventHub – Frontend README

## Overview

A premium, dark-themed **Seminar Chat UI** built with pure HTML, CSS, and JavaScript.  
Connects to the Spring Boot backend via REST APIs and WebSocket (STOMP + SockJS).  
**No npm/node required** – all libraries loaded via CDN.

---

## File Structure

```
frontend/
├── index.html          ← Login & Registration page (served at /)
├── chat.html           ← Chat room (served at /chat.html)
├── css/
│   └── style.css       ← Complete design system (dark theme, glassmorphism)
└── js/
    ├── auth.js          ← Login, registration, tab switching
    └── chat.js          ← WebSocket client, messages, admin controls
```

Spring Boot serves these files from the `frontend/` directory (configured in `application.yml`).

---

## Pages & Features

### 1. Login & Registration (`index.html` → `http://localhost:8080`)

| Feature | Details |
|---------|---------|
| **Dark Theme** | Animated gradient background with glassmorphism card |
| **Tab Switcher** | Toggle between "Sign In" and "Create Account" |
| **Login** | Email + Password → `POST /api/auth/login` |
| **Register** | Email + Password + Role (Guest/Host) → `POST /api/auth/register` |
| **Auto-redirect** | If already logged in, auto-redirects to `/chat.html` |
| **Toast Notifications** | Success/error messages with smooth animations |
| **Validation** | Only one HOST allowed; duplicate emails rejected |

### 2. Chat Room (`chat.html` → `http://localhost:8080/chat.html`)

| Feature | Details |
|---------|---------|
| **Auth Guard** | On page load, calls `GET /api/auth/me`. Redirects to login if not authenticated. |
| **Sidebar** | Seminar title, live connection status (green dot), participant list |
| **Chat Bubbles** | "Me" → right-aligned indigo gradient. "Others" → left-aligned slate. |
| **System Messages** | JOIN/LEAVE events shown as centered, muted text |
| **Timestamps** | Shown on each message |
| **Auto-Scroll** | Scrolls to newest message automatically |
| **Reconnection** | If WebSocket drops, a fullscreen overlay with spinner appears. Auto-retries every 4s. |
| **Chat History** | On connect, fetches last 50 messages via `GET /api/chat/history` |
| **Host Admin Panel** | If logged in as HOST, sidebar shows "Admin – Manage Users" with delete buttons |
| **Logout** | Button in sidebar footer. Disconnects WebSocket and invalidates session. |

---

## How It Connects to the Backend

### REST API Calls (from JavaScript)

| Action | Method | URL | Used In |
|--------|--------|-----|---------|
| Register | `POST` | `/api/auth/register` | `auth.js` |
| Login | `POST` | `/api/auth/login` | `auth.js` |
| Check Session | `GET` | `/api/auth/me` | `auth.js`, `chat.js` |
| Logout | `POST` | `/api/auth/logout` | `chat.js` |
| Chat History | `GET` | `/api/chat/history` | `chat.js` |
| List Users | `GET` | `/api/auth/users` | `chat.js` (sidebar) |
| Delete User | `DELETE` | `/api/auth/users/{id}` | `chat.js` (host only) |

All requests use `credentials: 'include'` to send/receive the session cookie.

### WebSocket (STOMP over SockJS)

| Action | Destination | Description |
|--------|-------------|-------------|
| Connect | `/ws-seminar` | SockJS endpoint |
| Subscribe | `/topic/public` | Receive all broadcasted messages |
| Send Message | `/app/chat.sendMessage` | Send a chat message |
| Join Chat | `/app/chat.addUser` | Announce user joined |

Libraries loaded via CDN:
- **SockJS**: `cdn.jsdelivr.net/npm/sockjs-client@1/dist/sockjs.min.js`
- **STOMP.js**: `cdnjs.cloudflare.com/ajax/libs/stomp.js/2.3.3/stomp.min.js`

---

## How the Code Works

### `auth.js` Flow
1. On page load → check if already logged in (`GET /api/auth/me`). If yes, redirect to chat.
2. Tab buttons toggle between login and register forms (CSS class `.active`).
3. Login form submits → `POST /api/auth/login` with email & password.
4. Register form submits → `POST /api/auth/register` with email, password & role.
5. On success → toast notification, redirect or tab switch.

### `chat.js` Flow
1. `init()` → calls `checkAuth()` to verify session. Redirects to login if 401.
2. Loads chat history from `GET /api/chat/history` and renders each message.
3. Loads participant list from `GET /api/auth/users` for the sidebar.
4. Connects WebSocket via `SockJS` → `Stomp.over(socket)`.
5. On connect: subscribes to `/topic/public`, sends a JOIN message.
6. Incoming messages are rendered as bubbles (mine = indigo, others = slate, system = centered).
7. If HOST: admin section is shown with delete buttons for each guest user.
8. On disconnect: overlay shown, auto-reconnect after 4 seconds.

### `style.css` Design System
- **Colors**: Slate-950 deep background, Indigo-500 accent, gradient bubbles
- **Typography**: Inter font (Google Fonts CDN)
- **Effects**: Glassmorphism card, animated gradient background, glowing send button
- **Layout**: Flexbox sidebar + main chat area, responsive breakpoints at 768px and 600px

---

## Quick Start

1. Make sure the backend is running on port 8080.
2. Open `http://localhost:8080` in your browser.
3. Create an account (first user can be HOST).
4. Sign in and start chatting!

To test with multiple users, open a second browser window (or incognito) and register a GUEST account.

---

## Design Highlights

- 🌑 **Dark glassmorphism** login card with animated gradient background
- 💬 **Indigo gradient** chat bubbles for your messages
- 🟢 **Live connection** indicator with pulsing dot
- ✨ **Glowing send button** with CSS keyframe animation
- 🔄 **Auto-reconnect overlay** with spinner on WebSocket disconnect
- 🛡️ **Host admin panel** to manage guest users directly from the sidebar
