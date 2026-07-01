# PromptForge - AI Prompt Studio

PromptForge is a premium prompt builder and manager. Designed with Vite, React, Express, MongoDB, and Tailwind CSS, it offers structured prompt generation with optional Gemini API enhancement.

## Project Structure
```
prompt-generator/
├── client/                 (React Frontend using Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── PromptForm.jsx
│   │   │   ├── PromptResult.jsx
│   │   │   └── PromptHistory.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   └── History.jsx
│   │   └── App.jsx
│   └── package.json
│
└── server/                 (Node/Express Backend)
    ├── config/
    │   └── db.js
    ├── controllers/
    │   └── promptController.js
    ├── models/
    │   └── Prompt.js
    ├── routes/
    │   └── promptRoutes.js
    ├── .env
    └── index.js
```

## Getting Started

### 1. Prerequisite
Make sure MongoDB is installed and running locally on your computer at `mongodb://127.0.0.1:27017/` (or update it in `server/.env`).

### 2. Run Backend Server
```bash
cd server
npm install
npm run dev
```

### 3. Run Frontend App
```bash
cd client
npm install
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your browser to view the application.
