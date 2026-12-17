# FixMyArea – Smart Community Issue Reporting & Resolution Platform

**FixMyArea** is a modern civic-tech platform that enables citizens to report community issues (potholes, garbage, broken streetlights, etc.), department officers to manage and assign complaints, field workers to update work progress with evidence, and super administrators to oversee system operations.

---

## 🚀 Features

- **Public Website (7 screens):** Landing page, About Us, How It Works, Public Issues Listing, Public Issue Details, Login, Register.
- **Citizen Dashboard (9 screens):** Dashboard metrics, Report New Issue with map/photo, My Reports, Complaint Details with progress timeline & upvoting, Nearby Issues Map, Notifications, Profile Settings, Feedback.
- **Super Admin Dashboard (9 screens):** System metrics, Citizen management, Department management, Officer management, Category management, All Complaints control, Priority management, Analytics & Reports, Abuse reports.
- **Department Officer Dashboard (6 screens):** Incoming complaints queue, Complaint review & accept/reject, Worker assignment, SLA & Work monitoring, Department reports.
- **Field Worker Dashboard (6 screens):** Worker dashboard, Task list, Task details & route preview, Progress status update, Before-and-After evidence upload, Completion history.

---

## 🛠️ Tech Stack

- **Framework:** Next.js (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS, Lucide React Icons
- **Forms & Validation:** React Hook Form, Zod, `@hookform/resolvers`
- **Charts:** Recharts
- **Maps:** Leaflet, React Leaflet, OpenStreetMap
- **HTTP / Real-time:** Axios, `@microsoft/signalr`

---

## 💻 Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm 9.x or higher

### Installation

```bash
# Install dependencies
npm install --legacy-peer-deps

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚢 Deployment on Vercel

1. Push this repository to GitHub.
2. Import the repository into your Vercel Dashboard.
3. Configure the environment variable:
   - `NEXT_PUBLIC_API_URL`: Your ASP.NET Core backend API endpoint URL (e.g. `https://api.fixmyarea.org/api`)
4. Click **Deploy**.
