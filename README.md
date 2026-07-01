# 🏛️ UniVote: Secure Institutional E-Voting & Democratic Campus Decision-Making

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14.x-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-18.x-blue?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Flask-3.x-white?style=for-the-badge&logo=flask&logoColor=black" alt="Flask" />
  <img src="https://img.shields.io/badge/MySQL-8.0-005C84?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/Auth-Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" alt="Clerk" />
  <img src="https://img.shields.io/badge/Style-Tailwind%20CSS-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
</p>

---

## 📌 Overview

**UniVote** is a state-of-the-art, cryptographically secure online voting platform engineered specifically for modern academic institutions, colleges, and universities. Built to enforce strict **one-student-one-vote** integrity, UniVote bridges transparent campus governance with modern web design and atomic database security.

Whether electing student council presidents, departmental representatives, or faculty leadership, UniVote eliminates voter fraud, prevents bias during live polling, and streamlines scheduling and ballot administration.

---

## ✨ Key Features

### 🛡️ Strict Academic Domain Enforcement
- **Institutional Verification**: Automatically validates voter email addresses against institutional domains (`.ac.in` and `.edu`).
- **Personal Account Blocking**: Logins with commercial personal accounts (`@gmail.com`, `@yahoo.com`) are explicitly blocked from casting votes or submitting ballots both on the frontend UI and the backend API (`403 Forbidden`).

### ⏱️ Real-Time Dynamic Lifecycle & Scheduling
- **Automated Election States**: Elections transition seamlessly across three distinct states based on UTC ISO 8601 timestamps:
  - **Upcoming**: Displays countdown alerts and exact opening date/time. Voting buttons remain locked.
  - **Live Polling Booth**: Active voting window open to verified academic students.
  - **Closed / Concluded**: Automatically locks voting upon closing timestamp and redirects voters directly to official results.
- **Background Worker Scheduling**: Integrated `APScheduler` background jobs regularly audit election states and maintain data synchronization.

### 🔒 Cryptographic Security & Atomic Transactions
- **Anti-Double Voting Guardrails**: Enforces database-level unique constraints on `(election_id, voter_id)` pairs.
- **Atomic Vote Counters**: Updates candidate vote tallies atomically using SQL-level update expressions (`Candidate.vote_count + 1`) to eliminate race conditions under heavy traffic.

### 👥 Multi-Tier Role-Based Access Control (RBAC)
- **🎓 Student Voters**: View active/upcoming rosters, read candidate manifestos and bios, and cast encrypted votes.
- **📝 Student Proposers / Organizers**: Submit new election proposals with scheduled start/end windows and candidate rosters for official administrative review.
- **⚖️ System Administrators**: Comprehensive governance console to inspect proposals, approve/reject elections, manage candidate rosters, and oversee platform health.

### 📊 Anti-Bias Analytics & Results
- **Locked Live Counts**: To prevent early voter bandwagon effects, real-time vote distribution charts are strictly hidden during live polling.
- **Instant Result Unlocking**: Detailed visual analytics powered by **Recharts** unlock automatically the moment an election concludes.

### 📱 Full Mobile Responsiveness
- Designed with a mobile-first responsive layout, featuring fluid navigation cards, touch-optimized voting buttons, and collapsible navigation menus.

---

## 🛠️ Technology Stack

| Layer | Technology | Description |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js 14** (App Router) | React framework utilizing client and server components |
| **Styling & UI** | **Tailwind CSS** | Utility-first modern styling with custom glassmorphism & gradients |
| **Icons & Charts** | **Lucide React** / **Recharts** | Crisp vector iconography and data visualization charts |
| **Authentication** | **Clerk Auth** (`@clerk/nextjs`) | Enterprise-grade identity verification and JWT session tokens |
| **Backend API** | **Python Flask 3** | REST API server handling business logic and cryptographic validation |
| **ORM & Database** | **Flask-SQLAlchemy** / **MySQL** | Relational database mapping with PyMySQL driver |
| **Task Scheduler** | **APScheduler** | Background execution for automated election lifecycle transitions |

