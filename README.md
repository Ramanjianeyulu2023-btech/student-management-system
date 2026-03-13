# Student Management System

A simple student management system built with **Express**, **EJS**, and **SQLite**.

## Features

- Create, read, update, delete (CRUD) student records
- Server-side rendering with EJS templates
- SQLite data storage (file-based)

## Setup

```bash
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

## Project Structure

- `src/app.js` — Express server entrypoint
- `src/routes/students.js` — Students CRUD routes
- `src/db.js` — SQLite initialization and helpers
- `views/` — EJS templates
- `public/` — Static assets (CSS)

## Notes

The project uses a local SQLite database file called `sqlite.db` in the project root.
