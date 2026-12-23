# Start the Flask API + SPA server on http://127.0.0.1:5000
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" backend/app.py
& "$env:LOCALAPPDATA\Programs\Python\Python314\python.exe" -m pytest backend/tests/test_studyai.py -v