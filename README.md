# Spark Watch

Sustainability and Energy Monitoring Platform that monitors electricity and water consumption across multiple buildings, hostels, floors, and rooms.

## Project Structure

```text
SparkWatch/
├── backend/    # Node.js, Express, MongoDB (Mongoose), JWT, Socket.io
├── frontend/   # React (Vite), JavaScript, Tailwind CSS, Chart.js, Socket.io-client
└── README.md
```

## Getting Started

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Update .env with your MongoDB Atlas URI and JWT secret
npm install
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
