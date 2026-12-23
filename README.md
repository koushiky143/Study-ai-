# Start the Flask API + SPA server on http://127.0.0.1:5000
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" backend/app.py
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" -m pytest backend/tests/test_studyai.py -v
Copy backend/.env.example to backend/.env and set:
GROQ_API_KEY and GROQ_MODEL to switch from the deterministic local extractive engine to live Groq LLM generation.
FIREBASE_PROJECT_ID and FIREBASE_API_KEY to switch off Local Mode automatically (see firestore.rules for cloud security rules).