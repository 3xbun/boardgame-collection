# Boardgame Collection

## Cloudflare Pages

Set these encrypted environment variables in the Cloudflare Pages project settings for the production deployment:

- `BGG_API_TOKEN`
- `NOCODB_API_TOKEN`

The `functions/` directory provides same-origin proxies for BGG and NocoDB. The local `.env.local` file is ignored and should never be committed.

## Features

- **Collection** (`/`) — BGG-backed boardgame library with tags, language and shelf badges, loan badge and in-app details modal (shelf, loan, recent plays).
- **Play log** (`/plays`) — every logged play (date, player count, player names, winner, notes, session), searchable and deletable. The `Played` counter on each game is updated alongside the log.
- **Picker** (`/picker`) — "what to play tonight": filter by player count, max playtime, tag and unplayed-only, then random pick.
- **Loans** (`/loans`) — who has which box, borrowed/due dates, overdue flag, return action, history.
- **Stats** (`/stats`) — plays by month, most played games, most frequent players, never-played list.
- **Game night** (`/session`) — start a session, tap games as they are played, get a summary when ending it. Plays are tagged with the session name.
- **QR labels** (`/labels`) — printable QR + shelf labels; scanning opens `/?game=<BGG_ID>` which opens that game's modal.
- **Admin** (`/admin`) — add from BGG, delete games, edit shelf location inline.
- **PWA** — manifest + service worker (`public/sw.js`) for offline shell and cached covers; data falls back to localStorage.
- UI languages: Thai (default), English, French, Japanese, Chinese.

## NocoDB schema (base `pxleh7p3llnfif4`)

- `Boardgames` — `mmvd47excbwbt2k` (existing fields + `Shelf` SingleLineText `cn4otilmeoj7dcf`)
- `Plays` — `mrz7p30dnttnxb9`: `GameID` (Number), `GameName`, `PlayedOn` (Date), `Players` (Number), `PlayerNames`, `Winner`, `Notes` (LongText), `Session` (SingleLineText)
- `Loans` — `m68d3jjinpantsg`: `GameID` (Number), `GameName`, `Borrower`, `BorrowedOn`, `DueOn`, `ReturnedOn` (Date), `Notes` (LongText)

All data access goes through the same-origin `/noco-api` proxy (see `src/nocoApi.js`).
