# Skill Gap Roadmap

Local prototype for **Beyond Limits 2027**, **AI & CareerTech** track (skill-gap roadmaps).

A learner compares current skill levels with a target role, sees the gaps, and follows a week-by-week practice roadmap. Gap math runs locally from seeded data. No paid API key is required.

## Registration note

A **separate Beunwrapd registration is still required** for Beyond Limits 2027. Round 1 registration is on the organiser website, not only on Unstop.

This package is local project packaging only. It does **not** register, submit, join Discord, or pay for anything.

## Layout

```
17-beyond-limits-skill-gap-roadmap/
  README.md
  package.json
  server.js
  data/seed.json
  public/index.html
  public/styles.css
  public/app.js
```

## Requirements

- Node.js 18 or newer
- npm

## Run

From the folder that contains this README:

```bash
cd 17-beyond-limits-skill-gap-roadmap
npm install
npm start
```

There is no separate build step. The server serves the frontend from `public/`.

Open:

- URL: http://127.0.0.1:3017
- Port: **3017**

To use another port:

```bash
PORT=4017 npm start
```

## Demo workflow

1. Open the page. The seeded learner is Rohan Iyer, targeting Junior Frontend Developer.
2. Read the skill gaps and the generated roadmap.
3. Change the target role to Data Analyst Intern. Gaps and weeks recompute.
4. Raise a skill level, or mark a roadmap week complete.
5. Use **Reset demo data** to restore `data/seed.json`.

Progress is saved in `data/runtime.json`, which is created on first start.

## Seeded data

`data/seed.json` holds the fictional learner, three CareerTech roles, current skill levels, and practice tasks.

## GitHub Pages demo

The docs/ folder is a static copy of this app for GitHub Pages. It runs entirely in the browser. There is no Node or Python server on Pages.

The original server behavior is included in docs/static-api.js, with the seeded demo data. Requests the app would send to /api are handled in the page. Changes that the original app saved on the server are stored in this browser's localStorage, so they stay after a reload on the same browser and are not shared with anyone else. Asset paths are relative, so the demo works from https://mondaylin999-oss.github.io/skill-gap-roadmap/docs/.

To publish it, set GitHub Pages to deploy from the main branch and the /docs folder. To try it locally, serve this repository folder with any static file server and open /docs/. Opening docs/index.html directly from disk may not load the scripts.

The source app at the repository root is unchanged and still runs with its own local server, as described above.
