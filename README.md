# DogTracker

A pet health tracking app: an Expo (React Native) mobile app backed by a FastAPI
and SQLite API with JWT-authenticated accounts, owner-restricted dog profiles and
care logs.

**Status:** Prototype.

## Project layout

| Folder     | Contents            |
|------------|---------------------|
| `backend/` | FastAPI + SQLite API |
| `mobile/`  | Expo app            |

## Run the backend

```bash
cd backend
python3.13 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create `backend/.env` containing `SECRET_KEY=<long random string>`, then:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --env-file .env
```

API docs are at http://localhost:8000/docs.

## Run the mobile app

Create `mobile/.env.local` containing `EXPO_PUBLIC_API_URL=<backend address>`, then:

```bash
cd mobile
npm install
npx expo start
```

## API

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Get a token |
| GET, POST | `/dogs` | List or add dogs |
| GET, PATCH, DELETE | `/dogs/{dog_id}` | View, edit or remove a dog |
| GET, POST | `/dogs/{dog_id}/logs` | List or add care logs |
| DELETE | `/dogs/{dog_id}/logs/{log_id}` | Remove a care log |

`GET /health` reports whether the server is up.

## Deploy on Render

- Root directory: `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Environment variable: `SECRET_KEY`

SQLite data is lost on redeploy unless `DATABASE_URL` points to persistent storage.

## Future plans

Daily check-ins, charts, reminders, condition tracking and vet reports.
