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

## App screens

```
Log In / Sign Up  ->  My Dogs  ->  Care Logs
```

### 1. Log In / Sign Up (`mobile/screens/AuthScreen.js`)

The first screen shown when you are logged out.

- Enter an email and a password of at least 8 characters.
- Tap **Create an account** to switch to sign-up, or **I already have an account**
  to switch back.
- Signing up logs you in automatically.
- A pop-up explains problems, such as a wrong password or an email that is
  already registered.
- Your login token is stored securely on the device, so you stay signed in when
  you reopen the app.

### 2. My Dogs (`mobile/screens/DogsScreen.js`)

The home screen, listing only your own dogs.

- Enter a name and an optional breed, then tap **Add Dog**.
- Each dog in the list has three actions:
  - **Logs** opens that dog's care history.
  - **Edit** fills the form with the dog's details. Change them and tap
    **Save Changes**.
  - **Delete** asks you to confirm, then removes the dog and its logs.
- **Log Out** at the bottom returns you to the login screen.

### 3. Care Logs (`mobile/screens/LogsScreen.js`)

The daily care history for one dog.

- Optionally type a note, such as "half a cup of kibble".
- Tap **+ food**, **+ water**, **+ walk**, **+ potty**, **+ sleep**, **+ meds** or
  **+ symptom** to save an entry right away.
- Entries are listed newest first, with their note, date and time.
- **Delete** removes an entry immediately, without asking to confirm.
- **Back** returns to My Dogs.

If your session expires, the app returns you to the login screen the next time
it contacts the server.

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
