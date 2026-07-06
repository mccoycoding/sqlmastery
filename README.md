# SQL Mastery

An interactive, browser-based course that teaches and refreshes SQL — from your
first `SELECT` through window functions, CTEs, and two analytics projects. Every
query runs in the browser via SQLite compiled to WebAssembly (sql.js); no
database install required to start learning.

## Quick start

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

## Scripts

- `npm run dev` — start the dev server with hot reload.
- `npm run build` — type-check and build for production into `dist/`.
- `npm run preview` — serve the production build locally.

## Tech stack

React + TypeScript + Vite · Tailwind CSS (design tokens, dark by default) ·
React Router · Monaco editor (self-hosted, SQL-themed) · sql.js (SQLite/WASM) ·
Framer Motion · Lucide icons.

## How it works

- **Lessons are data.** Each of the 16 lesson modules is a typed object in
  `src/content/lessons/` rendered through one shared `LessonViewer`
  (Learn / Playground / Exercises / Quiz / Summary tabs). Adding a lesson is a
  single file plus one registry entry.
- **The SQL engine** lives in `src/lib/sql/` and is exposed through
  `DatabaseContext` + the `useSqlEngine` hook. The same `SQLPlayground` component
  powers lesson playgrounds, exercises, quiz challenges, and the standalone
  sandbox.
- **Persistence** (progress, theme, notes) goes through a `StorageRepository`
  interface in `src/lib/storage/`. The current implementation is localStorage;
  swapping to a backend means one new class and one changed line.
- **MySQL-only lessons** (Stored Procedures, Triggers/Events) that SQLite can't
  run are shown as read-only walkthroughs with authored expected output.

## Deployment

Configured for Vercel static hosting. `vercel.json` rewrites all routes to
`index.html` for client-side routing. The sql.js WASM binary is copied into the
served root automatically by a small Vite plugin (`vite.config.ts`).

## Project status

**Complete.** All 16 lesson modules, both capstone projects (Data Cleaning, EDA),
and the full polish layer are done: searchable glossary (46 terms) and command
reference (40 commands) with a downloadable cheat sheet, an engagement system
(learning streaks + 12 achievements), per-lesson favorites and notes, and a
settings page with theme control, data export/import, and keyboard shortcuts.

## Deploying to Vercel

```bash
npm run build      # produces dist/
```

Push to a Git repo and import it in Vercel, or run `vercel` from the CLI. The
included `vercel.json` rewrites all routes to `index.html` so client-side
routing works on refresh and deep links. No environment variables or backend are
required — everything runs client-side, and learner progress lives in the
browser's localStorage (exportable from Settings).