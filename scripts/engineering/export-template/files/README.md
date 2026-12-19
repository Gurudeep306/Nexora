# {{name}}

Exported from How Software Works (NexoraGuru) on {{date}}. It runs anywhere Node.js 22 or
newer runs, with nothing to install.

## Run it on your computer

1. Install Node.js 22 or newer from https://nodejs.org
2. Open a terminal in this folder.
3. Run `npm start`
4. Open http://localhost:3000

`npm test` runs the tests in `tests/`.

## What is in it

| File | What it is |
|---|---|
| `public/` | your pages: HTML, CSS and JavaScript, served as they are |
| `server.js` (and its other files) | your server, unchanged |
| `nexora-server.js` | the server framework you used in the course, `nexora:server`, as a plain file |
| `main.js` | starts a web server: files in `public/` first, everything else to your server |
| `schema.json` | the stores your server uses |
| `tests/` | tests run with `node --test` |

## Your data

The stores (`store('…')`) keep their rows in memory: they start empty every
time the server starts. `schema.json` lists them; to keep data, replace each
store with a table in a real database (SQLite or PostgreSQL), one table per
store, with an `id` column and one column per field.

## Put it online

Any host that runs Node.js can run this folder:

1. Copy the folder to the host (or push it to a Git repository the host reads).
2. Set the start command to `npm start`.
3. The host gives the port in the `PORT` environment variable; `main.js` uses it.

Use HTTPS in front of it (most hosts do that for you), and remember that the
in-memory stores are lost whenever the host restarts the server.
