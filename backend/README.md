# BFHL Backend API

Node.js / Express implementation of `POST /bfhl` for the SRM Full Stack Round 1
challenge.

## Run locally

```bash
cd backend
npm install
npm start
# → BFHL API listening on port 3000
```

Test it:

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"data":["A->B","A->C","B->D","C->E","E->F","X->Y","Y->Z","Z->X","P->Q","Q->R","G->H","G->H","G->I","hello","1->2","A->"]}'
```

## Deploy

Any Node host works. Recommended: **Render** or **Railway**.

### Render
1. Push this repo to GitHub.
2. New → **Web Service** → connect repo.
3. Root directory: `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. (Optional) Override identity via env vars: `USER_ID`, `EMAIL_ID`,
   `COLLEGE_ROLL_NUMBER`.

### Railway / Fly / Heroku
Same idea — point the service at `/backend` and run `npm start`. The server
reads `PORT` from env automatically.

## Endpoints

- `GET  /`     – Health/info
- `POST /bfhl` – Main endpoint. Body: `{ "data": string[] }`

CORS is fully open so the evaluator (and your hosted frontend) can call it
from any origin.
