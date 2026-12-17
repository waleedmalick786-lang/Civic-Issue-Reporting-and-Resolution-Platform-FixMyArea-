# FixMyArea – Smart Community Issue Reporting & Resolution Platform

Welcome to the **FixMyArea** repository. This project is structured as a full-stack civic technology solution:

- **`frontend/`**: Next.js 16 (React 19, TypeScript, Tailwind CSS) Frontend Application.
- **`backend/`**: ASP.NET Core Web API (.NET 10, Entity Framework Core, SQL Server) Backend Application *(To be developed)*.

---

## 🚀 Frontend Quick Start

```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install --legacy-peer-deps

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Repository Structure

```
FixMyArea/
├── frontend/             # Next.js App Router Frontend
│   ├── src/
│   │   ├── app/          # 37 Application Routes across 4 Role Portals
│   │   ├── components/   # UI Components, Maps & Charts
│   │   ├── context/      # Auth & Issue State Contexts
│   │   ├── services/     # API Integration Layer
│   │   └── types/        # TypeScript Definitions
│   └── package.json
└── backend/              # ASP.NET Core Web API Backend (Location for future backend)
```
