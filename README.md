# TicTacToe Online (React + Vite + Tailwind)

Ready-to-deploy project for your online TicTacToe with 3-move sliding rule.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Storage backends
- **Default (LocalStorage):** works on one device/tab for quick testing.
- **Firebase Realtime Database:** enable real online play across devices:
  1. Create a Firebase project → add *Realtime Database* (test mode).
  2. Copy config to `.env` (see `.env.example`), set `VITE_USE_FIREBASE=true`.
  3. On Vercel/Netlify: add the same env vars in project settings.

## Deploy
- **Vercel:** Import the repo → Framework = Vite → Build command `vite build` → Output `dist`.
- **Netlify:** Build `npm run build` → Publish directory `dist`.

Enjoy! 🎮
