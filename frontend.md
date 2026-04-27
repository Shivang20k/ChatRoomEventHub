# Phase 2: Premium Seminar UI & WebSocket Client

## Context
The backend is ready. Now build a high-end "Vibe" UI. Use ONLY CDNs for libraries. Do not suggest `npm install`.

## UI/UX Requirements (The Design)

### 1. Login Page (`login.html`)
- Dark minimalist theme (`bg-slate-950`).
- Simple input for Email. 
- Validation: Only the 3 hardcoded emails from the backend blueprint should pass.

### 2. Chatroom Layout (`index.html`)
- **Theme:** Deep Slate & Indigo accent.
- **Sidebar (Left):** - Seminar Title: "Advanced Vibe Coding"
    - Status: "Live Connection: Active" (Green Dot)
    - List of authorized participants.
- **Main Chat Window (Center):** - Messages from "Me" (Right-aligned, Indigo bubble).
    - Messages from "Others" (Left-aligned, Slate-800 bubble).
    - Timestamps on each message.
- **Input Bar (Bottom):** Fixed bar with a glowing blue "Send" button.

### 3. JavaScript Logic (STOMP + SockJS)
- Use `SockJS` and `stomp.js` via CDN.
- **Auto-Scroll:** When a new message arrives, smoothly scroll to the bottom.
- **Connection Logic:** Show a "Reconnecting..." overlay if the socket drops.
- **History Rendering:** When the socket connects, fetch the history from the backend and populate the chat window before enabling the input.

## Execution Instruction for Antigravity
- Place all files in `src/main/resources/static`.
- After generating the UI, trigger `mvn spring-boot:run`.
- Open the browser at `http://localhost:8080` internally (if possible) or tell me to check.
- If the WebSocket fails to connect (404 or 500), check the server terminal logs, fix the `@CrossOrigin` or endpoint path, and restart.