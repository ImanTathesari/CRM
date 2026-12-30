# Enterprise B2B CRM Platform

A full-stack **Customer Relationship Management (CRM)** web application built for managing **B2B sales operations** end to end—from registering organizations and contacts to tracking leads, scheduling follow-ups, running demo meetings, closing deals, and analyzing team performance.

Built with **ASP.NET Core** on the backend and **React + TypeScript** on the frontend, the platform focuses on speed, visual clarity, full **Persian (RTL)** localization, and native **Jalali (Shamsi) calendar** support across every workflow.

---

## What Problem Does It Solve?

In many B2B sales teams, customer records, call notes, follow-up schedules, and demo outcomes end up scattered across spreadsheets and messaging apps—leading to missed follow-ups and limited visibility for managers. This platform consolidates the entire sales lifecycle into one structured workspace:

1. **Organization & Contact Registry:** Maintain complete profiles for client organizations (type, province, phone, website, address) along with their primary and secondary representatives.
2. **Lead Capture & Prioritization:** Register sales opportunities with technical details (current software, team size, data volume), lead source, temperature (*Hot*, *Warm*, *Cold*), and assigned sales agent.
3. **Structured Follow-Up Worktable:** Schedule and track follow-ups across *Today*, *Overdue*, *Upcoming*, and *Completed* queues, backed by live header notifications.
4. **Demo Meeting Coordination:** Plan product demos in calendar or list view, assign presenters, reschedule seamlessly, and log final outcomes.
5. **360° Visibility & Reporting:** Inspect the full chronological history of any customer on one screen and export five specialized analytical reports directly to Excel.

---

## Core Modules & Capabilities

### 1. Executive Dashboard
- **Live Sales KPIs:** Animated overview of active customers, new customers in range, today's follow-ups, overdue follow-ups, demo meetings, and conversion rate.
- **Visual Analytics:** Status distribution donut chart, multi-series activity trend over time (new customers, calls, follow-ups), agent performance comparison bar chart, and breakdowns of loss reasons and provincial distribution.
- **Multi-Dimensional Filtering:** Filter all metrics and charts by Jalali date range, sales agent, department, organization type, and province.

### 2. Lead Management (Table & Kanban Pipeline)
- **Sortable Data Table:** Search and filter leads by code, organization, source, temperature, status, or assigned agent with instant column sorting.
- **Interactive Kanban Board:** Visualize leads across color-coded status columns and update stages via **Drag & Drop**. Moving a lead into an unsuccessful status automatically opens a dedicated drawer to record the loss reason and notes.

### 3. 360° Customer Profile
- **Unified Activity Timeline:** A vertical chronological feed covering lead creation, calls, follow-ups, demo meetings, agent assignments, and status changes.
- **Direct Actions:** Log calls, schedule follow-ups, book demos, reassign ownership, and update lead statuses without leaving the profile.
- **Executive Summary Rail:** Sticky sidebar summarizing organization and representative details with one-click copy for phone numbers and email addresses.

### 4. Follow-Up Worktable & Live Notifications
- **Actionable Queues:** Filterable tabs for *Today*, *Overdue*, *Future*, and *Completed* follow-ups by agent and department.
- **Quick Resolution:** Complete follow-ups with outcome selection, optionally auto-schedule the next follow-up, or reschedule dates in one drawer.
- **Real-Time Notification Bell:** Header dropdown displaying overdue and today's urgent follow-ups with direct links into each lead's 360° profile.

### 5. Demo Meeting Management
- **Calendar & List Views:** Toggle between monthly/weekly calendar layouts and a filterable list view.
- **Full Lifecycle Tracking:** Schedule demos, assign presenters, reschedule, and record results (*Completed*, *No-Show*, *Cancelled*).

### 6. Analytical Reports & Excel Export
Five server-paginated reports with Jalali date range filters and direct `.xlsx` export:
- Marketing Report
- Calls & Follow-Ups Report
- Employee Performance Report
- Customer Status & Loss Reasons Report
- Demo Meetings Report

### 7. Role-Based Access & Base Data Administration
- **User & Role Management:** Manage users, departments, and role-aware navigation for `Admin`, `Manager`, and `User` roles.
- **System Base Data:** Centralized management of provinces, departments, organization types, lead sources, pipeline statuses, loss reasons, current software options, and follow-up results.

### 8. Localization & Modern UX
- **Native Jalali Calendar:** Unified `JalaliDatePicker` and `JalaliDateTimePicker` components across all filters and forms, paired with RTL typography (`Vazirmatn`).
- **Global Command Palette (`Ctrl + K` / `⌘K`):** Instant keyboard navigation across pages and live search across leads and organizations.
- **Responsive Design System:** Dark collapsible sidebar with mobile drawer support, glassmorphic sticky header with scroll progress bar, horizontal inline-label forms, colored entity avatars, shimmer table skeletons, and a global `ErrorBoundary`.

---

## Architecture & Tech Stack

- **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS, Radix UI, Motion, Recharts, TanStack Query, TanStack Table, React Hook Form, Zod, Axios, Sonner, `react-multi-date-picker`, Day.js (`jalaliday`).
- **Backend:** ASP.NET Core Web API (`backend/src/Api`).

---

## Local Setup

### Prerequisites
- **Node.js** (v18+) and **npm**
- **.NET SDK** matching `backend/src/Api`

### 1. Start the Backend API
Configure your database connection string in `backend/src/Api/appsettings.json` (or `appsettings.Development.json`), then run:

```bash
cd backend
dotnet run --project src/Api
