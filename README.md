# Support Ticket Management API

Backend system for managing helpdesk tickets with role-based access.

## Tech Stack

- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcrypt Password Hashing

---

## Roles

- MANAGER
- SUPPORT
- USER

---

## Features

- JWT Authentication
- Role Based Access Control
- Create / Assign / Update Tickets
- Ticket Status Lifecycle:
  OPEN → IN_PROGRESS → RESOLVED → CLOSED
- Status Logs
- Comments Module
- Swagger-style API Responses
- Secure Password Hashing

---

## Setup Instructions

### 1. Install dependencies

```bash
npm install