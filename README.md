# B in the Next Chapter!

A mobile-first PWA for a private friend group to log activities toward a
shared 1,000-point goal before 31 Dec 2026 — countdown, progress bar,
category breakdown, and a shared photo/video gallery, gated behind Google
Sign-In.

**Live app**: https://jiahian.github.io/b-in-the-next-chapter/

**Try the demo**: https://jiahian.github.io/b-in-the-next-chapter/demo/
A public build with no sign-in, sample people and photos, and a fake
in-browser backend. Your posts and edits stay in your own browser, and
"Reset demo" on the profile page restores the sample data. Source: the
[`demo` branch](https://github.com/Jiahian/b-in-the-next-chapter/tree/demo).

### Telegram bot notifications

Every new activity, plus group milestones and a highlight of the week, is
posted to the friends' Telegram group by a bot. The live bot isn't part of
the public demo (it writes to a private chat), so here is what its messages
look like:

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
