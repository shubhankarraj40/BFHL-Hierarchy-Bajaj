# SRM Full Stack Round 1 — BFHL

Full-stack solution for the `POST /bfhl` hierarchy challenge.

- **Backend** — Node.js + Express in [`/backend`](./backend). Exposes `POST /bfhl`
  with permissive CORS. All processing rules from the spec
  (validation, duplicate edges, diamond first-parent-wins, cycle detection,
  depth, summary, lexicographic tiebreakers) live in
  [`backend/utils/parser.js`](./backend/utils/parser.js).
- **Frontend** — Vite + React + TypeScript + Tailwind. The same parser is
  mirrored in [`src/lib/bfhl.ts`](./src/lib/bfhl.ts) so the UI works in the
  preview without a backend, but you can point it at any hosted API URL.

## Identity

```
user_id            shubhankar_raj_03122205
email_id           rajshubhankar606@gmail.com
college_roll_number 355
```

Override on the backend with `USER_ID`, `EMAIL_ID`, `COLLEGE_ROLL_NUMBER`
environment variables.

## Run the backend locally

```bash
cd backend
npm install
npm start
# POST http://localhost:3000/bfhl
```

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D","C->E","E->F","X->Y","Y->Z","Z->X","P->Q","Q->R","G->H","G->H","G->I","hello","1->2","A->"]}'
```

## Run the frontend locally

```bash
npm install
npm run dev
```

Then enter your hosted API base URL in the **API base URL** field on the page
(e.g. `https://your-app.onrender.com`). Leave it blank to use the in-browser
parser.

To bake the URL into the build, set `VITE_API_URL` before `npm run build`.

## Deploy

### Backend → Render (recommended)

1. Push this repo to GitHub.
2. Render → **New → Web Service** → connect repo.
3. **Root directory**: `backend`
4. **Build command**: `npm install`
5. **Start command**: `npm start`
6. Deploy. Your endpoint is `https://<service>.onrender.com/bfhl`.

Railway, Fly.io, Heroku, and Vercel (via `backend/index.js` as a Node server
or wrapped as a serverless function) all work the same way.

### Frontend → Vercel / Netlify / Lovable

Standard Vite app. Set `VITE_API_URL=https://<your-backend>` before build, or
just type the URL into the page at runtime.

## Tests

```bash
npx vitest run
```

13 tests cover the spec example plus edge cases (self-loops, multi-char
nodes, diamond, lexicographic tiebreak, whitespace).
