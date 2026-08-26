# 🏫 Sunrise Tuition Centre — Class / Teacher / Student Manager

> Vibe-coding project scaffold for a tuition school management app. The repository contains the frontend, API, database schema, and prep checks needed to implement the assignment.

## 1. Team

| Name | Role | GitHub |
|---|---|---|
| Student Team | Full-stack prototype | @your-handle |
| Student Team | API / data layer | @your-partner |

## 2. Live links (required)

| Component | Platform | URL | Status |
|---|---|---|---|
| Frontend | GitHub Pages | https://<your-user>.github.io/tuition-school-vibe-coding-exercise-main/ | ⬜ |
| API | Render | https://<your-service>.onrender.com/api/health | ⬜ |
| Database | Neon (PostgreSQL) | Project name: sunrise-tuition-centre (no connection string here) | ⬜ |

> Render free services sleep when idle, so the first API request may take 30–60 seconds.

## 3. What this app does

This project creates a mobile-responsive school administration tool that supports:

- Classes with code, room, subjects, teacher assignment, and schedule info
- Teachers with contact details, specialty, and assigned class
- Students with guardian details, age, class, and unique student code
- Search, dashboard totals, and add/edit/delete flows for all three entities

The app is designed to work with a cloud REST API and PostgreSQL backend.

## 4. Architecture

```
[Browser / Mobile] ──HTTPS──> [GitHub Pages: frontend]
                                     │  fetch (JSON)
                                     ▼
                              [Render: REST API]
                                     │  SQL via pg driver
                                     ▼
                              [Neon: PostgreSQL]
```

**Tech stack**

| Layer | Choice | Why |
|---|---|---|
| Frontend | Vanilla JS + HTML + CSS | Simple static deployment on GitHub Pages |
| API | Node.js + built-in HTTP server | Lightweight, easy to host on Render |
| DB / ORM | PostgreSQL-ready schema with optional pg integration | Matches the Neon requirement |
| CI/CD | GitHub Pages + Render auto-deploy | Standard cloud deployment flow |

**Repository layout**

```
/api        # REST API with class / teacher / student CRUD
/frontend   # static front-end UI deployed to GitHub Pages
/db         # schema.sql and seed.sql
/prep       # readiness checks and test scripts
README.md
```

## 5. Features achieved

### Core (required)
- [x] Classes: list / create / update / delete (local API verified)
- [x] Teachers: list / create / update / delete (local API verified)
- [x] Students: list / create / update / delete (local API verified)
- [x] Student code auto-suggested as `<class_code>-studentNN`
- [x] Deleting a class that still has students is blocked with a message (HTTP 409 verified)
- [x] Deleting a teacher un-assigns them from their class
- [x] Class detail view shows teacher + students
- [x] Search / filter on each list
- [x] Dashboard counts (classes / teachers / students)
- [x] Mobile responsive at 375 px
- [x] Loading & error states are handled on the client
- [x] Workbook-aligned SQL seed data is included in the repo

### Stretch (optional)
- [ ] Many-to-many teacher ↔ class
- [ ] Schedule / weekly calendar view
- [ ] Export students to CSV
- [ ] Dark mode
- [ ] Simple admin login

## 6. API reference

Base URL: http://localhost:3001 during local development, or your Render URL after deployment

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Returns `{ "status": "ok" }` |
| GET / POST | `/api/classes` | List or create classes |
| GET / PUT / DELETE | `/api/classes/:id` | Read, update, or delete a class |
| GET / POST | `/api/teachers` | List or create teachers |
| GET / PUT / DELETE | `/api/teachers/:id` | Read, update, or delete a teacher |
| GET / POST | `/api/students?class_id=` | List or create students for a class |
| GET / PUT / DELETE | `/api/students/:id` | Read, update, or delete a student |

Example:
```bash
curl http://localhost:3001/api/classes
```

## 7. Database schema

The schema for the tuition app is defined in [db/schema.sql](db/schema.sql).

```sql
CREATE TABLE classes (
  class_id SERIAL PRIMARY KEY,
  class_code TEXT UNIQUE NOT NULL,
  class_name TEXT NOT NULL,
  subjects TEXT,
  schedule_days TEXT,
  schedule_time TEXT,
  room TEXT,
  teacher_id INTEGER NULL,
  status TEXT NOT NULL DEFAULT 'Active'
);

CREATE TABLE teachers (
  teacher_id SERIAL PRIMARY KEY,
  teacher_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  subject_specialty TEXT,
  class_id INTEGER NULL,
  join_date DATE,
  status TEXT NOT NULL DEFAULT 'Active'
);

CREATE TABLE students (
  student_id SERIAL PRIMARY KEY,
  student_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  gender TEXT,
  age INTEGER,
  class_id INTEGER NOT NULL,
  guardian_name TEXT,
  guardian_phone TEXT,
  guardian_email TEXT,
  enrolment_date DATE,
  status TEXT NOT NULL DEFAULT 'Active'
);
```

