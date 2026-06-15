# Architecture

## Overview

The ATS Resume Analyzer is a full-stack application that helps job seekers evaluate how well their resume matches a job description. It combines rule-based ATS scoring with AI-powered feedback from Groq's Llama 3.3 70B model.

## Components

### Frontend (React + Vite + Tailwind)

- **Authentication pages**: Login and Register with JWT token storage
- **Analyzer page**: 3-step flow — upload resume, paste job description, view results
- **History page**: List of past analyses with scores
- **Report page**: Detailed view of a single analysis with download option

### Backend (Node.js + Express)

- **Auth Service**: JWT-based registration and login with bcrypt password hashing
- **Resume Parser**: Extracts text from PDF (pdf-parse) and DOCX (mammoth) files
- **ATS Engine**: Calculates weighted compatibility score across 5 criteria
- **Groq Service**: Generates AI feedback (strengths, weaknesses, suggestions, section feedback)
- **MongoDB**: Stores users and analysis history

## Data Flow

1. User uploads resume → Multer saves file → Parser extracts text
2. User submits job description → ATS engine calculates score
3. Resume + JD + score breakdown sent to Groq → AI feedback generated
4. Full analysis saved to MongoDB → Report returned to frontend

## ATS Scoring

| Criteria | Weight |
|----------|--------|
| Skill Match | 40% |
| Keyword Match | 25% |
| Experience Match | 15% |
| Education Match | 10% |
| Resume Formatting | 10% |

## API Routes

- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Authenticate
- `POST /api/resume/upload` — Upload and parse resume
- `POST /api/resume/analyze` — Run ATS analysis
- `GET /api/resume/history` — List user's analyses
- `GET /api/resume/report/:id` — Get single analysis
- `GET /api/resume/report/:id/download` — Download JSON report
