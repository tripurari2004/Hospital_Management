# 🏥 MediCore HMS

<div align="center">

🚀 **A Modern Full-Stack Hospital Management System**  
Streamlining healthcare from booking → consultation → lab → payment → notification  

</div>

---

## ✨ Highlights

- 🔐 Role-Based Authentication (Admin / Doctor / Patient)
- 📅 Smart Appointment Booking System
- 💊 Digital Prescription Management
- 🧪 Lab Test Booking Flow
- 💳 Razorpay Payment Integration
- ⭐ Doctor Reviews & Ratings
- 📊 Interactive Dashboard (Analytics)

---

## 🧱 Project Structure

```
medicore-hms/
│
├── client/                # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page-level components
│   │   ├── api/      # API calls (Axios)
│   │   ├── context/    
│   │   └── App.jsx
│   └── package.json
│
├── server/                # Node.js Backend
│   ├── src/
│   │   ├── controllers/   # Business logic
│   │   ├── routes/        # API endpoints
│   │   ├── entities/      # Database models
│   │   ├── middleware/    # Auth & role middleware
│   │   ├── config/        # DB & env config
│   │   └── utils/
│   ├── scripts/           # Seeder scripts
│   └── package.json
│
└── README.md
```

---

## 🧠 System Architecture

```
        ┌───────────────────────┐
        │     React Client      │
        │  (UI + State Mgmt)    │
        └──────────┬────────────┘
                   │ HTTP (Axios)
                   ▼
        ┌───────────────────────┐
        │   Express Backend     │
        │ (API + Business Logic)│
        └──────────┬────────────┘
                   │ ORM
                   ▼
        ┌───────────────────────┐
        │     PostgreSQL DB     │
        └───────────────────────┘

External Services:
- Razorpay (Payments)
- Nodemailer (Emails)
```

---

## 🔁 Application Workflow

```
Patient Registers/Login
        ↓
Search Doctor → Book Slot
        ↓
Payment (Razorpay)
        ↓
Doctor Consultation
        ↓
Prescription Generated
        ↓
(Optional) Lab Suggested
        ↓
Lab Booking + Payment
        ↓
Notifications Sent
        ↓
Cancellation → Refund
```

---

## ⚙️ Tech Stack

### 🖥️ Frontend
- React.js
- React Router
- Axios
- Recharts

### ⚙️ Backend
- Node.js
- Express.js
- TypeORM
- JWT Authentication

### 🗄️ Database
- PostgreSQL

### 🔌 Integrations
- Razorpay
- Nodemailer

---

## 🚀 Getting Started

## ⚙️ Backend Setup

```
cd server
npm install
npm run seed:admin
npm run dev
```

---

## 🎨 Frontend Setup

```
cd client
npm install
npm run dev
```

---

## 🔐 Default Admin

```
Email: admin@medicore.com
Password: admin123
```

---

## 📌 Current Status

- ✅ Core system implemented
- 🚧 Redis & Background jobs (planned)

---

## 🚀 Future Enhancements

- 🤖 AI-based doctor recommendation
- 📹 Video consultation
- 📱 Mobile App
- ⚡ Redis caching

---

## 👩‍💻 Author

**Tripurari Kumar**  
Student ID: 23f2003868  

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!