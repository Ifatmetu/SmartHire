# SmartHire

SmartHire is a job marketplace for job seekers, recruiters, and administrators. The project includes a Next.js client and an Express API backed by MongoDB.

## Requirements

- Node.js 20.19 or newer
- MongoDB connection strings for the client and API

## Setup

Install dependencies for both services:

```bash
npm install
npm --prefix SmartHire-server install
```

Create local environment files (do not commit them):

- Client: `.env.local` with `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_MONGODB_URI`, and `GEMINI_API_KEY`. Copy `GEMINI_API_KEY` and `GEMINI_MODEL` from `.env.example`; keep the key server-only and restart Next.js after setting it.
- API: `SmartHire-server/.env` with `MONGODB_URI`.
- For authenticated client-to-API writes, set the same `SMART_HIRE_API_SECRET` in both services. Configure `SMART_HIRE_API_URL` in the client when the API is not at `http://localhost:5000`.

The AI Assistant sends conversation messages to Google's Gemini API through an authenticated Next.js route. Users may attach a PDF CV up to 5 MB for review; the PDF is sent to Gemini but not saved in MongoDB, while the chat text and reply are stored in the owner-scoped `aiAssistantConversations` collection. Seeker job-matching requests include current published job listings from MongoDB; drafts and recruiter-only data are not shared. The Gemini key is never sent to the browser. The route requires a signed-in user, validates and limits messages, and applies a per-user request limit using MongoDB. Configure a rotated key from [Google AI Studio](https://aistudio.google.com/apikey) in `.env.local`; do not commit it or paste it into source code.

To prepare 50 validated demo job listings for a recruiter, set `DEMO_RECRUITER_EMAIL` and run `npm run seed:demo-jobs` for a dry run. Add `-- --apply` to insert them. Remote MongoDB targets also require `--allow-remote-dev`; only use this after confirming the configured database is for development or testing. The script is idempotent and tags its records with `demoSeedBatch`.

Start both services:

```bash
npm run dev
```

The client runs on the Next.js development port and the API defaults to port 5000. Use `npm run dev:client` or `npm run dev:server` to start one service.

## Validation

```bash
npm run lint
npm run typecheck
npm test
```
