# Start the Flask API + SPA server on http://127.0.0.1:5000
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" backend/app.py
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" -m pytest backend/tests/test_studyai.py -v
Copy backend/.env.example to backend/.env and set:
GROQ_API_KEY and GROQ_MODEL to switch from the deterministic local extractive engine to live Groq LLM generation.
FIREBASE_PROJECT_ID and FIREBASE_API_KEY to switch off Local Mode automatically (see firestore.rules for cloud security rules).
Overvi
student signs in, uploads material, studies it, practises, and then gets a plan shaped by the results. Quiz and review results feed the next round of practice.

[Diagram: Results feed the next round of practice (learning loop)]

- Study material
- Quiz and flashcards
- Grade on server
- Update weak topics
- Plan and schedule
- Revise due topics
- Study material → Quiz and flashcards
- Quiz and flashcards → Grade on server
- Grade on server → Update weak topics
- Update weak topics → Plan and schedule
- Plan and schedule → Revise due topics
- Revise due topics → Study material

Sign-in

1. The student opens the login page and registers, signs in or chooses the demo account.
2. With Firebase configured, Firebase Auth issues the token. In Local Mode, the backend checks the password hash and issues its own signed token.
3. The frontend sends the token with each request, and the backend rejects missing or invalid ones.

Upload and processing

1. The student uploads a PDF, DOCX or TXT file.
2. The backend validates the file and extracts its text.
3. The text is split into overlapping chunks and saved under the user’s account.

AI generation

1. The student asks for a summary, quiz, flashcards or a tutor answer.
2. The backend builds a versioned prompt, with the document text marked off as data.
3. The Groq provider returns a reply, which is validated. Bad JSON gets one repair retry.
4. The result is shown, or a clear error is returned.

Quiz and adaptation

1. The student picks adaptive or exam-pattern mode and answers the questions.
2. The server grades the answers.
3. The result is saved to history, weak-topic scores are updated and later difficulty adjusts.

Revision and planning

- Flashcards: the student reviews due cards, and SM-2 sets each next review date.
- Planner: the student enters subjects, exam dates and difficulty. A rule-based scheduler builds the plan and reschedules it when needed.
- Progress: analytics, streaks and XP reflect activity, and reports can be exported.

Demo script for the evaluator

1. Sign in with the demo account.
2. Show a material and its summary, then open a source passage.
3. Take a short quiz and show the history and weak topics.
4. Review a flashcard, then show the planner and analytics.
5. Finish on the About AI page and explain the checks on AI output.

Steps that generate new AI content need a Groq API key.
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