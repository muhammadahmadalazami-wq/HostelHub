# HostelHub — Owner Management Module

**Owner:** Member 3 (Owner, Admin & Integration)  
**Scope:** Frontend Owner Management Portal (`frontend/src/pages/owner/`, `components/owner/`, `layouts/OwnerLayout.jsx`, `hooks/useOwner*.js`, `services/ownerService.js`)  
**Geographic Market:** Islamabad and Rawalpindi, Pakistan

---

## 1. Module Purpose

The Owner Management Module gives hostel owners a dedicated, role-protected workspace to register, verify their identity, create private draft listings, submit completed hostels for admin approval, manage rooms and bed availability, and respond to student inquiries, physical visit requests, and messages.

> **Important MVP rule:** HostelHub handles **inquiries and physical visit requests only**. It does **not** process online payments, security deposits, or confirmed room bookings.

---

## 2. Features

| Area | Capabilities |
| --- | --- |
| Registration & Auth | Full name, unique email, phone (contact only), strong password + confirm, terms acceptance, no client-supplied `role`, password toggle, remember-me (`localStorage` vs `sessionStorage`), email verification, forgot/reset password |
| Dashboard | 9 database-backed summary cards (no fake metrics), recent inquiries, recent visits, listing status list, availability summary with `lastAvailabilityUpdate`, notifications with mark-read, retry on error |
| Profile | Read-only email/role/verification status; editable `fullName`, `phone`, `address` only |
| Verification | Separate from listing approval; 6 states (`NOT_SUBMITTED`, `PENDING`, `UNDER_REVIEW`, `VERIFIED`, `REJECTED`, `SUSPENDED`); private `FormData` upload (JPG/PNG/PDF, max 5 MB); rejection reason display & resubmission |
| Hostels & Drafts | Private incomplete drafts (only name required); strict validation on submit; boys/girls category; Islamabad/Rawalpindi; coordinates; 12 facilities; nearby universities & distances; rules & timings; categorized photo upload/delete (`HOSTEL`/`ROOM`/`FACILITY`); re-review notice on approved edits; active/inactive toggle |
| Rooms & Availability | Room types (`SINGLE`, `DOUBLE`, `TRIPLE`, `SHARED`), PKR rent, capacity validation (`0 <= availableBeds <= totalBeds`), active status, dedicated availability editor with `-`/`+` steppers, last update timestamp, availability update history table |
| Inquiries | Status tabs (`NEW`, `VIEWED`, `RESPONDED`, `CLOSED`), mark viewed, inline reply, close |
| Visit Requests | Status tabs (`PENDING`, `ACCEPTED`, `RESCHEDULED`, `COMPLETED`, `DECLINED`, `CANCELLED`), accept, decline, propose alternative date/time, mark completed (for review eligibility) |
| Messages | Conversation list & message thread via REST API; ready for Socket.IO realtime subscription in Phase 8 |

---

## 3. Page & Route Structure

All `/owner/*` routes are wrapped in `<ProtectedRoute allowedRoles={['OWNER']} redirectTo="/owner/login">` and `<OwnerLayout />`.

| Route | Page File | Purpose |
| --- | --- | --- |
| `/owner/register` | `pages/owner/OwnerRegister.jsx` | Public owner registration |
| `/owner/login` | `pages/owner/OwnerLogin.jsx` | Owner sign-in + forgot password + resend verification |
| `/verify-email` | `pages/owner/VerifyEmail.jsx` | Email verification token handler (`?token=...`) |
| `/reset-password` | `pages/owner/ResetPassword.jsx` | Password reset token handler (`?token=...`) |
| `/owner/dashboard` | `pages/owner/OwnerDashboard.jsx` | Live overview metrics & recent activity |
| `/owner/profile` | `pages/owner/OwnerProfile.jsx` | Contact info editing & read-only account status |
| `/owner/verification` | `pages/owner/OwnerVerification.jsx` | Private verification document submission & status |
| `/owner/hostels` | `pages/owner/ManageHostels.jsx` | Listing list, search, status tabs, draft submit, active toggle |
| `/owner/hostels/new` | `pages/owner/CreateHostel.jsx` | Create private draft or submit complete hostel |
| `/owner/hostels/:id/edit` | `pages/owner/EditHostel.jsx` | Continue draft, edit listing, upload/delete photos, resubmit |
| `/owner/rooms` | `pages/owner/ManageRooms.jsx` | Room CRUD per hostel (`?hostelId=...`) |
| `/owner/availability` | `pages/owner/ManageAvailability.jsx` | Bed availability editor & update history (`?hostelId=...`) |
| `/owner/inquiries` | `pages/owner/OwnerInquiries.jsx` | Student inquiry inbox & responses |
| `/owner/visits` | `pages/owner/OwnerVisitRequests.jsx` | Physical visit request decisions |
| `/owner/messages` | `pages/owner/OwnerMessages.jsx` | Owner–student messaging thread |

---

## 4. Component, Hook & Service Architecture

