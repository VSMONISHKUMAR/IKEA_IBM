# IBM IKEA Bangalore Team – Christmas Celebration 2026 🎄

**Spin, Celebrate & Spread Christmas Joy!**

A fully standalone, frontend-only React app (Vite). There is no backend, database or API:

- Participant names come from [`src/data/participants.json`](src/data/participants.json) (master list, never modified at runtime).
- Completion status is stored in the browser's `localStorage` under the key `ibm_ikea_christmas_2026_status`:

  ```json
  { "completedIds": [2, 5, 8], "history": [{ "id": 2, "completedAt": "2026-12-14T12:00:00.000Z" }] }
  ```

## Features

- Spinning wheel containing **only Pending** participants (every segment has its own colour, quartic ease-out deceleration, pointer at the top, unbiased `crypto.getRandomValues` winner selection, final rotation computed so the pointer lands on the selected segment).
- Winner popup with confetti and sound leading into two Christmas games. Being selected does *not* complete anyone; only the organizer's **DONE – NEXT PARTICIPANT** does.
- Dashboard: Total / Pending / Completed / Completion % (all computed live from JSON + localStorage).
- Pending and Completed lists with search, status badges and counts; participants list with All / Pending / Completed filter.
- Admin: Undo last completion, Reset all (with confirmation), Fullscreen, **Projector Mode** (large wheel, large SPIN button, large winner name; press `Esc` to leave).
- Corrupted / outdated localStorage is handled: invalid, duplicate and removed ids are dropped, and a broken value falls back to "everyone Pending".

## Christmas games (after the wheel picks a participant)

After SPIN the popup shows the participant's name and two options:

- **🎁 PICK A CHIT** – animated gift box → **OPEN YOUR CHIT** reveals exactly one of the 25 challenges (stored in [`src/data/chitChallenges.json`](src/data/chitChallenges.json), never listed in the UI). A chit is only drawn when the organizer clicks the button. Chits don't repeat until all 25 have been used, then the pool resets. Used chit ids are saved in `localStorage` (`ibm_ikea_christmas_2026_used_chits`).
- **🎅 SANTA FOR A DAY** – a festive card with the "If you were Santa for one day…" question.

Both games end with **DONE – NEXT PARTICIPANT**, the only way to mark the participant completed (same workflow for both). Navigation: *Back to Game Selection*, *Cancel Current Activity*, *Pick a Different Chit* and *Return to Wheel* – none of them completes anyone. The in-progress activity (participant, game, chit) is saved in `ibm_ikea_christmas_2026_activity`, so a refresh resumes where you were. **Reset All** also clears the chit history.

To change the challenges edit `chitChallenges.json` (`id`, `emoji`, `text`; ids must be unique).

## Project structure

```
src/
  components/  Header, Dashboard, Statistics, SpinWheel, WinnerModal, ChitGame, SantaGame,
               ActivityControls, PendingList, CompletedList, ProjectorMode,
               ResetConfirmModal, CelebrationModal, SnowEffect, ChristmasLights
  data/        participants.json, chitChallenges.json
  hooks/       useParticipants.js, useActivity.js
  utils/       storage.js, activityStorage.js, participants.js, chits.js, wheelUtils.js, sound.js
  App.jsx  main.jsx  styles.css
```

## Run locally

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # outputs dist/
npm run preview    # serves dist/ at http://127.0.0.1:4173
```

## Changing the participant list

Edit `src/data/participants.json` – each entry needs a unique numeric `id` and a unique `name`:

```json
[{ "id": 1, "name": "Employee 1" }, { "id": 2, "name": "Employee 2" }]
```

Duplicate ids / names are skipped (with a console warning). Never re-use an id for a different person: saved completions are matched by id.

## Deploy to GitHub Pages

`vite.config.js` uses `base: './'` (relative asset URLs), so the same build works at any repository path – no repo-name configuration needed. There is no router, so refreshing the page never hits a missing server route.

1. Create a GitHub repository and push this project to the `main` branch.
   Make sure `node_modules/` and `dist/` are **not** committed (add them to a `.gitignore`).
2. In the repository open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab). [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs `npm ci && npm run build` and publishes `dist/`.
4. After the workflow finishes, the site is live at `https://<your-user>.github.io/<repository-name>/`.

> Status data lives in each browser's localStorage, so it is per browser/device (and per site address). Use one machine (e.g. the presenter's laptop) for the event.

## Tech

React 19 · Vite 8 · lucide-react · canvas-confetti · Web Audio API sounds (no audio files).
