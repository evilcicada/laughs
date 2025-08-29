# Laushs Health (single-folder app)

Laushs is a full-stack health chat app where patients can sign up, provide biodata, and chat with nurses, doctors, surgeons, counsellors, and an AI assistant.

- Single folder deploy: everything under `lag/`
- Backend: Node.js, Express, MongoDB (Mongoose)
- Auth: JWT (cookies), bcrypt
- Realtime: socket.io
- UI: vanilla HTML/CSS/JS, responsive, dark theme

## Quick start

1. Copy `.env.example` to `.env` and update values:

```
MONGO_URI=mongodb://127.0.0.1:27017/laushs
PORT=3000
JWT_SECRET=change-me
OPENAI_API_KEY= # optional
```

2. Install and run:

```bash
cd lag
npm install
npm run dev
```

3. Open `http://localhost:3000`

## Roles
- Usernames `nurse`, `doctor`, `surgeon`, `counsellor` are auto-assigned those roles.
- Any other username becomes `patient`.

## Notes
- AI endpoint uses `OPENAI_API_KEY` and model `gpt-4o-mini`. If unset, a friendly fallback message is returned.
- Chat rooms: `general`, `nurse`, `doctor`, `surgeon`, `counsellor`, `ai`.

## Single-folder structure
```
lag/
  server.js
  public/
    index.html
    styles.css
    main.js
  src/
    models/
      User.js
      Message.js
    middleware/
      auth.js
    routes/
      auth.js
      chat.js
      ai.js
  package.json
```

## License
MIT


