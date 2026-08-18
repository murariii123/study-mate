# StudyMate AI

A beginner-friendly but resume-worthy AI-powered study planner built with **Next.js, TypeScript, TailwindCSS, Recharts, and Gemini API**.

This project is intentionally not over-complex. It is mainly a full-stack-style web app with AI features added through an API call.

## Features

- Create study plans from subjects, topics, exam date, and daily available hours
- AI-generated day-wise study schedule using Gemini API
- Safe rule-based fallback if no Gemini API key is added
- Mark tasks as Pending, Completed, or Skipped
- Progress dashboard with subject-wise chart
- Reschedule pending tasks
- AI topic helper: summary, checklist, and quiz
- Browser localStorage persistence

## Tech Stack

- Next.js 14
- React
- TypeScript
- TailwindCSS
- Recharts
- Gemini API
- localStorage

## How to Run

```bash
npm install
npm run dev
```

Open:

```bash
http://localhost:3000
```

## Optional Gemini Setup

The app works even without Gemini API because it has a rule-based fallback.

To use Gemini:

1. Create `.env.local`
2. Add:

```bash
GEMINI_API_KEY=your_api_key_here
```

3. Restart the dev server.

## Project Structure

```text
src/
  app/
    api/
      generate-plan/
      reschedule/
      topic-helper/
    create-plan/
    plans/
  components/
  lib/
  types/
```

## Resume Bullet Example

```text
StudyMate AI – AI-Powered Personalized Study Planner | GitHub | Demo
Next.js, TypeScript, TailwindCSS, Gemini API, Recharts

- Built a personalized study planning platform that generates day-wise schedules based on subjects, topics, exam dates, and daily available hours.
- Integrated Gemini API to create adaptive study plans, topic summaries, revision checklists, and quiz questions.
- Implemented task completion tracking, rescheduling of pending topics, and subject-wise progress analytics using Recharts.
- Designed a responsive dashboard with local persistence, clean UI components, and API route based AI workflows.
```

## Suggested Improvements

For a stronger resume version, add these later:

- Login/signup using NextAuth
- MongoDB instead of localStorage
- Save multiple users' plans
- Calendar view
- Reminder emails
- PDF export of study plan
