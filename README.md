# BTB Doodle

A small group scheduling app for trusted groups. Create a poll, share the link, collect yes / if-need-be / no availability, and view ranked results.

It was built for lightweight scheduling, not hostile public internet use. Anyone with a poll URL can view results and edit responses.

## Stack

- Backend: FastAPI, SQLAlchemy, SQLite
- Frontend: React, Vite, Tailwind
- Tooling: `uv`, `npm`, `pytest`, `vitest`

## Local Setup

```bash
cp .env.example .env
cd backend && uv sync --extra dev
cd ../frontend && npm install
cd ..
./run start
```

Open `http://127.0.0.1:5202`.

Useful commands:

```bash
./run status
./run logs
./run restart
./run stop
./run reset-db
```

## Development Checks

```bash
cd backend
uv run pytest
uv run ruff check .

cd ../frontend
npm test
npm run lint
npm run build
```

## Deployment Notes

`./run` can run the compiled frontend, backend, optional ngrok tunnels, and an optional user-level systemd service. Configure it with `.env`.

Common values to adapt:

```bash
DOODLE_HOST=127.0.0.1
DOODLE_BACKEND_PORT=8020
DOODLE_FRONTEND_PORT=5202
DOODLE_CORS_ORIGINS='["https://your-frontend.example"]'
VITE_API_BASE_URL=https://your-api.example
VITE_ALLOWED_HOSTS=your-frontend.example
DOODLE_USE_NGROK=0
```

For a restartable single-machine deployment:

```bash
./run install-service
./run status
```

## Prompt For Adapting Deployment

If you hand this repo to Claude or Codex, say something like:

> Adapt this app to my deployment target. Keep the app behavior intact. Update `.env.example`, `./run`, CORS, frontend API URL handling, and service/process management for my host. Do not commit local `.env`, SQLite data, logs, build output, virtualenvs, or node_modules. Run backend and frontend tests before finalizing.

## License

MIT
