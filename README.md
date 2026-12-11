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

- Client: `.env.local` with `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `BETTER_AUTH_MONGODB_URI`.
- API: `SmartHire-server/.env` with `MONGODB_URI`.
- For authenticated client-to-API writes, set the same `SMART_HIRE_API_SECRET` in both services. Configure `SMART_HIRE_API_URL` in the client when the API is not at `http://localhost:5000`.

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
