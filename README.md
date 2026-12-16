# ToolNest

**Every digital task, made simple.**

ToolNest is a free online tools platform targeting a worldwide audience with fast, privacy-focused utilities for PDF files, images, documents, and everyday digital tasks.

## Tech Stack

### Frontend (`client/`)
- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- Lucide React icons
- Next.js Image optimization & `next/font` (`Plus Jakarta Sans` + `Inter`)
- ESLint

### Backend (`server/`)
- Node.js + Express.js
- MongoDB Atlas + Mongoose
- Helmet, CORS, dotenv
- Nodemon (development)

## Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Environment Setup
Copy the example environment files and fill in your values:

- **Server (`server/.env`)**:
  ```env
  PORT=5000
  MONGODB_URI=your_mongodb_atlas_connection_string
  CLIENT_URL=http://localhost:3000
  NODE_ENV=development
  ```
- **Client (`client/.env.local`)**:
  ```env
  NEXT_PUBLIC_API_URL=http://localhost:5000/api
  NEXT_PUBLIC_SITE_URL=http://localhost:3000
  ```

> **Note:** The frontend homepage works even if `MONGODB_URI` is not yet configured.

### 3. Run in Development
Start both the Next.js frontend and Express backend concurrently:
```bash
npm run dev
```
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- Health Check: http://localhost:5000/api/health

### Available Scripts
- `npm run install:all` – Install root, client, and server dependencies
- `npm run dev` – Run client and server concurrently
- `npm run dev:client` – Run only the Next.js frontend
- `npm run dev:server` – Run only the Express backend
- `npm run build` – Build the Next.js production bundle
- `npm run lint` – Run ESLint on the frontend