---

## 🚀 Getting Started (Local Setup Guide)

### Prerequisites
- **Node.js** (v18 or higher) & `npm`
- **Python** (v3.10 or higher)
- **MySQL Server** (Local or Cloud instance like Railway)
- **Clerk Account** (API Keys from [clerk.com](https://clerk.com))

---

### 1️⃣ Backend Setup (`/backend`)

1. **Navigate to backend directory**:
   ```powershell
   cd backend
   ```

2. **Create and activate Python Virtual Environment**:
   ```powershell
   python -m venv venv
   .\venv\Scripts\activate
   ```

3. **Install Python dependencies**:
   ```powershell
   pip install -r requirements.txt
   ```

4. **Configure Environment Variables**:
   Create a `.env` file in the `backend/` directory with your database and Clerk keys:
   ```ini
   FLASK_APP=run.py
   FLASK_ENV=development
   DATABASE_URL=mysql+pymysql://username:password@hostname:3306/database_name
   CLERK_SECRET_KEY=sk_test_...
   CLERK_PUBLISHABLE_KEY=pk_test_...
   ```

5. **Start Flask API Server**:
   ```powershell
   python run.py
   ```
   *Server running at: `http://127.0.0.1:5000`*

---

### 2️⃣ Frontend Setup (`/frontend`)

1. **Open a new terminal window and navigate to frontend**:
   ```powershell
   cd frontend
   ```

2. **Install Node modules**:
   ```powershell
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env.local` file inside `frontend/`:
   ```ini
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_API_URL=http://127.0.0.1:5000
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
   ```

4. **Start Next.js Development Server**:
   ```powershell
   npm run dev
   ```
   *Web app live at: `http://localhost:3000`*

---

## 📁 Project Structure

```text
voting-app/
├── backend/
│   ├── app/
│   │   ├── middleware/        # JWT & Clerk authentication middlewares
│   │   ├── models/            # SQLAlchemy database schemas (User, Election, Candidate, Vote)
│   │   ├── routes/            # REST API controllers (auth, elections, admin, votes)
│   │   └── services/          # APScheduler background tasks & lifecycle jobs
│   ├── config.py              # Flask & MySQL configurations
│   ├── requirements.txt       # Python dependencies
│   └── run.py                 # Flask server entrypoint
│
└── frontend/
    ├── src/
    │   ├── app/               # Next.js App Router pages
    │   │   ├── admin/         # Governance administration console
    │   │   ├── elections/[id]/# Live voting booth & candidate cards
    │   │   ├── organize/      # Student proposal submission workflow
    │   │   ├── results/[id]/  # Post-election Recharts analytical breakdown
    │   │   └── page.js        # Dashboard & active roster home
    │   ├── components/        # Reusable UI components (Navbar, ElectionCard)
    │   ├── context/           # Global React AuthContext & role state
    │   └── lib/               # Axios API interceptors & HTTP client
    ├── tailwind.config.js     # Tailwind design system configuration
    └── package.json           # Frontend dependencies & build scripts
```

---

## 🔐 Core API Endpoints

| HTTP Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/sync` | Syncs authenticated Clerk profile to MySQL backend | Authenticated |
| `GET` | `/api/elections/` | Retrieves active, upcoming, and closed elections | Public / Student |
| `GET` | `/api/elections/<id>`| Fetches detailed ballot and candidate manifesto | Public / Student |
| `POST` | `/api/elections/request`| Submits a new election proposal | Student (.ac.in/.edu) |
| `POST` | `/api/votes/cast` | Casts a cryptographic vote for a candidate | Student (.ac.in/.edu) |
| `GET` | `/api/admin/elections`| Lists pending student proposals for review | Administrator |
| `POST` | `/api/admin/elections/<id>/approve` | Approves and schedules an election | Administrator |

---

## 📜 License

This project is developed for educational and academic governance purposes. All rights reserved.
