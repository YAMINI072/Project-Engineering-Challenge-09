# Study Sprint

## What It Is
Study Sprint is a web app to log and revisit focused learning sessions, including the topic, time spent, confidence, and a short note.

## The Problem It Solves
I kept finishing a study session with a vague feeling that I understood the material, then forgetting what I had actually covered when I returned to it later. Study Sprint keeps a lightweight history of each session so I can restart with context instead of guessing.

## What I Intentionally Excluded
- **User authentication:** this is a single-user MVP for my own learning log; adding accounts, sessions, and password recovery would introduce security and operational complexity before the core workflow is proven.
- **Social sharing and streaks:** these do not solve the immediate problem of remembering what I studied and would distract from the durable CRUD workflow.

## CRUD Design
The main entity is a **study session** with `topic`, `minutes`, `confidence`, `notes`, and `studied_at` fields. Create saves a new session, Read loads the history, Update corrects or enriches an earlier entry, and Delete removes an accidental or obsolete entry.

| Operation | Method | Route | Purpose |
|---|---|---|---|
| Create | POST | `/sessions` | Validate and save a study session |
| Read | GET | `/sessions` | Return all sessions, newest first |
| Update | PUT | `/sessions/:id` | Validate and edit one session |
| Delete | DELETE | `/sessions/:id` | Remove one session |
| Health | GET | `/health` | Verify deployment status |

## Tech Stack
The app uses an Express.js backend, SQLite via `better-sqlite3`, and a responsive vanilla HTML/CSS/JavaScript frontend. Render Blueprint configuration is included in `render.yaml`; the SQLite database is mounted on a persistent disk so data survives restarts.

## Run Locally
```bash
cd backend
npm install
npm test
npm start
```

Open `frontend/index.html` through a static server. For a deployed backend, update `frontend/config.js` with the public API URL before publishing the frontend.

## Deployment URLs
- Frontend: to be added after deployment
- Backend: to be added after deployment

## Assignment Demo
The demo covers Create, Read, Update, Delete, one route explanation, and the personal problem statement. The final video link is included in the pull request.

[View the Study Sprint CRUD demo video](https://drive.google.com/file/d/1bB4kYxYSeZ3yw6LGmv1SKRssYkM8Dvw6/view?usp=sharing)

## API Validation
The API rejects blank or too-short topics, non-integer or out-of-range minutes, invalid confidence scores, malformed IDs, and updates/deletes for missing records. The frontend exposes loading and error states rather than failing silently.

## License
This challenge implementation is provided for educational use.
