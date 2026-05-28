# 🏙️ Smart City Civic Complaint System

A comprehensive, full-stack, AI-powered citizen complaint management system designed to streamline the reporting, assignment, and resolution of civic issues. It empowers citizens, field officers, and city administrators through real-time geospatial tracking, AI-driven categorization, and an urgent Emergency Dispatch pipeline.

---

## 🌟 Key Features

### 🟢 1. Citizen Portal
- **Complaint Submission:** Citizens can report issues (Road, Water, Electricity, Sanitation, etc.) with title, description, and high-resolution photo uploads powered by Cloudinary.
- **Geospatial Issue Mapping:** An interactive map (Leaflet) allows citizens to drop pins exactly where the issue occurred.
- **Dashboard & Tracking:** A dynamic dashboard visually tracking complaint progress across `Pending`, `In Progress`, and `Resolved` states.
- **🚨 Emergency Quick Action:** A floating quick-action SOS button. Using the HTML5 Geolocation API, citizens can submit an immediate GPS-locked critical distress call (e.g., Fire, Gas Leak) bypassing AI analysis for zero-latency dispatch.

### 🟡 2. Officer Dashboard (The Workforce)
- **Real-Time Geospatial Assignments:** Officers broadcast their live GPS locations via Socket.io. The system automatically queries MongoDB using `$near` operators to instantly assign high-priority tasks to the closest physical officer.
- **Task Management:** Officers receive push notifications via permanent visual banners to accept or update current on-site tasks.
- **Timeline & Updates:** Officers can snap resolution photos and add resolution notes to definitively close an issue, keeping citizens fully informed.

### 🔴 3. Admin Command Center
- **System Overview:** Complete birds-eye view of all city operations, including heat-mapping of complaint hotspots and categorizations.
- **Officer Fleet Management:** View all registered field officers, their active assignments, and current workload.
- **Automated Escalation Rules:** Unresolved emergency tickets trigger a server-side timer (`setTimeout`). If not accepted within 5 minutes, an "ESCALATED" distress signal broadcasts globally via Socket.io alerting admins directly to override.

### 🧠 4. AI & Automation (Python FastAPI Integration)
- An isolated Python FastAPI microservice sits parallel to the NodeJS app. Using a custom Gemini (gemini-2.5-flash) model, incoming civic complaints are naturally read and:
  - **Categorized:** Automatically maps the complaint text to the correct city department (e.g., "pot hole" -> `Road`).
  - **Prioritized:** Evaluates sentiment and danger to assign priority (`Low`, `Medium`, `High`, `Critical`).
  - **Confidence Scored:** Returns AI reasoning behind the auto-triage.

---

## 🛠️ Tech Stack & Architecture

This project is built using a modern decoupled Microservices architecture.

### **Frontend (SERVICES/client)**
- **Framework:** React 18 with Vite building engine.
- **Language:** TypeScript.
- **State Management:** Zustand for lightweight, global application state.
- **Styling:** Tailwind CSS + Framer Motion (for fluid, modern UI animations).
- **Core Libraries:**
  - `socket.io-client`: For real-time, bi-directional event notifications.
  - `leaflet` & `react-leaflet`: For rendering the citizen map and officer routing.
  - `lucide-react`: SVG icon library.

### **Backend (SERVICES/server)**
- **Framework:** Node.js + Express.
- **Language:** TypeScript.
- **Database:** MongoDB (utilizing Mongoose ORM).
  - *Key Feature:* Uses `2dsphere` indexes on locations to run complex geospatial `$near` queries.
- **Real-Time Engine:** Socket.io (handling namespaces and rooms for role-based event broacasting).
- **Security:** Helmet, CORS, Express Rate Limiter, and JWT (JSON Web Tokens) for role-based authentication (`Citizen`, `Officer`, `Admin`).
- **Media Engine:** Cloudinary integration for scalable, cloud-based image hosting of complaint evidence.

### **AI Engine (SERVICES/ai-service)**
- **Framework:** Python + FastAPI.
- **Core Library:** Uvicorn (ASGI server).
- **Purpose:** Provides a dedicated HTTP endpoint (`/predict`) to classify text using advanced sentiment analysis and categorical mapping.

---

## 📂 Project Structure

```text
SMART-CITY-PROJECT/
├── SERVICES/
│   ├── ai-service/          # Python FastAPI (AI Categorization Server)
│   │   ├── app/             # Main application logic & routers
│   │   ├── requirements.txt # Python dependencies
│   │   └── Dockerfile       # Containerization instructions
│   │
│   ├── client/              # React + Vite Frontend
│   │   ├── src/
│   │   │   ├── api/         # Axios configurations & REST endpoints
│   │   │   ├── components/  # Reusable UI (Cards, Maps, Forms, Dashboards)
│   │   │   ├── hooks/       # Custom React hooks (useSocket, useAuth)
│   │   │   ├── pages/       # Role-based route views
│   │   │   ├── store/       # Zustand state stores
│   │   │   └── types/       # Global TypeScript interfaces
│   │   └── package.json
│   │
│   └── server/              # Node.js + Express Backend
│       ├── src/
│       │   ├── config/      # DB, Socket, Cloudinary connections
│       │   ├── controllers/ # Request/Response handlers
│       │   ├── middleware/  # JWT Auth, Validation, Global Error Catchers
│       │   ├── models/      # Mongoose Schemas (User, Complaint, Assignment)
│       │   ├── routes/      # Express Router definitions
│       │   └── services/    # Core business logic (AI communication, Geofencing)
│       └── package.json
```

---

## 🚀 Installation & Getting Started

### Prerequisites
- Node.js (v18+)
- Python 3.9+
- MongoDB instance (Atlas or local)
- Cloudinary Account (for image uploads)

### 1. Setup the Backend (Node.js)
```bash
cd SERVICES/server
npm install
```
Create a `.env` file inside `SERVICES/server` containing:
```text
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
AI_SERVICE_URL=http://localhost:8000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:3002
```
Start the server:
```bash
npm run dev
```

### 2. Setup the Frontend (React)
```bash
cd SERVICES/client
npm install
```
Create a `.env` file inside `SERVICES/client` containing:
```text
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```
Start the frontend:
```bash
npm run dev
```

### 3. Setup the AI Service (Python)
```bash
cd SERVICES/ai-service
pip install -r requirements.txt
```
Start the AI categorization engine:
```bash
uvicorn app.main:app --reload --port 8000
```

---

## 🛡️ Role Hierarchy & Testing Flow

To test the full scope of the system, create three separate accounts:

1. **Citizen Account:** Use the frontend to register. Submit a few complaints. Try the red "Emergency Action" button in the bottom right of the dashboard.
2. **Officer Account:** Register an officer. Log in, and the browser will automatically capture your GPS. As soon as a Citizen files a complaint near your mock location, you will instantly receive a Socket-driven dispatch banner.
3. **Admin Account:** Log in to oversee the total heat map, view all officer locations, and manually override or escalate unresolved tasks.

*Built with ❤️ for modern, responsive, and resilient smart cities.*