- **Layout:** `layouts/OwnerLayout.jsx`
- **Owner Components:** `AuthShell.jsx`, `OwnerSidebar.jsx`, `OwnerNavbar.jsx`, `OwnerStats.jsx`, `OwnerStatusBadge.jsx`, `VerificationStatus.jsx`, `HostelForm.jsx`, `RoomForm.jsx`, `AvailabilityManager.jsx`, `InquiryCard.jsx`
- **Shared Components:** `Alert.jsx`, `ConfirmModal.jsx`, `EmptyState.jsx`, `LoadingSpinner.jsx`, `PasswordInput.jsx`, `ProtectedRoute.jsx`, `Skeleton.jsx`
- **Hooks:** `useOwnerDashboard.js`, `useOwnerHostels.js`, `useOwnerVerification.js`
- **Services:** `apiClient.js`, `authService.js`, `ownerService.js`
- **Utilities:** `statusHelpers.js`, `permissionHelpers.js`, `formatters.js`, `hostelConstants.js`

---

## 5. Status Workflows

```mermaid
flowchart LR
    Draft["DRAFT (Private)"] -->|"Submit (strict validation)"| Pending["PENDING"]
    Pending --> Review["UNDER_REVIEW"]
    Review -->|"Admin Approves"| Approved["APPROVED (Public if active)"]
    Review -->|"Admin Rejects + Reason"| Rejected["REJECTED"]
    Rejected -->|"Owner Corrects & Resubmits"| Pending
    Approved -->|"Owner Toggles"| Inactive["INACTIVE"]
    Approved -->|"Admin Suspends + Reason"| Suspended["SUSPENDED"]
```

Owner verification uses a **separate** lifecycle (`NOT_SUBMITTED` → `PENDING` → `UNDER_REVIEW` → `VERIFIED` / `REJECTED` / `SUSPENDED`). An approved owner does **not** automatically get every listing approved.

---

## 6. API Dependencies (Member 2 Backend Contract)

- **Auth:** `POST /api/owner/register`, `POST /api/owner/login`, `GET /api/auth/me`, `POST /api/auth/verify-email`, `POST /api/auth/resend-verification`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `POST /api/auth/logout`
- **Dashboard & Account:** `GET /api/owner/dashboard`, `GET /api/owner/profile`, `PUT /api/owner/profile`, `GET /api/owner/verification`, `POST /api/owner/verification`, `GET /api/notifications`, `PATCH /api/notifications/:id/read`
- **Hostels & Photos:** `GET /api/owner/hostels`, `GET /api/owner/hostels/:id`, `POST /api/owner/hostels`, `PUT /api/owner/hostels/:id`, `POST /api/owner/hostels/:id/submit`, `PATCH /api/owner/hostels/:id/active`, `POST /api/owner/hostels/:id/photos`, `DELETE /api/owner/hostels/:id/photos/:photoId`, `GET /api/facilities`, `GET /api/universities`
- **Rooms & Availability:** `GET /api/owner/hostels/:id/rooms`, `POST /api/owner/hostels/:id/rooms`, `PUT /api/owner/rooms/:id`, `PATCH /api/owner/rooms/:id/availability`, `GET /api/owner/hostels/:id/availability-history`
- **Interactions:** `GET /api/owner/inquiries`, `PATCH /api/owner/inquiries/:id`, `GET /api/owner/visits`, `PATCH /api/owner/visits/:id`, `GET /api/owner/conversations`, `GET /api/owner/conversations/:id/messages`, `POST /api/owner/conversations/:id/messages`

---

## 7. Authentication, Permissions & Security

- Client-side `ProtectedRoute` is for UX only; Member 2's backend **must** verify JWT/session, `OWNER` role, `ACTIVE` status, and object ownership (`hostel.owner_id === req.user.id`).
- `ownerService.register` never sends a `role` field.
- `ownerService.updateProfile` sends only `fullName`, `phone`, `address`.
- `ownerService.createHostel` and `updateHostel` strip `ownerId`, `status`, and `approvalStatus`.
- Verification documents are never rendered via public URLs.

---

## 8. Error Handling

Handled centrally in `apiClient.js` (timeout, network unavailable, 400/401/403/404/409/422/429/500) plus page-level inline validation, `Alert` banners, retry buttons, and `EmptyState` views.

---

## 9. Setup & Testing

```powershell
cd frontend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev      # Dev server on http://localhost:5173
npm.cmd test         # Run Vitest + React Testing Library suite
npm.cmd run build    # Production build
```

*(Use `npm.cmd` on Windows PowerShell if `npm.ps1` is blocked by execution policy.)*

---

## 10. Known Limitations

- Member 2's backend REST API, PostgreSQL/Prisma database, private storage, and email service are not yet pushed to the repository, so live end-to-end API testing is pending.
- Realtime Socket.IO subscription in `OwnerMessages.jsx` is ready for Phase 8 connection once Member 2 deploys the Socket.IO server.
- Interactive map pin picker can be added once a map provider key (OSM/Google Maps) is agreed upon; numeric latitude/longitude fields are supported now.
