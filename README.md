# MoodPal MVP

A runnable starter project for a desktop-pet style mood check-in app.

Flow:

1. The pet fetches a guided topic from the backend.
2. The user records a short video answer in the React frontend.
3. The Node.js backend uploads the video to the Python AI service.
4. The AI service returns a sentiment score, label, confidence, and simple video features.
5. The Node.js backend generates pet feedback and recommended tasks.
6. The result is saved to MongoDB and shown on the frontend.

## Important note

This MVP is **fully runnable**, but the Python inference service currently uses a **lightweight heuristic video scorer** so the pipeline can run end-to-end without a heavy model. It is designed so you can later replace `ai-service-python/app/services/inference_service.py` with your real model.

---

## Project structure

```text
moodpal-mvp/
├── backend-node/
├── ai-service-python/
├── frontend-react/
└── docker-compose.yml
```

---

## 1) Start MongoDB

### Option A: Docker Compose
From the project root:

```bash
docker compose up -d
```

This starts MongoDB on `mongodb://localhost:27017`.

### Option B: Your own local MongoDB
If you already have MongoDB running locally, skip Docker.

---

## 2) Start the Python AI service

```bash
cd ai-service-python
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Health check:

```bash
curl http://localhost:8000/health
```

---

## 3) Start the Node.js backend

```bash
cd backend-node
cp .env.example .env
npm install
npm run seed
npm run dev
```

Backend health check:

```bash
curl http://localhost:5001/api/health
```

---

## 4) Start the React frontend

```bash
cd frontend-react
cp .env.example .env
npm install
npm run dev
```

Open the URL shown by Vite, usually:

- `http://localhost:5173`

---

## Default ports

- Frontend: `5173`
- Backend: `5001`
- Python AI service: `8000`
- MongoDB: `27017`

---

## Demo user

The seed script creates this user:

- `user_001`
- name: `Demo User`

---

## Main APIs

### Get next topic
`GET /api/topics/next?userId=user_001&sessionId=<sessionId>`

### Create session
`POST /api/sessions`

Body:

```json
{
  "userId": "user_001"
}
```

### Analyze a recorded video
`POST /api/analyze`

Form fields:

- `video`
- `userId`
- `sessionId`
- `topicId`
- `topicText`
- `turnIndex`

### Get session history
`GET /api/sessions/:sessionId/results`

### End session
`PATCH /api/sessions/:sessionId/end`

---

## What to replace later with your real AI

You can keep the whole frontend and backend, and only replace the Python logic here:

- `ai-service-python/app/services/inference_service.py`

That file currently:
- saves the uploaded video
- samples video frames
- computes brightness / motion / duration
- generates a score from those values

Later, you can replace that part with:
- video feature extraction
- audio extraction
- speech-to-text
- multimodal sentiment model
- real score mapping

---

## Troubleshooting

### The browser cannot record video
Use a secure local origin and allow camera + microphone permissions.

### `npm install` or `pip install` fails
Make sure your machine has:
- Node.js 18+
- Python 3.10+ recommended
- Docker Desktop if using the included MongoDB compose file

### MongoDB connection error
Check `.env` in `backend-node`:

```env
MONGODB_URI=mongodb://localhost:27017/moodpal
```

### The AI service is not reachable
Check the backend `.env`:

```env
AI_SERVICE_URL=http://localhost:8000
```

---

## Suggested next upgrades

1. Replace heuristic inference with your real model
2. Add transcript text or speech-to-text
3. Add login and user history dashboard
4. Add a desktop pet animation layer
5. Add reward points and pet growth
