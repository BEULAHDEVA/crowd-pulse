# 🚨 CrowdPulse — AI-Powered Emergency Response System

An intelligent, real-time emergency management web application that connects users, ambulances, hospitals, and control rooms using a **multi-agent AI decision system** to minimize response time and automate coordination.

## 🎯 Key Features

- **Emergency Reporting** — Multi-step form with GPS capture and emergency type classification
- **AI Decision Engine** — 4 specialized agents (Priority, Dispatch, Hospital, Alert) process each emergency
- **Control Room Dashboard** — Real-time monitoring with live map, stat cards, and activity feed
- **Driver Panel** — Accept/decline dispatch requests, vehicle status, and active emergency view
- **Hospital Network** — Live bed/ICU/ventilator availability across all hospitals
- **Live Tracking** — Real-time ambulance tracking with progress visualization
- **Notification System** — Toast alerts and system-wide notification management

## 🧠 AI Agent Architecture

| Agent | Role |
|-------|------|
| **Priority Agent** | Analyzes severity using keyword analysis, assigns P1/P2/P3 priority |
| **Dispatch Agent** | Scores ambulances by distance, type, equipment, and fuel — selects optimal unit |
| **Hospital Agent** | Matches hospitals by specialty, bed availability, ICU capacity, and distance |
| **Alert Agent** | Generates targeted notifications and critical escalation triggers |

## 🛠 Tech Stack

- **React 19** + **Vite 8** — Fast modern frontend
- **React Router** — Client-side routing
- **Leaflet.js** — Interactive dark-themed maps
- **Framer Motion** — Smooth animations
- **Lucide Icons** — Premium icon set
- **CSS Variables** — Custom dark design system

## 🚀 Getting Started

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📂 Project Structure

```
frontend/src/
├── data/
│   ├── aiAgents.js          # 4 AI agent classes
│   ├── emergencyStore.jsx   # React Context state management
│   └── mockData.js          # Hospitals, ambulances, emergencies
├── components/
│   ├── Sidebar.jsx          # Navigation sidebar
│   ├── LiveMap.jsx          # Leaflet map component
│   └── NotificationToast.jsx
├── pages/
│   ├── Dashboard.jsx        # Control Room
│   ├── ReportEmergency.jsx  # Emergency report form
│   ├── DriverPanel.jsx      # Driver interface
│   ├── HospitalDashboard.jsx
│   ├── Tracking.jsx         # Live tracking
│   └── Alerts.jsx           # Notification center
└── App.jsx                  # Root with routing
```

## 📄 License

MIT
