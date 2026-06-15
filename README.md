# AI Resume ATS Analyzer

An AI-powered Full Stack Application that analyzes resumes against job descriptions, calculates an ATS (Applicant Tracking System) compatibility score, identifies missing keywords, provides improvement suggestions, and generates detailed AI feedback using Groq LLM APIs.

## Project Overview

The ATS Analyzer helps job seekers understand how well their resume matches a specific job description.

## Features

- Upload Resume (PDF/DOCX)
- Extract Resume Content
- Input Job Description
- ATS Score Calculation
- Keyword Matching Analysis
- Missing Skills Detection
- AI-Powered Resume Feedback
- Resume Improvement Suggestions
- Section-wise Analysis
- Download Analysis Report
- User Authentication
- Analysis History Dashboard

## Tech Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- Axios

### Backend

- Node.js
- Express.js
- JWT Authentication
- Multer (File Uploads)

### AI Layer

- Groq API
- Llama 3.3 70B / DeepSeek R1

### Database

- MongoDB
- Mongoose

### Resume Parsing

- pdf-parse
- mammoth (DOCX Parser)

## System Architecture

```
                ┌─────────────────────┐
                │     React Frontend  │
                └──────────┬──────────┘
                           │
                    HTTPS API Calls
                           │
                           ▼
                ┌─────────────────────┐
                │    Express Server   │
                └──────────┬──────────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         ▼                 ▼                 ▼

 ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
 │ Resume Parser│  │ ATS Engine   │  │ Auth Service │
 └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
        │                 │                 │
        ▼                 ▼                 ▼

  PDF/DOCX Text     Keyword Matching     JWT Tokens
   Extraction       Skill Extraction

        │
        ▼

 ┌──────────────────────┐
 │     Groq API         │
 │ (Llama 3 / DeepSeek) │
 └──────────┬───────────┘
            │
            ▼

   AI Feedback Generation

            │
            ▼

 ┌──────────────────────┐
 │      MongoDB         │
 └──────────────────────┘
```

## Application Flow

```
User Uploads Resume
          │
          ▼
Resume Text Extraction
          │
          ▼
Job Description Input
          │
          ▼
Keyword Extraction
          │
          ▼
ATS Score Calculation
          │
          ▼
Send Resume + JD to Groq
          │
          ▼
Generate AI Feedback
          │
          ▼
Store Analysis in MongoDB
          │
          ▼
Display Detailed Report
```

## Folder Structure

```
ATS-Analyzer/
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── assets/
│   │
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   │   ├── atsService.js
│   │   ├── groqService.js
│   │   └── parserService.js
│   │
│   ├── models/
│   ├── uploads/
│   ├── config/
│   └── server.js
│
├── docs/
│   └── architecture.md
│
├── .env
├── README.md
└── package.json
```

## ATS Scoring Logic

### Score Distribution

| Criteria | Weight |
|----------|--------|
| Skill Match | 40% |
| Keyword Match | 25% |
| Experience Match | 15% |
| Education Match | 10% |
| Resume Formatting | 10% |

### Formula

```
ATS Score =
(Skill Score × 0.40)
+ (Keyword Score × 0.25)
+ (Experience Score × 0.15)
+ (Education Score × 0.10)
+ (Formatting Score × 0.10)
```

Final score is normalized to: **0 - 100**

## Groq Integration

### Example Prompt

```
You are an expert ATS recruiter.

Analyze the following resume against the job description.

Return:
1. ATS Score
2. Strengths
3. Weaknesses
4. Missing Keywords
5. Missing Skills
6. Resume Improvement Suggestions
7. Section-wise Feedback

Resume:
{resume_text}

Job Description:
{job_description}
```

### API Example

```javascript
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const response = await groq.chat.completions.create({
  model: "llama-3.3-70b-versatile",
  messages: [
    {
      role: "user",
      content: prompt
    }
  ]
});
```

## Database Schema

### User

```javascript
{
  name: String,
  email: String,
  password: String
}
```

### Analysis

```javascript
{
  userId: ObjectId,
  resumeName: String,
  atsScore: Number,
  strengths: [String],
  weaknesses: [String],
  missingKeywords: [String],
  suggestions: [String],
  createdAt: Date
}
```

## Future Enhancements

- Resume Builder
- AI Resume Rewriter
- LinkedIn Profile Analysis
- Cover Letter Generator
- Interview Question Generator
- Multi-language Resume Support
- Resume Ranking Among Candidates
- Recruiter Dashboard
- Resume Version Comparison

## API Endpoints

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`

### Resume Analysis

- `POST /api/resume/upload`
- `POST /api/resume/analyze`
- `GET  /api/resume/history`
- `GET  /api/resume/report/:id`

## Environment Variables

```env
PORT=5000

MONGO_URI=

JWT_SECRET=

GROQ_API_KEY=
```

## Sample Output

```json
{
  "atsScore": 82,
  "strengths": [
    "Strong Java Skills",
    "Good Project Experience"
  ],
  "weaknesses": [
    "Missing AWS Experience"
  ],
  "missingKeywords": [
    "Docker",
    "Kubernetes"
  ],
  "suggestions": [
    "Add cloud deployment projects",
    "Include measurable achievements"
  ]
}
```
