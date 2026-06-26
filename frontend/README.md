# GENEOScript Frontend

React 18 + Vite + TailwindCSS. All project data stored in localStorage.

## Setup

```bash
npm install
npm run dev     # development server on http://localhost:5173
npm run build   # production build
```

Requires the backend running on http://localhost:5000 (proxied via Vite).

## localStorage keys

| Key              | Value                              |
|------------------|------------------------------------|
| fam_event        | current event key (e.g. "wedding") |
| fam_projectName  | project name string                |
| fam_theme        | mermaid theme string               |
| fam_scripts      | { single, groom, bride } scripts   |
