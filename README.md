# Turnaround Time

A text-based, screen-reader-friendly game about running an Everest expedition company. Plain HTML and JavaScript, with no build step.

## Saves

The game saves after every step, in two places in the player's browser: localStorage and IndexedDB (`turnaround-time`). Players can also save a company to a file from Company records or the season report, and bring it back with Restore a save on the start screen.

**Rules for anyone changing the game**

- Old saves must always load. Give new fields a fallback, and convert old data in `TT.upgrade()`.
- Never rename the `tt:` keys, the `tt:index` key or the `turnaround-time` database.
- After changing any script, raise the `?v=` number on every script tag in `index.html`.

## Files

`js/` loads in this order: core, people, engine, push, story, more, health, seasons, routes, sagas, recover, self, letters, letterbox, moments, night, ui.

- `core` dates, places, weather and the random number generator
- `people` clients, staff and their conversations
- `engine` the year, money, days and camps
- `push` the summit push, hour by hour
- `story` deaths, decisions, events and the season report
- `more`, `seasons`, `routes`, `health` extra events, kinds of year, treks, Lhotse and illness
- `sagas`, `recover` long staff stories
- `self` what happens when the player is ill or hurt
- `letters`, `letterbox`, `moments` letters, and the moments they refer to
- `night` the long summit night on Everest: weather shapes, radio reports, the Balcony and South Summit, the way down, the debrief. It changes a push only when `S.push.nt` exists, so older saves and Lhotse keep the plain rules in `push`
- `ui` every screen, saving and How to play

`tests/` holds the simulation and browser tests.
