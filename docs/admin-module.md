# HostelHub — Administration Module

**Owner:** Member 3 (Owner, Admin & Integration)  
**Scope:** Frontend Admin Console (`frontend/src/pages/admin/`, `components/admin/`, `layouts/AdminLayout.jsx`, `hooks/useAdmin*.js`, `services/adminService.js`)

---

## 1. Module Purpose

The Administration Module gives authorized HostelHub administrators tools to verify owner accounts, review and approve/reject/suspend each hostel listing separately, moderate flagged reviews, resolve user reports, manage user account statuses, maintain Islamabad/Rawalpindi university/campus/facility catalogs, configure operational policies, and inspect immutable audit logs.

---

## 2. Features

| Area | Capabilities |
| --- | --- |
| Restricted Login | No public admin registration; `ADMIN` role check; stores token in `sessionStorage` only (never `localStorage`); blocks suspended/non-admin accounts |
| Dashboard | 13 database-backed platform KPI cards (students, owners, verified owners, pending verifications, listing counts by status, inquiries, visits, pending reports, flagged reviews) + 5 recent activity feeds (no fake data) |
| Owner Verification Queue | Status tabs, authenticated blob preview modal for private documents (`URL.createObjectURL` + revoked on close), Approve / Reject / Request Info / Suspend (mandatory reason for negative actions) |
| Manage Owners | Search, verification & account status badges, listing count, controlled suspend/restore |
| Listing Moderation | Status queue + `ModerationPanel` showing details, address, phone, facilities, rooms/rent, photos; Approve / Reject / Suspend / Restore with mandatory reasons |
| Manage Hostels | Full search and status filter directory across Islamabad & Rawalpindi |
| Review Moderation | Filter by `FLAGGED`/`VISIBLE`/`HIDDEN`/`REMOVED`/`ALL`; Retain / Hide / Remove without fabricating verified-visit evidence |
| Report Management | Filter by `OPEN`/`UNDER_REVIEW`/`RESOLVED`/`DISMISSED`/`ALL`; requires documented resolution note before closing |
| User Management | Search, filter by role (`STUDENT`, `OWNER`, `ADMIN`), protects `ADMIN` accounts, controlled suspend/restore (**no hard deletion**) |
| Catalog Management | Manage Islamabad/Rawalpindi universities, campuses, and facilities (per Flowchart PDF Page 5 & README) |
| Audit Logs | Read-only immutable history: timestamp, admin identity, action, target, status transition, reason |
| Platform Settings | Toggle verification/re-review policies, max photos per hostel, support email (no secrets managed in UI) |

---

## 3. Page & Route Structure

All `/admin/*` routes are wrapped in `<ProtectedRoute allowedRoles={['ADMIN']} redirectTo="/admin/login">` and `<AdminLayout />`.

| Route | Page File | Purpose |
| --- | --- | --- |
| `/admin/login` | `pages/admin/AdminLogin.jsx` | Restricted admin sign-in (no signup link) |
| `/admin/dashboard` | `pages/admin/AdminDashboard.jsx` | Live platform metrics & activity feeds |
| `/admin/verifications` | `pages/admin/OwnerVerificationQueue.jsx` | Private owner verification queue & doc preview |
| `/admin/owners` | `pages/admin/ManageOwners.jsx` | Registered owners management |
| `/admin/moderation` | `pages/admin/ListingModeration.jsx` | Listing review queue & moderation panel |
| `/admin/hostels` | `pages/admin/ManageHostels.jsx` | Platform-wide hostel directory |
| `/admin/reviews` | `pages/admin/ManageReviews.jsx` | Flagged review moderation |
| `/admin/reports` | `pages/admin/ManageReports.jsx` | Report investigation & resolution |
| `/admin/users` | `pages/admin/AdminUsers.jsx` | User search, role filter, suspend/restore |
| `/admin/catalog` | `pages/admin/ManageCatalog.jsx` | Universities, campuses & facilities |
| `/admin/audit-logs` | `pages/admin/AdminAuditLogs.jsx` | Immutable administrative audit log |
| `/admin/settings` | `pages/admin/AdminSettings.jsx` | Operational policy configuration |

---

## 4. Component, Hook & Service Architecture

- **Layout:** `layouts/AdminLayout.jsx`
- **Admin Components:** `AdminSidebar.jsx`, `AdminNavbar.jsx`, `AdminStats.jsx`, `AdminDataTable.jsx`, `ApprovalActions.jsx`, `VerificationTable.jsx`, `ModerationPanel.jsx`, `ReportCard.jsx`
- **Hooks:** `useAdminDashboard.js`, `useAdminModeration.js`
- **Service:** `services/adminService.js`

---

## 5. API Dependencies (Member 2 Backend Contract)

- **Auth & Overview:** `POST /api/admin/login`, `GET /api/admin/dashboard`
- **Owners & Verifications:** `GET /api/admin/owners`, `GET /api/admin/verifications`, `GET /api/admin/verifications/:id/documents/:docId` (`blob`), `PATCH /api/admin/verifications/:id`
- **Hostels:** `GET /api/admin/hostels`, `GET /api/admin/hostels/:id`, `PATCH /api/admin/hostels/:id/approve`, `.../reject`, `.../suspend`, `.../restore`
- **Reviews & Reports:** `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id/moderate`, `GET /api/admin/reports`, `PATCH /api/admin/reports/:id`
- **Users, Logs & Settings:** `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`, `GET /api/admin/audit-logs`, `GET /api/admin/settings`, `PATCH /api/admin/settings`
- **Catalog:** `GET /api/universities`, `POST /api/admin/universities`, `POST /api/admin/universities/:id/campuses`, `DELETE /api/admin/universities/:id`, `GET /api/facilities`, `POST /api/admin/facilities`, `DELETE /api/admin/facilities/:id`

---

## 6. Security Rules

- **No public admin registration** exists in the UI or API contract. Admin accounts must be seeded/provisioned through an authorized server script.
- **Token storage:** `AuthContext.loginAdmin` forces `rememberMe: false` so admin tokens reside only in `sessionStorage`.
- **Private documents:** Accessed only via authenticated Axios blob requests; temporary object URLs are revoked on modal close and unmount.
- **Mandatory reasons:** `ApprovalActions` and `ReportCard` require a written reason before submitting reject, suspend, hide, remove, or close decisions so audit logs stay meaningful.
- **Backend enforcement:** Member 2's backend must verify `ADMIN` role, log `admin_id` + `previous_status` + `new_status` + `reason` + server timestamp into `admin_audit_logs`, and block ordinary users from modifying logs.

---

## 7. Known Limitations

- Member 2's backend endpoints and PostgreSQL/Prisma schema are not yet pushed to the repository; live end-to-end admin workflows and audit-log persistence are pending integration.
- No CSV/PDF export is included in the MVP; can be added after core integration if needed.
