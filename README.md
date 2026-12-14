# B in the Next Chapter!

A mobile-first PWA for a private friend group to log activities toward a
shared 1,000-point goal before 31 Dec 2026 — countdown, progress bar,
category breakdown, and a shared photo/video gallery, gated behind Google
Sign-In.

**Live app**: https://jiahian.github.io/b-in-the-next-chapter/

## Demo build (this branch)

The `demo` branch is a public, sign-in-free build for showing the app off:
**https://jiahian.github.io/b-in-the-next-chapter/demo/**

- `demo.js` swaps the Google Apps Script backend for an in-browser fake with
  the same request/response shapes, so `index.html` renders unchanged. The
  few demo hooks in `index.html` are all guarded by `DEMO_MODE`.
- No Google Sign-In and no calls to Apps Script, Drive or Telegram. Visitors
  are signed in as "You"; their posts, edits and deletes stay in their own
  browser, and **Reset demo** (profile page) restores the sample data.
- Sample people, posts and Unsplash photos only. The goal is scaled to 250
  points and the deadline rolls 60 days ahead so the countdown stays live.
- Deployed by `master`'s Pages workflow into `/demo/`; a push to `demo`
  triggers it via `.github/workflows/demo-trigger.yml`.
- Keep it current with `git merge master` on this branch.

### Telegram bot notifications

The real app also posts every new activity, plus group milestones and a
highlight of the week, to the friends' Telegram group. The live bot isn't
part of the public demo (it writes to a private chat and calls Gemini), so
here is what its messages look like:

![Telegram bot notification mockup](docs/images/telegram-bot-mockup.png)

*Mockup with sample names and photos, in the bot's real message format.*

## Local dev

```sh
npm run dev        # Express server, or:
python dev_server.py   # zero-dependency alternative
```

Both serve on `localhost:3000`. Neither has a real backend of its own —
create a gitignored `config.js` pointing at a deployed Apps Script backend
first (see [`docs/SETUP.md`](docs/SETUP.md)), or the app loads in a visible
"not connected" state.

## Docs

- [`docs/PRD.md`](docs/PRD.md) — what the app does and why (product spec).
- [`docs/SETUP.md`](docs/SETUP.md) — one-time backend setup (Sheet + Apps Script + OAuth + allowlist), hosting, and troubleshooting.
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — build history: what was decided, what shipped, known gaps.
- [`docs/BACKLOG.md`](docs/BACKLOG.md) — planned-but-unbuilt work (gamification + deferred notification enhancements).
- [`CLAUDE.md`](CLAUDE.md) — architecture notes and implementation gotchas, for anyone (human or AI) editing the code.
