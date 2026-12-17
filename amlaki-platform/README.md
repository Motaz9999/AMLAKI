# AMLAKI Platform — Three-Tier Architecture Structure

Folder structure for the **Multi-Tenant Property, Lease, and Maintenance Management SaaS Platform**, aligned with Chapter 4 (`Software Architecture`, `Database Specification`, `Interface Specification`, `Component Specification`) using **React**, **.NET (C#)**, **PostgreSQL**, and **Docker**.

```text
amlaki-platform/
├── .env.example                    # Environment variable template (DB, JWT, API, Frontend)
├── .env                            # Local dev environment (gitignored)
├── docker-compose.yml              # 3-tier service orchestration (db, backend, frontend)
│
├── frontend/                       # Tier 1: Presentation Tier (React + Vite)
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── public/                     # Static public assets
│   └── src/
│       ├── assets/                 # Images, icons, fonts
│       ├── styles/                 # Design tokens & global CSS
│       ├── context/                # Auth & app-level React context
│       ├── routes/                 # Role-based routing (Admin, Owner, Tenant)
│       ├── components/
│       │   ├── common/             # Reusable UI components (badges, tables, route guards)
│       │   └── layout/             # AppShell, Sidebar, Navbar
│       ├── services/               # API client & endpoint service modules
│       └── portals/
│           ├── auth/               # Login / registration views
│           ├── admin/              # Platform Administrator portal
│           ├── owner/              # Property Owner portal
│           └── tenant/             # Tenant self-service portal
│
├── backend/                        # Tier 2: Application Tier (.NET C# ASP.NET Core)
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── tests/                      # Unit & integration tests
│   └── src/
│       ├── Amlaki.Api/             # REST Controllers, Middleware (RBAC, owner isolation), BackgroundJobs
│       │   ├── Controllers/
│       │   ├── Middleware/
│       │   └── BackgroundJobs/
│       ├── Amlaki.Application/     # Business logic services, DTOs, interfaces
│       │   ├── DTOs/
│       │   ├── Interfaces/
│       │   └── Services/
│       ├── Amlaki.Domain/          # Core entities & enums (13 schema entities)
│       │   ├── Entities/
│       │   └── Enums/
│       └── Amlaki.Infrastructure/  # EF Core / Npgsql DbContext, repositories, file storage
│           ├── Persistence/
│           ├── Repositories/
│           └── Storage/
│
└── database/                       # Tier 3: Data Tier (PostgreSQL)
    ├── init/                       # Docker PostgreSQL entrypoint scripts
    ├── migrations/                 # Versioned SQL schema migrations
    └── seeds/                      # Development seed data scripts
```
