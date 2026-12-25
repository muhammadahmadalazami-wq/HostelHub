# HostelHub — System Integration & Demonstration Guide

**Owner:** Member 3 (Owner, Admin & Integration)  
**Purpose:** Single integration reference connecting **Member 1 (Student Frontend)**, **Member 2 (Backend & PostgreSQL/Prisma)**, and **Member 3 (Owner & Admin Frontend)**.

---

## 1. Current Repository Status

| Team Member | Module | Repository Status |
| --- | --- | --- |
| **Member 1** | Student Discovery & Interactions Frontend | Not yet pushed to `origin` |
| **Member 2** | Node.js + Express + Prisma + PostgreSQL Backend | Not yet pushed to `origin` |
| **Member 3** | Owner & Admin Frontend, Services, Tests, Docs | **Complete locally on `feature/owner-admin`** (50/50 tests passing, production build passing) |

---

## 2. Layered Architecture

```mermaid
flowchart TD
    M1["Member 1: Student Pages"] --> API["Shared apiClient.js (VITE_API_BASE_URL)"]
    M3O["Member 3: Owner Pages & Hooks"] --> API
    M3A["Member 3: Admin Pages & Hooks"] --> API
    API -->|"HTTPS JSON + Bearer JWT / Credentials"| BE["Member 2: Express REST API"]
    BE --> MW["Auth, RBAC, Ownership & Validation Middleware"]
    MW --> SVC["Business Logic & Audit Logger"]
    SVC --> DB["Prisma ORM -> PostgreSQL"]
    SVC --> PRIV["Private Storage (owner_documents)"]
    SVC --> PUB["Public Storage (hostel_photos)"]
    SVC --> MAIL["Email Service (verification & alerts)"]
```

---

## 3. Standard API Response Envelope

All backend endpoints must return a consistent JSON structure:

**Success:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

**Error:**
```json
{
  "success": false,
  "message": "A clear, user-safe error message",
  "code": "OPTIONAL_MACHINE_CODE",
  "errors": [{ "field": "email", "message": "Invalid email format" }]
}
```

Machine error codes recognized by the frontend:
- `EMAIL_NOT_VERIFIED` (shows resend verification action on `OwnerLogin`)
- `ACCOUNT_SUSPENDED` (shows suspension message)

---

## 4. Required Database Entities (Member 2 Prisma Handoff)

Use UUID primary keys, foreign keys, timestamps, indexes, and composite unique constraints:

1. `users` (`email` unique, `password_hash`, `role`: `STUDENT`/`OWNER`/`ADMIN`, `status`: `ACTIVE`/`PENDING_VERIFICATION`/`SUSPENDED`/`DISABLED`, `email_verified_at`)
2. `student_profiles` (`user_id` PK+FK)
3. `owner_profiles` (`user_id` PK+FK, `verification_status`, `rejection_reason`, `verified_at`, `verified_by`, `address`)
4. `owner_documents` (private storage key — **never public**, `owner_id`, `document_type`, `file_name`, `status`, `submitted_at`, `reviewed_at`)
5. `hostels` (`owner_id` FK -> `users`, `name`, `description`, `category`: `BOYS`/`GIRLS`, `city`: Islamabad/Rawalpindi, `area`, `address`, `latitude`, `longitude`, `contact_phone`, `rules`, `timings`, `status`, `rejection_reason`, `is_active`, `rent_min`, `rent_max`, `last_availability_update`)
6. `hostel_photos` (`hostel_id`, `image_path`, `category`: `HOSTEL`/`ROOM`/`FACILITY`)
7. `room_types` (`hostel_id`, `type`: `SINGLE`/`DOUBLE`/`TRIPLE`/`SHARED`, `monthly_rent`, `total_beds`, `available_beds`, `facilities`, `description`, `is_available`)
8. `facilities` & `hostel_facilities` (composite unique `(hostel_id, facility_id)`)
9. `universities`, `campuses`, `hostel_universities` (composite unique `(hostel_id, campus_id)`, `distance_km`)
10. `inquiries` (`student_id`, `hostel_id`, `message`, `response_message`, `status`)
11. `visit_requests` (`student_id`, `hostel_id`, `preferred_date`, `preferred_time`, `proposed_date`, `proposed_time`, `message`, `response_note`, `status`)
12. `conversations` & `messages`
13. `favorites` (`student_id`, `hostel_id`)
14. `reviews` (linked to completed visit eligibility, overall + facility quality ratings, moderation status)
15. `reports` (`reporter_id`, `target_type`, `target_id`, `category`, `reason`, `status`, `resolution_note`)
16. `availability_updates` (`room_id`, `previous_available_beds`, `new_available_beds`, `note`, `created_at`)
17. `admin_audit_logs` (`admin_id`, `action`, `target_type`, `target_id`, `previous_status`, `new_status`, `reason`, `created_at` — immutable)
18. `notifications` (`user_id`, `title`, `body`, `is_read`, `created_at`)

