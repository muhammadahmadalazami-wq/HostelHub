# HostelHub

**Student Hostel Discovery Platform** for Islamabad and Rawalpindi, Pakistan.

HostelHub helps students find approved hostels near their university or campus, compare rooms, rent and facilities, save favourites, message owners, and request a physical visit. Hostel owners can register, verify themselves, publish listings after admin approval, and manage rooms, availability and inquiries. Admins verify owners, approve each listing separately, and moderate reviews and reports.

> **Important scope rule:** HostelHub is an inquiry and visit-request platform only. It does **not** process online payments, rent collection, security deposits, or confirmed room bookings. A visit request is not a reservation.

## Status

Planning / design phase. The complete system flowcharts are in [`docs/HostelHub_Complete_Flowcharts.pdf`](docs/HostelHub_Complete_Flowcharts.pdf).

## Users and Roles

| Role | What they do |
| --- | --- |
| Student | Register/login, search and filter approved hostels, view photos/rooms/rent/rules, save favourites, send inquiries/messages, request a physical visit, track responses, review after a completed visit |
| Hostel Owner | Register/login, submit verification documents, create draft listings, add rooms/beds/rent/facilities/photos, submit for approval, update availability, respond to inquiries and visit requests |
| Admin | Verify owner accounts, approve/reject each hostel listing separately, manage users, universities/campuses and facilities, moderate reviews, handle reports and complaints |

## Core Workflows

1. **Student discovery** — Choose city (Islamabad / Rawalpindi), university/campus, then filter by rent range, facilities, room type, hostel category, available beds, distance and minimum quality rating. Only approved, active listings appear. Availability must show when it was last updated.
2. **Owner listing** — Owner verification and listing approval are two separate checks. Incomplete listings can be saved as drafts; public publication requires admin approval of that listing.
3. **Admin approval** — An approved owner does not automatically mean every hostel they submit is approved. Each listing has its own approval status.
4. **Inquiry and visit** — Student sends an inquiry/message or requests a visit date/time. Owner can accept, reject, or suggest another time. After a completed visit, the student may submit a review.
5. **Search and filters** — Filters are optional and combinable. Quality rating and facility availability are different (e.g. Wi-Fi can be available while its quality is rated separately). Sort by rent, rating, distance or updated date.

## Planned Tech Stack

- **Frontend:** React + Tailwind CSS (responsive)
- **Backend:** Node.js + Express REST API
- **Database:** PostgreSQL + Prisma
- **Auth:** Email and password, with role-based permissions (store only secure password hashes)
- **Realtime:** Socket.IO for messages and notifications
- **Services:** Map provider for campus locations, image storage for hostel photos (private storage for owner verification documents), email + in-app notifications
- **Ops:** HTTPS, backups, monitoring, audit logs

The team may substitute services, but must preserve the separation between interface, API, business rules and persistent data.

## Core Data Entities

`users`, `student_profiles`, `owner_profiles`, `owner_documents`, `hostels`, `hostel_photos`, `room_types`, `facilities`, `hostel_facilities`, `universities`, `campuses`, `hostel_universities` (distance to campus), `inquiries`, `visit_requests`, `conversations`, `messages`, `favorites`, `reviews`, `reports`.

Key rules:

- Use UUID primary keys, foreign keys, timestamps, indexes and constraints.
- `users.email` must be unique.
- Keep owner verification status separate from hostel approval status.
- Store rent at room/bed level where possible; hostel-level `rent_min` / `rent_max` are for summary display.
- Owner verification documents stay private — never expose document paths through public listing APIs.
- Reviews require a valid completed visit or another defined verification process.

## Team Collaboration Rules

This is a team project. Every team member works with their own Muse agent, and this repository is the single shared source of truth.

- Read this README and the flowchart PDF before starting any task.
- Work only on your assigned part; do not change other members' files without asking.
- Do not invent features that are not in this README or the flowcharts — ask the team first.
- Never commit passwords, API keys, tokens or personal data.
- One person (Muhammad) coordinates and does the final merge.
- When you finish a task, report: what was built, what was tested, what is left.

### Team

- **Muhammad Ahmad** — coordinator, final check and merge
- Team members and their assigned parts will be added here.

## Roadmap

- [ ] Finalize project structure and assign team parts
- [ ] Database schema (Prisma) from the entity map
- [ ] Authentication with roles (Student / Owner / Admin)
- [ ] Student search, filters and hostel detail pages
- [ ] Owner dashboard: drafts, rooms, photos, submit for approval
- [ ] Admin dashboard: owner verification, listing approval, moderation
- [ ] Inquiries, messaging and visit requests
- [ ] Reviews, reports and notifications
- [ ] Testing, deployment with HTTPS, backups and monitoring