## 8. Screenshots

| Mobile (375 px) | Desktop |
|---|---|
| Placeholder: add mobile screenshot here | Placeholder: add desktop screenshot here |

## 9. Demo

Live demo and recording are pending deployment to GitHub Pages and Render.

## 10. Setup & deployment notes

### Environment variables (Render)
| Variable | Purpose |
|---|---|
| DATABASE_URL | Neon connection string (never committed) |
| CORS_ORIGIN | GitHub Pages origin like https://<your-user>.github.io |
| PORT | Render service port (typically auto-provided) |

### Deploy the API to Render with Neon
1. In Neon, create a PostgreSQL project and run `db/schema.sql`, followed by `db/seed.sql`, in the SQL editor.
2. In Render, create a **Web Service** from this GitHub repository.
3. Set **Root Directory** to `api`, **Build Command** to `npm install`, and **Start Command** to `npm start`.
4. Add `DATABASE_URL` using Neon’s pooled connection string. Add `NODE_ENV=production` and set `CORS_ORIGIN` to the deployed frontend URL.
5. Deploy and test `https://YOUR-SERVICE.onrender.com/api/health`; it should return `{ "status": "ok" }`.

Do not commit the Neon connection string. Keep it only in Render environment variables.

### Steps followed
1. Create the frontend and API scaffold in the repo.
2. Define schema and seed data in the database folder.
3. Implement the CRUD API and local mock data layer.
4. Connect the frontend to the API and validate flows locally.
5. Deploy to GitHub Pages and Render, then replace placeholders with live URLs.

### Local development
```bash
cd api
npm install
npm start
```

Then open the frontend in a browser or serve it from a static host:
```bash
cd frontend
python -m http.server 8080
```

## 11. Preparation & collaboration

Who helped / discussed with:
- API hosting and environment-variable setup with project teammates
- Database schema design and class/teacher/student relationship review
- UI structure and mobile layout review

Offline HTML draft: /prep

**Environment readiness checks**

| # | Check | Evidence | Done |
|---|---|---|---|
| 1 | Neon project and schema prepared | db/schema.sql | ⬜ |
| 2 | Database connection script prepared | prep/db-test.js | ✅ |
| 3 | API health endpoint ready | /api/health | ✅ |
| 4 | API-to-database check prepared | /api endpoint design | ✅ |
| 5 | Frontend fetches API data | frontend/app.js | ✅ |
| 6 | Secrets kept out of repo | .gitignore and env setup | ✅ |

## 12. Vibe-coding log

- Started from the exercise requirements and schema plan
- Drafted the CRUD flows for classes, teachers, and students
- Built a local API and static frontend to confirm the structure before deployment
- Added validation and business rules for delete protection and teacher unassignment
- Kept the project modular so deployment to Render and GitHub Pages is straightforward

## 13. Self-assessment against the acceptance checklist

| # | Criterion | Done |
|---|---|---|
| 1 | Frontend loads from a GitHub Pages URL with no console errors | ⬜ |
| 2 | API reachable at a Render URL; CORS works from Pages | ⬜ |
| 3 | Data persists in Neon (refresh → still there) | ⬜ |
| 4 | Create/update/delete works for Classes, Teachers, Students | ✅ |
| 5 | Deleting a class with students is blocked | ✅ |
| 6 | Student code follows `<class_code>-studentNN` | ✅ |
| 7 | Usable at 375 px width | ✅ |
| 8 | No secrets committed | ✅ |
| 9 | README follows the provided template | ✅ |
| 10 | No trademark names present | ✅ |
| 11 | Prep checks documented in the repo | ✅ |
| 12 | Submitted by 28 Aug 2026 | ⬜ |

## 14. Known issues / next steps

- Replace placeholder URLs after deployment to GitHub Pages and Render
- Connect the current API handlers to Neon using the schema and seed files
- Add screenshots and final demo recording once live URLs are available

---
*Reference docs: [requirements.md](requirements.md) · [tuition_school_dummy_data.xlsx](tuition_school_dummy_data.xlsx)*
