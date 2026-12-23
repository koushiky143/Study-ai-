# Start the Flask API + SPA server on http://127.0.0.1:5000
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" backend/app.py
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" -m pytest backend/tests/test_studyai.py -v
Copy backend/.env.example to backend/.env and set:
GROQ_API_KEY and GROQ_MODEL to switch from the deterministic local extractive engine to live Groq LLM generation.
FIREBASE_PROJECT_ID and FIREBASE_API_KEY to switch off Local Mode automatically (see firestore.rules for cloud security rules).
Overview

StudyAI is a React single-page app talking to a Flask REST API. The API holds the learning logic, calls Groq for AI generation and stores data in Cloud Firestore, or in a local JSON store when Firebase is not configured.

[Diagram: The Flask API sits between the app and every service (system architecture)]

- React app 路 Pages, charts, voice, Axios client
- Flask REST API 路 Auth, rate limits, routes
- Learning engines 路 Quiz, SM-2, scheduler
- AI layer 路 Groq, validated replies
- Data store 路 Firestore or local JSON
- React app 鈫� Flask REST API
- Flask REST API 鈫� Learning engines, AI layer, Data store

Components

| Layer | Technology | Responsibility |
| Frontend | React, Vite, Tailwind, Recharts | Pages, charts, voice input and output through Web Speech |
| API client | Axios (api.js) | Sends tokens and refreshes them |
| Middleware | Flask (middleware/) | Authentication, rate limiting, uniform errors |
| Routes | Flask blueprints (routes/) | REST endpoints |
| AI layer | AIProvider, GroqProvider, Pydantic | 13 versioned prompt templates, validation, one repair retry |
| Learning engines | Python services | Extraction, chunking, weak topics, SM-2, quizzes, scheduling, analytics, gamification |
| Data | Firestore or local_store.py | Persistence and cascade deletion |

Data and identity modes

|  | Cloud mode | Local Mode |
| Sign-in | Firebase Auth | Email and password, hashed with PBKDF2 |
| Token | Firebase ID token | JWT signed with HS256 |
| Storage | Cloud Firestore | backend/logs/local_db.json |
| Intended use | Real deployment | Development and demo |

Local Mode switches off automatically when Firebase keys are added.

Security

- Protected routes require a bearer token and check that the user owns the data.
- Firestore rules (firestore.rules) apply to direct database access in cloud mode.
- Uploaded text is wrapped in document_context markers to reduce prompt injection.
- Requests are rate limited, and secrets live in .env files and the service account key, which must not be committed.

Deployment

In development the frontend runs on localhost:5173 and the API on localhost:5000. The frontend also proxies /api to the API, and /api/health reports status. These addresses work only on the machine running the servers. Public hosting is not set up yet.

Design decisions to defend

- Rules for scheduling and grading, AI for content: results are predictable and testable.
- Provider abstraction: the AI vendor can change without rewriting routes.
- Server-side grading: the browser cannot set its own score.
- Local Mode: the app can be demonstrated without cloud credentials.

Limits

A single JSON file is not suited to many simultaneous users. AI features depend on Groq being configured and reachable.