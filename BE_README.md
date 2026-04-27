# 📘 ChatRoomEventHub – Backend README  

**Location:** `d:\Python& JAVA\IdeaProjects\ChatRoomEventHub\BE_README.md`  

## 1️⃣ Project Overview
- **Spring Boot 3.2.5** (embedded Tomcat on **port 8080**)  
- **Java 21**  
- **H2 in‑memory DB** (`seminar_db`) – console enabled (`/h2-console`)  
- **REST** endpoints for authentication, registration, user info, and chat‑history  
- **WebSocket (STOMP)** on `/ws-seminar` broadcasting to `/topic/public`  
- **DB-backed auth** – Users are stored in H2 database with roles (`HOST` or `GUEST`).  

---  

## 2️⃣ Configuration (`src/main/resources/application.yml`)

```yaml
server:
  port: 8080

spring:
  h2:
    console:
      enabled: true                # http://localhost:8080/h2-console
  datasource:
    url: jdbc:h2:mem:seminar_db   # in‑memory DB
    driver-class-name: org.h2.Driver
    username: sa
    password:
  jpa:
    hibernate:
      ddl-auto: update            # auto‑create schema
    show-sql: true
```

---  

## 3️⃣ Running the Application  

| Action | Command (run from project root) |
|--------|---------------------------------|
| **Start** | `.\.mvn\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run` |
| **Stop / Close** | Press **Ctrl + C** in the terminal, or `Stop-Process -Id <PID>` |
| **Restart** | Re‑run the **Start** command after stopping |

---  

## 4️⃣ Managing Users  

Users are now stored in the database. You can register them via API or view them in H2 console.

**Roles:**
- `HOST`: Only one host is allowed in the system. Has privilege to delete guest users.
- `GUEST`: Standard user role.

---  

## 5️⃣ REST API Reference  

| Method | URL | Description |
|--------|-----|-------------|
| **POST** | `/api/auth/register` | Body `{ "email": "...", "password": "...", "role": "GUEST" }`. Registers a new user. |
| **POST** | `/api/auth/login` | Body `{ "email": "...", "password": "..." }` → creates session. |
| **GET** | `/api/auth/me` | Returns `{ "email": "...", "role": "..." }` for current user. |
| **POST** | `/api/auth/logout` | Invalidates current session. |
| **GET** | `/api/chat/history` | Returns last 50 chat messages. |
| **DELETE** | `/api/auth/users/{id}` | **Host Only.** Removes a guest user by ID. |

## Deployment

This app is ready for deployment on **Railway.app** using the provided `Dockerfile`.

1. Connect your GitHub repository to Railway.
2. Railway will automatically detect the `Dockerfile` and build the app.
3. Ensure you add a **Volume** in Railway settings and mount it at `/app/data` to persist your database across deployments.

---  

## 6️⃣ WebSocket (STOMP) Details  

| Aspect | Explanation |
|--------|-------------|
| **Endpoint** | `ws://localhost:8080/ws-seminar` |
| **Broker** | `/topic/public` |
| **Send Message** | `/app/chat.sendMessage` |
| **Join Chat** | `/app/chat.addUser` |

---  

## 7️⃣ Front‑end Integration  

1. **Register/Login**: Use `/api/auth/register` and `/api/auth/login`.
2. **Session**: Cookies are handled automatically by the browser once logged in.
3. **Roles**: Use `GET /api/auth/me` to check if user is `HOST` or `GUEST` to show/hide admin features (like deleting users).
4. **WebSocket**: Connect to `/ws-seminar` after login.

---  

## 8️⃣ Railway Deployment  

The project includes a `Dockerfile` for easy deployment on [Railway.app](https://railway.app).

- **Port**: Uses `${PORT:8080}` as required by Railway.
- **Persistence**: H2 writes to `./data/seminar_db.mv.db`. For persistent storage on Railway, you should mount a volume at `/app/data`.
- **Build**: Handled by the multi-stage `Dockerfile`.
