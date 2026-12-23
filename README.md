http://localhost:5173# StudyAI

StudyAI is a study assistant web app with a Flask backend and a React (Vite) frontend.

## Features

- Local demo login mode (Firebase authentication is not yet configured)
- <!-- Add your core features here, e.g. document upload, AI-generated notes, quizzes -->

## Tech Stack

- **Backend:** Python, Flask
- **Frontend:** React, Vite
- **Auth:** Local demo mode; Firebase planned

## Project Structure
## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- Windows, macOS, or Linux

cd frontend
npm install
npm run dev                  # Runs on http://localhost:5173
Tell me your actual endpoints, features, and requirements file contents, and I'll fill in the placeholders. If you'd like, I can also save this as a file you can download.
Firebase is not configured yet. Until it is, the app runs in local demo mode and no real accounts are used.

<!-- When Firebase is added, list the required keys, e.g. a .env file with VITE_FIREBASE_API_KEY and related settings. -->

API Overview

Method 	Endpoint 	Description
GET 	/api/health 	Health check
<!-- Add the remaining endpoints here -->

Roadmap

☐ Configure Firebase authentication
☐ <!-- Add remaining plann
Build a complete, responsive, next-generation web application called "StudyAI" — an AI-powered study companion that transforms uploaded study materials into structured summaries, interactive flashcards, automated quizzes, personalized study schedules, and visual performance analytics.

### 1. 3D Animated Login & Sign-In Screen (Entry Gate)
The app must open on a stunning, full-screen 3D animated Login / Sign-Up page. The main StudyAI website only unlocks and opens after the user completes sign-in (or creates an account).

- **3D Visual Background & Aesthetic:**
  - Deep midnight-to-indigo gradient background (`#0B1020` to `#1E1B4B`) with subtle glowing ambient orbs (indigo, violet, cyan) that drift smoothly.
  - Include an interactive 3D animated centerpiece (using pure CSS 3D transforms + mouse-move parallax, or Canvas/Three.js): e.g., floating translucent 3D geometric cards/books/atoms representing AI learning, flashcards, and charts rotating gently in 3D space.
  - Add smooth floating particle effects and depth parallax that subtly respond to cursor movement.
- **Glassmorphic Login Card:**
  - Centered frosted-glass card (`backdrop-blur-xl`, subtle glowing border, soft elevation shadow) that tilts slightly in 3D on hover/mouse move.
  - Smooth animated tab switch between **"Sign In"** and **"Create Account"**.
  - Inputs with floating labels, icons, show/hide password toggle, and subtle focus glow: Full Name (Sign Up only), Email Address, and Password.
  - A **"Continue with Google"** demo button and a **"Try Demo Account"** quick-fill button for instant testing.
  - Form validation with clean inline error messages.
- **Transition into the App:**
  - On successful sign-in, play a brief, smooth animation (button loading spinner → checkmark → 3D zoom/fade-out transition) before revealing the main StudyAI workspace.
  - Save the signed-in user session (name, email, avatar initials) in `localStorage` so they stay logged in on refresh, and include a **Log Out** button in the sidebar/profile menu to return to the 3D login screen.

### 2. Main Application Design & Layout (After Sign-In)
- Clean, modern EdTech aesthetic with a light workspace (`#F8FAFC`) — plus a **Light / Dark mode toggle** in the top bar — crisp rounded cards with subtle borders/shadows, indigo/violet primary accent (`#4F46E5`), emerald green (`#10B981`) for mastery, and amber/rose for weak topics.
- Persistent collapsible left sidebar navigation with user profile badge (showing the logged-in user's name & initials) and tabs for:
  1. Dashboard
  2. Study Materials (Upload & AI Generator)
  3. Flashcards
  4. Quizzes & Assessments
  5. Study Schedule
  6. Analytics
- Top header bar showing the current page title, an exam countdown badge, light/dark toggle, and a quick "+ Upload Material" button.
- Smooth page transitions when switching between tabs.

### 3. Core Features & Pages

**A. Dashboard**
- Personalized greeting using the logged-in user's name (e.g., "Welcome back, Alex!").
- Summary KPI cards: Documents Uploaded, Average Quiz Score, Flashcards Mastered, and Days Until Next Exam.
- "Weak Topics to Review" panel highlighting topics scoring below 70% with a "Practice Now" button.
- Today's adaptive study tasks checklist and a mini recent score trend chart.

**B. Study Materials (Upload & AI Content Generation)**
- Drag-and-drop upload area accepting PDF, TXT, or pasted text/notes, plus a "Load Sample Material" button so users can test immediately.
- Use the Gemini API to process the content and generate:
  - A structured summary with key headings, bullet points, and highlighted definitions.
  - Interactive flashcards (Front: question/term, Back: concise answer/explanation) saved to the Flashcards tab.
  - A customizable quiz saved to the Quizzes tab.
- Show clean loading animations, structured JSON response parsing, and friendly error handling.

**C. Interactive Flashcards**
- Deck selector filtered by uploaded document or topic.
- 3D flip-card UI with smooth CSS 3D rotation, keyboard (Space/Arrow keys) and click support.
- Self-rating buttons ("Need Review", "Good", "Mastered") that track mastery progress and update the Dashboard/Analytics.

**D. Intelligent Quiz & Assessment System**
- Generate quizzes from any uploaded material with selectable formats: Multiple Choice, True/False, and Short Answer.
- Interactive quiz runner with progress bar, question navigation, and instant or end-of-quiz submission.
- Automatic grading that calculates the overall score, provides explanations for incorrect answers, and automatically tags weak topics for future scheduling and analytics.

**E. Personalized Study Schedule**
- Input form for upcoming examination dates and daily available study hours.
- "Generate Adaptive Plan" button that builds a day-by-day study schedule prioritizing uploaded materials, upcoming exam dates, and weak topics from quiz results.
- Interactive checklist to mark sessions complete and track consistency.

**F. Learning Analytics**
- Interactive charts (using Recharts or Chart.js) showing:
  - Quiz Score Trends over time (line chart).
  - Mastery by Topic / Learning Gaps (color-coded bar chart).
  - Study Time & Completion Rate.
- Actionable AI insight callouts summarizing average performance and recommending the next topic to revise.

### 4. Technical & Data Requirements
- Use React with Tailwind CSS, Lucide icons, and clean modular components.
- Keep all animations silky smooth (`framer-motion` or hardware-accelerated CSS 3D transforms) and fully responsive across desktop, tablet, and mobile.
- Persist the authenticated user session, uploaded materials, summaries, flashcards, quiz history, weak topics, and study schedules in `localStorage`.
- Pre-load realistic sample data on first visit so every chart, deck, quiz, and schedule looks rich and functional right after login, while still supporting live Gemini AI generation on new uploads.
- Isolate API/service calls in a separate service module so the app can easily connect to a Flask backend, Firebase Firestore, or Groq/Vertex AI endpoints later.




project name: STUDY AI 

GitHub:koushiky143