---

## 5. Integrating Member 1's Student Frontend

1. Keep Member 1's pages inside `frontend/src/pages/student/` and `frontend/src/components/student/`.
2. Reuse the shared `frontend/src/services/apiClient.js`, `authService.js`, `context/AuthContext.jsx`, and `components/common/ProtectedRoute.jsx`.
3. Add Member 1's public/student routes in `frontend/src/App.jsx` (replacing or enhancing `/` with Student Discovery while preserving links to `/owner/login` and `/admin/login`).
4. Never expose `DRAFT`, `PENDING`, `UNDER_REVIEW`, `REJECTED`, `SUSPENDED`, or `INACTIVE` hostels in student search results — Member 2 must filter `status = 'APPROVED' AND is_active = true`.

---

## 6. Security Integration Checklist (Verify Server-Side)

- [ ] Passwords hashed with bcrypt/argon2 (never returned in API responses)
- [ ] `POST /api/owner/register` always assigns role `OWNER` (ignores client role)
- [ ] No public admin registration endpoint exists
- [ ] Owner endpoints verify `hostel.owner_id === req.user.id` and `room.hostel.owner_id === req.user.id`
- [ ] Admin endpoints verify `req.user.role === 'ADMIN'` and `req.user.status === 'ACTIVE'`
- [ ] `GET /api/admin/verifications/:id/documents/:docId` checks `ADMIN` role and streams from private storage (no public folder)
- [ ] Rate limiting applied to login, register, forgot-password, and upload endpoints
- [ ] CORS configured for the exact frontend origin (`http://localhost:5173` in dev)
- [ ] File uploads validated by MIME type, extension, and size (≤ 5 MB)
- [ ] Prisma parameterized queries prevent SQL injection; React escapes XSS output
- [ ] Suspended users receive HTTP `403` with `code: 'ACCOUNT_SUSPENDED'`

---

## 7. End-to-End Integration Test Matrix (Workflows A–D)

Execute these once Member 1 & Member 2 push their modules:

| Workflow | Steps | Expected Result |
| --- | --- | --- |
| **A — Owner** | Register → Verify email → Login → Dashboard → Submit verification → Create draft → Edit & upload photos → Submit → Wait for approval → Add rooms → Update availability → Reply to inquiry → Manage visit | Full lifecycle persists in PostgreSQL; draft stays private until approved |
| **B — Admin** | Admin login → Dashboard KPIs → Review pending owner doc (private blob) → Approve/reject with reason → Inspect hostel → Approve/reject with reason → Moderate review → Resolve report → View audit log | Every decision persists and writes immutable `admin_audit_logs` record |
| **C — Student ↔ Owner** | Student searches approved hostels → Opens details → Sends inquiry → Owner replies → Student requests visit → Owner accepts or reschedules → Mark completed | Both roles see synchronized statuses; no payments/bookings involved |
| **D — Security** | Student hits `/owner/dashboard` → Owner hits `/admin/dashboard` → Owner A edits Owner B's hostel → Draft/rejected/suspended hostel queried in public search → Unauthenticated doc fetch | All unauthorized requests rejected with `401`/`403`; non-approved hostels never returned |

---

## 8. Running the Frontend Locally

```powershell
cd frontend
Copy-Item .env.example .env
# Set VITE_API_BASE_URL to Member 2's running Express API (default: http://localhost:5000/api)
npm.cmd install
npm.cmd run dev
```

To verify tests and production build:
```powershell
npm.cmd test
npm.cmd run build
```

---

## 9. Git Collaboration Rules

- Assigned branch: `feature/owner-admin`
- Never force-push over teammates' branches.
- Never commit `.env` files, `node_modules/`, or private verification documents (protected by `.gitignore`).
- Note: `origin` currently only has `main`; coordinate with Muhammad Ahmad whether to create `develop` before opening PRs.

---

## 10. Viva / Project Demonstration Guide

1. **Architecture Explanation (2 min):** Show the layered flow (Pages → Components → Hooks → Services → Express → Prisma → PostgreSQL) and emphasize that frontend route guards are UX only — real RBAC lives on the server.
2. **Owner Workflow Demo (3 min):** Register/login → Dashboard (live DB stats) → Save incomplete hostel as private draft → Edit & add photos → Submit for approval → Manage rooms (`0 ≤ available ≤ total`) & availability timestamp → Reply to inquiry → Reschedule physical visit (explain: not an online booking).
3. **Admin Workflow Demo (3 min):** Restricted admin login (no public signup, `sessionStorage` only) → Dashboard KPIs → Verification queue private document preview → Separate hostel listing moderation with mandatory rejection reason → Report resolution → Read-only immutable audit log.
4. **Security & QA (2 min):** Highlight no hardcoded metrics, private documents, stripped client roles/statuses, mandatory moderation reasons, and show `docs/testing-report.md` test results.
