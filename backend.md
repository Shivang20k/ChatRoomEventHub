# Phase 1: Backend & Persistence Infrastructure

## Context
I have only Java and Maven installed. You are my Senior Backend Engineer. We are building a persistent seminar chat app.

## Step-by-Step Implementation Plan

### 1. Scaffolding (Maven)
- Create a Spring Boot 3.x project.
- Dependencies: `spring-boot-starter-web`, `spring-boot-starter-websocket`, `spring-boot-starter-data-jpa`, `h2`, `lombok`.
- Java Version: 17 or higher.

### 2. Configuration & Security
- **Auth:** Create a simple Session-based login filter/interceptor. 
- **Allowed Emails:** `host@seminar.com`, `guest1@seminar.com`, `guest2@seminar.com`.
- **WebSocket:** Setup STOMP broker at `/ws-seminar` with destination prefix `/app` and topic `/topic`.

### 3. Persistent Storage (The "Data Retainer")
- **Database:** Setup H2 in "File Mode".
- **Path:** `./data/seminar_db`. 
- **Requirement:** On every restart, the app must read from this file so chat history is NOT lost.
- **Entity:** `ChatMessage` with fields: `id`, `senderEmail`, `content`, `timestamp`, `messageType` (CHAT/JOIN/LEAVE).

### 4. Logic & Controller
- Implement `ChatController` with `@MessageMapping`.
- **Feature:** On a new message, save it to `ChatMessageRepository` first, then broadcast.
- **History Fetch:** Create a REST endpoint or a WebSocket subscribe-event that returns the last 50 messages from the database when a user joins.

## Execution Instruction for Antigravity
- Run `mvn clean compile` after generating classes.
- If there are compilation errors, read the Terminal output and fix them immediately.
- Use the Terminal to run `mvn spring-boot:run` to verify the H2 file creation in the `./data` folder.