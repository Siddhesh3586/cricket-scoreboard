# CricketScore Pro — Cricket Scoreboard

**Har ball, hisaab pakka.**

A free ball-by-ball cricket scoreboard that runs entirely in the browser —
built for gully, tape-ball, T20 and ODI matches alike.

## Features

- Ball-by-ball scoring pad: 0, 1, 2, 3, 4, 6, wicket, wide and no-ball
  (extras add a run without counting as a legal ball)
- Live score, overs, current run rate, required run rate in a chase,
  projected total, boundaries, extras and balls remaining
- Two innings with automatic target setting and result calculation
  (win by wickets/runs, or a tie)
- 5 / 10 / 20 / 50 overs per side, editable team names
- This-over ball chips, full ball timeline, and an over-by-over runs chart
- Undo last ball, keyboard scoring (0–4, 6, W, D, N, U)
- Copyable match summary and saved-match history in `localStorage`
- Match state auto-saves in `localStorage` — refresh and the score stays

No server, no fake live feed: scoring is manual and stays on your device.

## Run locally

Open `index.html` in any browser. No build step, no dependencies.

## Tech

Plain HTML, CSS and vanilla JavaScript. Mobile-first, spring-easing motion,
`prefers-reduced-motion` respected.
