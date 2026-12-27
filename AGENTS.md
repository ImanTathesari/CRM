# CRM Project — Agent Documentation

## Repository Structure

```
C:\CRM\
├── AGENTS.md
├── docs/
│   └── 0.md
├── backend/
│   ├── CRM.sln
│   ├── Directory.Build.props
│   ├── NuGet.config
│   ├── .gitignore
│   ├── README.md
│   ├── src/
│   │   ├── Domain/              # Core entities, value objects, enums, domain events
│   │   │   ├── Common/          # BaseEntity, ISoftDeletable, IAuditable
│   │   │   ├── Entities/        # User, Role
│   │   │   └── Enums/           # UserRole
│   │   ├── Application/         # Business logic, DTOs, validators, interfaces
│   │   │   ├── Common/
│   │   │   ├── Features/        # Auth, Users
│   │   │   ├── Interfaces/      # IAppDbContext, IAuthService
│   │   │   └── ...
│   │   ├── Infrastructure/      # EF Core DbContext, migrations, seeding
│   │   │   ├── Data/            # AppDbContext, Migrations, Seeding
│   │   │   └── Persistence/     # DbContextFactory (design-time)
│   │   └── Api/                 # ASP.NET Core Web API
│   │       ├── Controllers/     # AuthController
│   │       ├── Middleware/      # ErrorHandlingMiddleware
│   │       ├── Program.cs
│   │       ├── appsettings.json
│   │       ├── appsettings.Development.json (gitignored)
│   │       └── Properties/
│   │           └── launchSettings.json
│   └── tests/
│       ├── Api.Tests/
│       └── Application.Tests/
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── eslint.config.js
│   ├── components.json         # shadcn/ui config
│   ├── .gitignore
│   └── README.md
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── index.css
│       ├── assets/
│       ├── lib/                # utils, api client, query client
│       ├── hooks/              # (empty — auth moved to contexts/)
│       ├── contexts/           # AuthContext (React Context + provider for global auth state)
│       ├── stores/
│       ├── types/
│       ├── components/
│       │   ├── ui/             # shadcn/ui base components
│       │   └── layout/         # Layout, Sidebar, Header
│       └── pages/              # Login, Dashboard
│
└── .gitignore
```

## Tech Stack

### Backend (.NET 8)
- ASP.NET Core Web API
- Entity Framework Core 8 + SQLite (Microsoft.EntityFrameworkCore.Sqlite) for development
- FluentValidation, MediatR, BCrypt.Net-Next (password hashing)
- JWT Authentication (JwtBearer)
- Swagger/OpenAPI
- Microsoft.EntityFrameworkCore.Design (for EF migrations)

### Frontend (React + Vite + TypeScript)
- React 18, TypeScript, Vite
- Tailwind CSS + shadcn/ui (RTL configured)
- TanStack Query, TanStack Table
- React Hook Form + Zod
- react-router-dom
- sonner (toasts)
- vazirmatn (self-hosted Persian font)
- jalaliday + react-multi-date-picker + react-date-object (Jalali dates)
- lucide-react, recharts

## UI Design Rules (Minimalism)

- Font: Vazirmatn (Persian RTL)
- Background: Slate-50 / White
- Borders: 1px solid, subtle
- Primary color: Indigo/Blue
- Status badges: Soft colors
- Sidebar: Collapsible, max 6 items, no nested submenus
- Layout: Progressive disclosure via slide-over drawers
- All UI strings: Clean, natural, typo-free Persian (RTL)
- Code, file names, API routes: English

## Build & Run Commands

### Backend (run from `backend/`)

```powershell
# Build
dotnet build

# EF Core migration (initial)
dotnet ef migrations add InitialCreate --project src/Infrastructure --startup-project src/Api --output-dir Data/Migrations

# Apply migrations + seed admin user (creates local crm.db)
dotnet ef database update --project src/Infrastructure --startup-project src/Api

# Run API
dotnet run --project src/Api
```

- API URL: http://localhost:5051
- Swagger: http://localhost:5051/swagger
- Default Admin: username=`admin`, password=`Admin123!`
- Database: SQLite local file `crm.db` (created on first `database update`)

### Frontend (run from `frontend/`)

```powershell
# Install dependencies
npm install

# Dev server
npm run dev

# Production build (includes TypeScript check)
npm run build

# Lint
npm run lint
```

- Dev URL: http://localhost:5173
- Proxy: /api -> http://localhost:5051

### Environment Variables

- `VITE_API_BASE_URL` (frontend) — defaults to `/api` (Vite proxy)
- `ConnectionStrings__DefaultConnection` (backend) — defaults to `Data Source=crm.db`

### Git Ignore Notes

- `appsettings.Development.json`, `.env`, and `crm.db` are ignored (backend)
- `node_modules/` and `dist/` are ignored (frontend)
- `.env` and `.env.*.local` are ignored (frontend)

## Phase 0 Stop Gate

- [x] `dotnet build` passes without errors (verified)
- [x] `npm run build` passes without errors (includes `tsc`, verified)
- [x] `dotnet ef database update` applies migration to SQLite `crm.db` (verified)
- [x] Admin seed configured: username=`admin`, password=`Admin123!`
- [x] Frontend: Login page + empty Dashboard with RTL Layout
- [x] Auth: shared global state via `AuthContext` — login redirects to Dashboard, refresh preserves session; `<BrowserRouter>` wraps `<AuthProvider>` so `useNavigate` works inside the provider

## Phase 1 — Complete

### Backend (verified)
- All Phase 1 entities with `Guid` primary keys: Department, Permission, Province (31 seeded), OrganizationType, Organization, OrganizationAgent, CurrentSoftware, LeadSource, FollowUpResult, LossReason, CRMStatus, CRMLead, CRMContact, CRMFollowUp, CRMDemoMeeting, CRMLeadAssignment, CRMStatusHistory
- User updated with DepartmentId FK
- REST API controllers: BaseDataController, OrganizationController, OrganizationAgentController, CRMLeadController, CRMContactController, CRMFollowUpController, CRMDemoMeetingController, CRMLeadAssignmentController, CRMStatusHistoryController, UserController, RoleController
- Role-based authorization: `[Authorize]`, `[Authorize(Roles="Admin")]`, `[Authorize(Roles="Admin,Manager")]`
- EF Core migration `InitialCreate` created and applied to SQLite `crm.db`
- `dotnet build` — 0 errors, 0 warnings

### Frontend (verified)
- `npm run build` — 0 TypeScript errors, 0 Vite errors
- RTL Persian UI with Vazirmatn font, minimal Linear/Attio-inspired design
- Sidebar: Dashboard, Users, Organizations, CRM Leads, Settings (Base Data tabbed under Settings)
- Pages: Users, Organizations, OrganizationAgents, BaseData (tabbed for all 9 base data types), CRMLeads
- Reusable UI: Table, Badge, FormDrawer (slide-over), Select, Tabs
- API service layer with typed CRUD operations for all entities

### How to Test Phase 1

1. **Backend**: `dotnet run --project src/Api` (runs on http://localhost:5051)
2. **Frontend**: `npm run dev` in `frontend/` (runs on http://localhost:5173)
3. **Login**: username=`admin`, password=`Admin123!`
4. **Navigate**: Dashboard → Users → Organizations → CRM Leads → Settings (Base Data tabs)
5. **API docs**: http://localhost:5051/swagger

- [ ] Stop — ready for Phase 2 (do not start Phase 2 without explicit approval)