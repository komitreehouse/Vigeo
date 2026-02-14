# Vigeo - Confidence in Every Dollar and Decision

## Overview
Vigeo is a financial and career capital allocation platform designed for early-career women. It combines financial capital optimization with career capital investment planning to help users decide where to invest their money and their time (skills). This is for educational purposes only - no personalized financial advice.

## Architecture
- **Frontend**: React + Vite + TypeScript with Tailwind CSS and shadcn/ui components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: OpenAI via Replit AI Integrations (gpt-5.1 for chat)

## Key Features
1. **Onboarding Form** - 3-step form collecting financial and career data
2. **Financial Engine** - Deterministic logic-based engine (no AI) that calculates emergency fund status, debt priority, 5-year projection, and model allocation
3. **Career ROI Engine** - Deterministic logic-based engine (no AI) that generates 12-month skill roadmap, identifies missing skills, and projects salary increase
4. **Dashboard** - 3-tab view: Financial Summary, Career Roadmap, Capital Coach Chat
5. **AI Chat** - Educational chatbot for personal finance and career questions

## Project Structure
```
client/src/
  pages/
    onboarding.tsx      - 3-step onboarding form
    dashboard.tsx       - Main dashboard with tabs
  components/
    financial-summary.tsx - Financial results visualization with charts
    career-roadmap.tsx    - 12-month career plan display
    chat-interface.tsx    - AI chat with streaming responses

server/
  engines/
    financialEngine.ts  - Deterministic financial calculations
    careerEngine.ts     - Deterministic career ROI calculations
  routes.ts            - API endpoints
  storage.ts           - Database operations
  db.ts                - Database connection

shared/
  schema.ts            - Drizzle schemas and Zod validation
```

## API Routes
- `POST /api/onboarding` - Submit onboarding data, runs both engines, returns userId
- `GET /api/dashboard/:userId` - Get user + financial + career results
- `POST /api/chat` - Streaming AI chat (SSE)
- `POST /api/explain` - AI topic explanation (SSE)

## Database Tables
- `users` - Onboarding data (financial + career fields)
- `financial_results` - Output from financial engine
- `career_results` - Output from career engine
- `conversations` / `messages` - Chat storage (from integration)
