# BriefReady

Turns one vague client request into an editable draft brief that separates what is
Confirmed, Unclear and Missing. Built for HackTheFuture Hackathon, Round 2.
Team davuthmohammadali.250046.

## Features
- Home page with an animated example and sample requests
- Chat-style input, findings with quotes, editable brief, checklist and client questions
- Corrected output: the brief plus the client's typed answers, with open points listed.
  It is assembled in the browser, with no extra AI call. Copy or download it.

## Run locally
    pip install -r requirements.txt
    export ADAPTION_API_KEY=your-key      # never commit it
    uvicorn main:app --reload
Open http://127.0.0.1:8000

Tests: `python -m unittest tests.test_analyzer`

## Deploy on Render
New > Web Service > this repository.
Build: `pip install -r requirements.txt`
Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`
Environment: `ADAPTION_API_KEY`, `ADAPTION_MODEL=gemma-4-26b-a4b-it`, `PYTHON_VERSION=3.12.8`

## Architecture
React page -> FastAPI (`main.py`) -> Adaption Responses API -> validation (`analyzer.py`) -> page

Main decisions:
- Every Confirmed or Unclear quote must exist in the request (whole words; case, spacing
  and curly quotes ignored). Otherwise the item is shown as Missing with a warning.
- The brief and checklist are built by code from verified Confirmed findings only.
- A vague word on its own can never be Confirmed.
- Rules (not the AI) move mentioned-but-unsettled items to Unclear and add common gaps such as
  payment method and sign-off.
- The built front end (`static/app.js`) is committed, so hosting needs Python only.
  To rebuild: `npx esbuild frontend/App.jsx --bundle --minify --jsx=automatic --define:process.env.NODE_ENV='"production"' --outfile=static/app.js`
  (needs `react`, `react-dom` and `react-icons`).

## Models, libraries and services
- Adaption AI, model `gemma-4-26b-a4b-it` (Python SDK `adaption`)
- FastAPI, Uvicorn, Pydantic, React, Lucide icons (via `react-icons`), esbuild
- Hosting: Render
- No datasets, templates or database

## AI assistance disclosure
The application code, tests and this README were generated with Claude (Anthropic)
during the Round 2 build window and reviewed by the team.

## Privacy and security
The API key stays on the server. The app does not log or store request text. The text is
sent to Adaption for analysis and is subject to Adaption's data policy.

## Known limitations
- A quote check proves the phrase exists, not that the AI read it correctly. Labels and
  questions need human review.
- One request at a time; edits are kept in the browser tab only.
- Rate limit is per IP and held in memory.
- Free hosting sleeps when idle, so the first visit is slow.
