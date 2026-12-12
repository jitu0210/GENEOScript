# GENEOScript

> **Write your family tree like code, get a clean diagram instantly.**

GENEOScript is a **Domain-Specific Language (DSL)** and **visual builder** for creating
family tree / genealogy diagrams. You type a simple, human-readable script that
describes people (`PERSON`) and how they are related (`RELATION`), and the app compiles
it into a professional, top-down, right-angle family tree diagram that you can zoom,
pan and export as an image or code.

Think of HTML for webpages — GENEOScript is the same idea, but for **families**.

```
PERSON DAD
NAME  Ravi Sharma
AGE   42
GENDER M
GEN   G+1

PERSON SON
NAME  Karan Sharma
AGE   16
GENDER M
GEN   G0

RELATION DAD FATHER_OF SON
        │
        ▼  Compile (Ctrl+Enter)
   [Ravi Sharma, 42 (M)] ──"father"──●
                                     └──"son"──▶ [Karan Sharma, 16 (M)]
```

---

## Table of Contents

1. [Who is this for?](#1-who-is-this-for)
2. [What you can do (features)](#2-what-you-can-do-features)
3. [Quick Start](#3-quick-start)
4. [How it works (high level)](#4-how-it-works-high-level)
5. [Using the app (walkthrough)](#5-using-the-app-walkthrough)
6. [The GENEOScript language](#6-the-geneoscript-language)
7. [Relationship types reference](#7-relationship-types-reference)
8. [Validation rules](#8-validation-rules)
9. [Import, Export & Converters](#9-import-export--converters)
10. [Keyboard shortcuts](#10-keyboard-shortcuts)
11. [Tech stack](#11-tech-stack)
12. [Project structure](#12-project-structure)
13. [Backend reference (file-by-file)](#13-backend-reference-file-by-file)
14. [Frontend reference (file-by-file)](#14-frontend-reference-file-by-file)
15. [REST API reference](#15-rest-api-reference)
16. [Configuration & environment](#16-configuration--environment)
17. [How it was developed](#17-how-it-was-developed)
18. [Deployment (Docker & production)](#18-deployment-docker--production)
19. [Troubleshooting](#19-troubleshooting)
20. [Notes & limitations](#20-notes--limitations)

---

## 1. Who is this for?

GENEOScript is designed to be usable by **two very different audiences**:

**Non-technical users** — priests/pandits, wedding planners, families, teachers,
students, genealogists and record keepers. If you can fill in a form with lines like
`NAME`, `AGE`, `GENDER`, you can build a family tree. There is no dragging, no
account, no cloud, and nothing to install to *use* a running instance.

**Developers** — a small, clean, full-stack reference project showing:
a text **parser**, a **semantic validator**, a **code generator** (Mermaid), and a
**React** single-page app with a **Node/Express** REST API. It is intentionally
stateless and easy to read end-to-end.

### Real-world uses
- **Indian wedding ceremonies** — document bride + groom lineage for the priest/family.
- **Genealogy research** — multi-generation trees stored as version-controllable text.
- **Medical records** — quick hereditary family-history diagrams.
- **Legal / estate planning** — unambiguous, auditable heir relationships.
- **School projects** — structured family-tree assignments.
- **Temple / religious records** — digitising *Vanshavali / Kuldeep* lineage records.
- **Domain modelling** — human-readable trees of any hierarchical relationships.

---

## 2. What you can do (features)

| Area | Capabilities |
|------|--------------|
| **Editor** | VS Code-style editor with line numbers, active-line highlight, minimap, Tab = 2 spaces, cursor line/column, live char/line count |
| **Compile** | One-click or `Ctrl+Enter` compiles script → validated model → Mermaid → rendered SVG |
| **Diagrams** | Auto-laid-out top-down tree with marriage junction dots, labelled edges (`father`, `mother`, `son`, …), right-angle routing |
| **Canvas** | Wheel zoom toward cursor, drag to pan, pinch-to-zoom on touch, **Fit**, **1:1**, fullscreen |
| **Validation** | Duplicate IDs, age rule, gender rule, generation rule, marriage rule, circular ancestry — errors vs warnings |
| **Samples** | 8 ready-made family scripts (nuclear, joint, extended, blended, multi-generational, …) |
| **Search** | Search persons by name/ID and pan the canvas to the match; highlights the node |
| **Find Relationship** | Pick any two people and get the chain of relationships connecting them (BFS) |
| **Import** | JSON project files, Mermaid `.mmd` / `.md` files, raw `.gen` scripts |
| **Export** | SVG, PNG (2× + watermark), JPG, Markdown (Mermaid fence), `.gen`, JSON project |
| **Converters** | 5-mode batch converter between GENEOScript ↔ Mermaid ↔ JSON |
| **Mermaid tools** | View generated Mermaid, and a live Mermaid code editor with preview |
| **Share** | Generate a shareable URL that embeds the whole script in the hash |
| **Undo/Redo** | Debounced 100-step history |
| **Themes** | Mermaid diagram themes: dark, default, forest, neutral, base |
| **Persistence** | Everything auto-saved to browser `localStorage` |
| **Offline-friendly** | After first load, no login and no account required |

---

## 3. Quick Start

### Prerequisites
- **Node.js 18+** and **npm 9+** (for local development)
- A modern browser (Chrome, Edge, Firefox, Safari)
- *(optional)* **Docker** + **Docker Compose** for containerised running

### Option A — Run locally (recommended for development)

You need **two terminals** (frontend + backend).

```bash
# Terminal 1 — Backend API (port 5000)
cd backend
npm install
npm run dev          # nodemon auto-reload
```

```bash
# Terminal 2 — Frontend (port 5173)
cd frontend
npm install
npm run dev          # Vite dev server with hot reload
```

Open **http://localhost:5173** in your browser.

> The frontend calls `/api/*`; Vite proxies that to the backend on
> `http://localhost:5000` automatically (see `frontend/vite.config.js`).

### Option B — Run with Docker

```bash
docker compose up --build
```

Then open **http://localhost:5173**.

The compose file builds two containers:
- `geneoscript-backend` — Express API (internal port 5000)
- `geneoscript-frontend` — static build served by Nginx (published on host `5173 → 80`),
  which also reverse-proxies `/api/` to the backend.

### First steps in the app
1. The app boots with a default sample, or pick one from **Explorer → Samples** → **Load Sample**.
2. Edit the script in the left editor.
3. Press **▶ Compile** (or `Ctrl+Enter`).
4. Pan/zoom the tree, then use **Export** to download SVG/PNG/JPG/Markdown/`.gen`/JSON.

---

## 4. How it works (high level)

```
  ┌───────────────────────┐
  │   GENEOScript Editor  │  user writes PERSON / RELATION blocks
  └──────────┬────────────┘
             │  Compile (button or Ctrl+Enter)  ── HTTP POST /api/geneoscript/compile
             ▼
  ┌───────────────────────┐
  │   Parser Service      │  line-by-line tokeniser → { nodes[], relations[], parseErrors[] }
  └──────────┬────────────┘
             ▼
  ┌───────────────────────┐
  │   Validator Service   │  age / gender / generation / marriage / circular-ancestry checks
  └──────────┬────────────┘
             ▼
  ┌───────────────────────┐
  │   Mermaid Generator   │  model → Mermaid "graph TB" source (dots, edges, labels, styles)
  └──────────┬────────────┘
             ▼
  ┌───────────────────────┐
  │   Mermaid.js (CDN)    │  renders Mermaid text → SVG in the browser
  └──────────┬────────────┘
             ▼
  ┌───────────────────────┐
  │   Canvas Viewport     │  pan / zoom / fit / fullscreen / export
  └───────────────────────┘
```

**Key architectural decisions**
- **Stateless backend** — no database, no sessions. Every request carries its own text;
  the response carries the model + Mermaid source. Nothing is stored server-side.
- **Client owns state** — the editor content and preferences live in `localStorage`.
- **Single source of truth = the script** — the internal model and Mermaid are derived
  artifacts that can always be regenerated.
- **Separation of concerns** — parse, validate, and generate are independent services,
  so each can be called on its own (see the API reference).

---

## 5. Using the app (walkthrough)

The UI mimics **VS Code**: an activity bar, a resizable explorer sidebar, an editor
pane, a preview canvas, a bottom console, and a status bar.

### Layout
- **Header (top bar)** — logo, editable **project name**, status badge, theme selector,
  **Help**, **Share**, and the primary **▶ Compile** button.
- **Activity Bar (far left)** — Explorer, Search, Help, Settings.
- **Sidebar / Explorer** — collapsible sections:
  - **Samples** — 8 built-in scripts + *Load Sample*.
  - **Import** — JSON Project, Mermaid File.
  - **Export** — SVG, PNG, JPG, Markdown, GENEOScript (`.gen`), JSON Project.
  - **Tools** — Find Relationship, View Mermaid Code, Syntax Converter, Mermaid Editor.
  - **Tree Stats** — persons, relations, male/female counts, oldest/youngest, per-generation bar chart.
  - **Workspace** — Clear Editor.
  - **Settings** — diagram theme.
- **Editor pane** — the GENEOScript authoring surface (`script.gen` tab, breadcrumbs,
  line-number gutter, minimap, undo/redo). Undo/redo buttons + `▶ Run`.
- **Preview pane** — the rendered tree with a control overlay (`−`, `%`, `+`, `Fit`, `1:1`, fullscreen).
- **Console (bottom)** — tabbed **Console / Problems / Output** log with timestamped,
  colour-coded entries (green success, yellow warning, red error, blue info) and an error/warning counter.
- **Status Bar** — branch, compile status, `Ln/Col`, spaces, encoding, language, zoom %.

### The compile loop
1. Type or load a script.
2. Click **▶ Compile** / **Ctrl+Enter**.
3. On success: the tree renders and auto-fits; the console prints a summary
   (`Compiled successfully · N persons · M relations`, plus any warnings).
4. On parse errors: rendering is skipped and errors appear in red.
5. On validation warnings: the tree still renders, but flagged in yellow.

### Search & highlight
Use the **Search** activity to find a person by name or ID. Selecting a result
highlights that node on the canvas and pans it into view.

### Find Relationship
Open **Tools → Find Relationship**, choose two people, and the app performs a
breadth-first search over the relation graph to describe how they are connected
(e.g. *"Karan is the son of Ravi, who is the grandchild of…"*).

### Share
**Share** encodes the current script into the URL hash (`#share=…`) and copies the link.
Opening that link restores and compiles the tree automatically.

---

## 6. The GENEOScript language

A GENEOScript file is plain text, usually saved with the extension **`.gen`**.

### 6.1 Comments
Any of these comment styles are ignored by the parser:

```
// double-slash comment
# hash comment
% percent comment (Mermaid style)
```

### 6.2 PERSON block
Declare each person with a `PERSON` block:

```
PERSON <UNIQUE_ID>
NAME   <Full Name>
AGE    <integer>
GENDER <M | F>
GEN    <G+3 | G+2 | G+1 | G0 | G-1 | ...>
STATUS <optional free text, e.g. Deceased>
```

| Field | Required | Notes |
|-------|----------|-------|
| `PERSON <ID>` | **Yes** | Unique, no spaces. Recommended pattern `ROLE_GEN_NNN` |
| `NAME` | Recommended | Displayed inside the node box |
| `AGE` | Optional | Integer. Parent must be ≥ child + 15 years |
| `GENDER` | Recommended | `M` or `F`. Drives edge labels + gender validation |
| `GEN` | Recommended | Generation level. `G+1` parents, `G0` self, `G-1` children, etc. |
| `STATUS` | Optional | Free text (`Deceased`, `Adopted`, …) |

**Recommended ID pattern** — `ROLE_GEN_NNN`:

```
GDF_P2_001   → Grandfather, gen +2, person 001
DAD_P1_001   → Father,       gen +1, person 001
SON_G0_001   → Son,          gen  0, person 001
GGF_P3_001   → Great-grandfather, gen +3, person 001
```

**Generation (`GEN`) codes**

| Code | Meaning | Typical members |
|------|---------|-----------------|
| `G+4` | Great-great grandparents | oldest ancestors |
| `G+3` | Great grandparents | pardada, pardadi |
| `G+2` | Grandparents | dada, dadi, nana, nani |
| `G+1` | Parents | father, mother, uncle, aunt |
| `G0` | Self / ego | the person the tree centres on |
| `G-1` | Children | sons, daughters |
| `G-2` | Grandchildren | grandsons, granddaughters |
| `G-3` | Great-grandchildren | great-grandchildren |

### 6.3 RELATION statement
After the `PERSON` blocks, declare relationships:

```
RELATION <FROM_ID> <RELATION_TYPE> <TO_ID>
```

Examples:

```
RELATION DAD_P1_001  MARRIED_TO  MOM_P1_001
RELATION DAD_P1_001  FATHER_OF   SON_G0_001
RELATION MOM_P1_001  MOTHER_OF   SON_G0_001
RELATION SON_G0_001  SIBLING_OF  DAU_G0_001
RELATION DAD_P1_001  ADOPTED_BY  GDF_P2_001
```

### 6.4 Complete example

```geneo
// Small family — grandparents, parents, 2 children

PERSON GDF_P2_001
NAME Govind Sharma
AGE 68
GENDER M
GEN G+2

PERSON GDM_P2_001
NAME Savitri Sharma
AGE 64
GENDER F
GEN G+2

PERSON DAD_P1_001
NAME Ravi Sharma
AGE 42
GENDER M
GEN G+1

PERSON MOM_P1_001
NAME Anita Sharma
AGE 39
GENDER F
GEN G+1

PERSON SON_G0_001
NAME Karan Sharma
AGE 16
GENDER M
GEN G0

PERSON DAU_G0_001
NAME Diya Sharma
AGE 13
GENDER F
GEN G0

RELATION GDF_P2_001 MARRIED_TO GDM_P2_001
RELATION GDF_P2_001 FATHER_OF  DAD_P1_001
RELATION GDM_P2_001 MOTHER_OF  DAD_P1_001
RELATION DAD_P1_001 MARRIED_TO MOM_P1_001
RELATION DAD_P1_001 FATHER_OF  SON_G0_001
RELATION MOM_P1_001 MOTHER_OF  SON_G0_001
RELATION DAD_P1_001 FATHER_OF  DAU_G0_001
RELATION MOM_P1_001 MOTHER_OF  DAU_G0_001
```

### 6.5 Visual language of the generated diagram

| Visual element | Meaning |
|---|---|
| White rectangle `["Name, Age (M)"]` | Person node |
| `(M)` / `(F)` suffix | Gender |
| Dark filled circle `●` | Couple junction dot (a married pair) |
| Plain line `---` with `"father"` / `"mother"` | Spouse connecting to the couple dot |
| Arrow `-->` with `"son"` / `"daughter"` / `"child"` | Parent → child descent |
| Dashed arrow `-.->` | Non-blood relationship (sibling, cousin, step, godparent, …) |
| Right-angle elbow joints | Orthogonal routing (no diagonal lines) |

---

## 7. Relationship types reference

There are **19 built-in relationship types**, grouped below.

### Parent / child (solid arrow `-->`)
| Type | Direction | Meaning |
|------|-----------|---------|
| `FATHER_OF` | father → child | biological/legal father (requires `GENDER M`) |
| `MOTHER_OF` | mother → child | biological/legal mother (requires `GENDER F`) |
| `PARENT_OF` | parent → child | generic parent |
| `SON_OF` | son → parent | reverse: son of |
| `DAUGHTER_OF` | daughter → parent | reverse: daughter of |
| `CHILD_OF` | child → parent | reverse: generic child of |

### Marriage / partnership (plain line)
| Type | Meaning |
|------|---------|
| `MARRIED_TO` | legal/religious marriage |
| `CORE_COUPLE` | primary / highlighted couple |

### Lateral & non-blood (dashed arrow `-.->`)
| Type | Meaning |
|------|---------|
| `SIBLING_OF` | brother or sister |
| `BROTHER_OF` | male sibling |
| `SISTER_OF` | female sibling |
| `COUSIN_OF` | first cousin |
| `HALF_SIBLING` | shares one parent |
| `STEP_PARENT` | step-parent |
| `STEP_CHILD` | step-child |
| `ADOPTIVE_PARENT` | legal adoptive parent |
| `ADOPTED_BY` | adopted by |
| `GODPARENT_OF` | godparent |
| `GODCHILD_OF` | godchild of |

> Reverse forms (`SON_OF`, `CHILD_OF`, `ADOPTED_BY`, …) let you phrase a relationship
> from either person's point of view; the generator normalises them into the diagram.

---

## 8. Validation rules

The validator runs on every compile. **Errors** stop the diagram from being produced
(for the full compile path) and **warnings** let it render but flag the issue.

| # | Rule | Type | Description |
|---|------|------|-------------|
| 1 | Duplicate ID | Error | No two `PERSON` blocks may share an ID |
| 2 | Missing fields | Warning | `NAME`, `GENDER`, `GEN` are recommended |
| 3 | Age rule | Error | Parent must be ≥ child age **+ 15** |
| 4 | Gender rule | Error | `FATHER_OF` needs `M`; `MOTHER_OF` needs `F` |
| 5 | Generation rule | Warning | Parent `GEN` should be exactly 1 higher than child |
| 6 | Marriage rule | Warning | Spouses should share the same `GEN` |
| 7 | Circular ancestry | Error | Ancestor chain may not loop back to itself (DFS cycle detection) |

> Note: the validator reports multiple warnings/errors at once so you can fix a batch
> in one pass. The `/compile` endpoint short-circuits on **parse** errors (malformed
> syntax), then runs validation.

---

## 9. Import, Export & Converters

### Import (Explorer → Import)
| Format | Accepted | Behaviour |
|--------|----------|-----------|
| `.json` project | JSON with `nodes` + `relations` | Imported, regenerated to Mermaid, rendered |
| Mermaid `.mmd` / `.md` | `graph TB` source | Parsed back into nodes/relations, re-rendered |
| `.gen` | GENEOScript text | Loaded into the editor and compiled |

### Export (Explorer → Export)
| Format | Build details |
|--------|---------------|
| **SVG** | Raw rendered SVG |
| **PNG** | Rasterised at **2×**, with a “GENEOScript” watermark |
| **JPG** | Same as PNG but with a white background |
| **Markdown** | Mermaid code wrapped in a ` ```mermaid ` fence → `.md` |
| **GENEOScript** | The raw editor text → `.gen` |
| **JSON Project** | `{ projectName, version, nodes, relations, settings }` → `.json` |

### Converters (Tools → Syntax Converter)
A 5-mode batch converter; input can be pasted or pulled from the editor, and output
can be copied or loaded back into the editor.

| Mode | Input → Output |
|------|----------------|
| `geneo2json` | GENEOScript → JSON |
| `geneo2mermaid` | GENEOScript → Mermaid |
| `mermaid2geneo` | Mermaid → GENEOScript |
| `json2mermaid` | JSON project → Mermaid |
| `json2geneo` | JSON project → GENEOScript |

**Mermaid Editor** (Tools → Mermaid Editor) is a live split-panel editor: paste/edit
raw Mermaid, render a preview instantly, and convert the result back into GENEOScript.

---

## 10. Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Enter` | Compile / re-render the tree |
| `Ctrl + Z` | Undo |
| `Ctrl + Shift + Z` / `Ctrl + Y` | Redo |
| `Tab` (in editor) | Insert 2 spaces |
| Mouse wheel (canvas) | Zoom toward cursor |
| Click + drag (canvas) | Pan |
| Two-finger pinch (touch) | Zoom |
| `Esc` | Exit fullscreen |

---

## 11. Tech stack

### Backend
| Technology | Version | Role |
|------------|---------|------|
| **Node.js** | 18+ (Docker: 20-alpine) | Runtime |
| **Express** | ^4.18 | REST API framework |
| **CORS** | ^2.8.5 | Cross-origin support for the SPA |
| **nodemon** | ^3.0 (dev) | Auto-reload during development |
| **`express.json`** | built-in | JSON body parsing (10 MB limit) |

No database. No ORM. The backend is **stateless** — all work happens in memory per request.

### Frontend
| Technology | Version | Role |
|------------|---------|------|
| **React** | ^18.2 | UI library |
| **React DOM** | ^18.2 | Rendering |
| **Vite** | ^5.0 | Dev server + production build |
| **@vitejs/plugin-react** | ^4.2 | React fast-refresh support |
| **Tailwind CSS** | ^3.4 | Utility-first styling |
| **PostCSS + Autoprefixer** | — | CSS pipeline |
| **Mermaid.js** | 10 (CDN) | Diagram rendering (SVG) |

### Infra
| Technology | Role |
|------------|------|
| **Docker** | Reproducible builds (multi-stage frontend, slim backend) |
| **Nginx (alpine)** | Serves the static frontend build + reverse-proxies `/api` |
| **Docker Compose** | Orchestrates backend + frontend |
| **Browser `localStorage`** | Client-side persistence |

### Styling / design
- A **VS Code–inspired dark theme** built with CSS custom properties
  (`--vsc-bg`, `--vsc-text`, `--vsc-border`, `--ec` accent, …).
- Accent colour **lime green `#C8FF3E`** (brand colour), used in the logo, buttons and
  watermark.
- Tailwind theme tokens defined in `frontend/tailwind.config.js`
  (`bg`, `surface`, `accent`, `ok`, `warn`, `err`, `info`, mono font stack).

---

## 12. Project structure

```
GENEOScript/
│
├── README.md                   ← this file
├── projectinfo.md              ← extended documentation / reference
├── description.md              ← short résumé-style summary
├── docker-compose.yml          ← backend + frontend orchestration
├── index.html                  ← legacy standalone single-file reference (pre-React)
│
├── backend/                    ← Node.js + Express REST API (stateless)
│   ├── server.js               ← app entry, middleware, mounts routes, /api/health
│   ├── package.json            ← express, cors, nodemon
│   ├── Dockerfile              ← node:20-alpine, npm ci --omit=dev
│   ├── .dockerignore / .gitignore
│   │
│   ├── routes/
│   │   ├── geneoscript.js     ← /api/geneoscript/{compile,parse,validate,generate}
│   │   ├── import.js           ← /api/import/{json,mermaid}
│   │   └── convert.js          ← /api/convert
│   │
│   ├── controllers/
│   │   ├── geneoscriptController.js ← orchestrates parse → validate → generate
│   │   ├── importController.js     ← JSON / Mermaid import flows
│   │   └── convertController.js    ← 5-mode conversion dispatcher
│   │
│   ├── services/
│   │   ├── parserService.js        ← tokeniser: text → { nodes, relations, parseErrors }
│   │   ├── validatorService.js     ← semantic rules + circular-ancestry DFS
│   │   ├── mermaidService.js       ← model → Mermaid "graph TB" source
│   │   ├── importerService.js      ← JSON / Mermaid → model
│   │   └── converterService.js     ← normalise, model→GENEOScript, parse JSON input
│   │
│   └── models/
│       └── projectModel.js         ← plain-object schemas (createNode/Relation/Project)
│
└── frontend/                   ← React 18 + Vite + Tailwind SPA
    ├── index.html              ← mounts #root, loads Mermaid 10 from CDN
    ├── package.json            ← react, vite, tailwind, etc.
    ├── vite.config.js          ← React plugin + /api → :5000 proxy
    ├── tailwind.config.js      ← theme tokens + mono font
    ├── postcss.config.js       ← tailwind + autoprefixer
    ├── nginx.conf              ← SPA fallback + /api proxy to backend
    ├── Dockerfile              ← multi-stage build → nginx:alpine
    ├── .dockerignore / .gitignore
    │
    └── src/
        ├── main.jsx            ← React root (StrictMode)
        ├── App.jsx             ← root: state, compile flow, ActivityBar, StatusBar, modals, share
        ├── index.css           ← global CSS, CSS variables, VS Code theme, components
        │
        ├── constants/
        │   ├── samples.js      ← 8 sample scripts + labels + DEFAULT_SAMPLE
        │   └── events.js       ← 10 ceremony event presets (name, colour, dual flag)
        │
        ├── hooks/
        │   ├── useLocalStorage.js  ← useState persisted to localStorage
        │   └── useUndoRedo.js      ← debounced 100-step undo/redo history
        │
        ├── lib/
        │   ├── api.js          ← fetch wrapper for all backend calls
        │   ├── export.js       ← SVG/PNG/JPG/Markdown/.gen/JSON export + watermark
        │   └── relations.js    ← BFS relationship-path finder + URL share encode/decode
        │
        └── components/
            ├── Header.jsx          ← top bar: name, status, theme, help, share, compile
            ├── Sidebar.jsx         ← explorer/search/settings panel (resizable)
            ├── Editor.jsx          ← code editor (gutter, minimap, undo/redo, Tab)
            ├── Console.jsx         ← tabbed Console / Problems / Output logs
            ├── CanvasViewport.jsx  ← SVG canvas: zoom/pan/pinch/fit/fullscreen/highlight
            │
            └── modals/
                ├── HelpModal.jsx         ← in-app documentation (9 tabs)
                ├── MermaidModal.jsx      ← read-only generated Mermaid + copy
                ├── MermaidEditorModal.jsx← live Mermaid editor + preview + round-trip
                ├── ConverterModal.jsx    ← 5-mode converter
                └── RelationFinderModal.jsx← “How are we related?” BFS path finder
```

---

## 13. Backend reference (file-by-file)

### `backend/server.js`
Creates the Express app, enables `cors()` and `express.json({ limit: '10mb' })`, mounts
the three routers under `/api/...`, exposes `GET /api/health`, and listens on
`process.env.PORT || 5000`.

### `backend/routes/*.js`
Thin route tables that map HTTP verbs/paths to controller functions. No logic lives here.

- `geneoscript.js` → `POST /compile`, `POST /parse`, `POST /validate`, `POST /generate`
- `import.js` → `POST /json`, `POST /mermaid`
- `convert.js` → `POST /`

### `backend/controllers/geneoscriptController.js`
- **compile** — validates `text` is a string, parses, short-circuits on `parseErrors`,
  rejects empty input, then runs the validator and generator and returns
  `{ success, model, mermaidCode, validationErrors, parseErrors }`.
- **parse** — returns the raw parser output.
- **validate** — takes a model (`{ nodes: [...] }`) and returns `{ errors }`.
- **generate** — takes a model and returns `{ mermaidCode }`.

### `backend/controllers/importController.js`
`fromJSON` / `fromMermaid` call the importer service, regenerate Mermaid via the
generator, and return `{ ...model, mermaidCode }`.

### `backend/controllers/convertController.js`
Validates `mode`/`input`, normalises input, and dispatches to one of 5 paths using the
parser, Mermaid generator, importer and converter helpers. Returns `{ output, stats }`.

### `backend/services/parserService.js`
Line-by-line tokeniser. Recognises `PERSON`, `NAME`, `AGE`, `GENDER`, `GEN`, `STATUS`,
`RELATION`; skips blank lines and `//`, `#`, `%` comments. Collects nodes into a `Map`
(dedup by ID) and returns `{ nodes, relations, parseErrors }`. `RELATION` requires
`FROM TYPE TO` (4+ tokens).

### `backend/services/validatorService.js`
Builds a node map and iterates relations, emitting `{ type: 'error'|'warning', message }`
objects. Grouped relation sets: parent (`PARENT_OF/FATHER_OF/MOTHER_OF`), child
(`CHILD_OF/SON_OF/DAUGHTER_OF`), marriage (`MARRIED_TO/CORE_COUPLE`). Enforces the age
(+15) and gender rules, warns on generation/marriage mismatches, and runs **DFS cycle
detection** (`detectCircular`) for circular ancestry.

### `backend/services/mermaidService.js`
The core layout engine. Steps:
1. Discover married couples → create junction-dot nodes (`CP_<a>_<b>`).
2. Map each child to its parents' couple dot.
3. Create **phantom dots** for single-parent children of a coupled parent (level-alignment fix).
4. Emit person nodes as `["Name, Age (M/F)"]`.
5. Emit `---` (marriage → dot) edges labelled `father`/`mother`.
6. Emit `-->` (dot → child) edges labelled `son`/`daughter`/`child`.
7. Emit `-.->` dashed edges for non-blood relations.
8. Apply styles (white person nodes / dark junction dots / lighter phantom dots).
9. Connect phantom dots to their parent with a plain line.

Uses `graph TB` and relies on Dagre treating `---` as same-rank constraints so spouses
align on one row. `safeId` sanitises IDs; `safeLabel` escapes quotes/newlines.

### `backend/services/importerService.js`
- `importJSON(str)` — parses, requires `nodes` and `relations` arrays.
- `importMermaid(str)` — regex-parses `graph TB` lines. Recognises `-->`, `<--`, `===>`,
  `---`, `-.->` and maps edge **labels back to relation types** (e.g. `"father"` →
  `FATHER_OF`) for accurate round-trips. Skips `graph`/`style`/`class`/`%%` lines and
  junction-dot nodes.

### `backend/services/converterService.js`
- `normalise(text)` — strips BOM, converts CRLF/CR → LF, trims.
- `modelToGENEOScript(model)` — serialises a model back to `.gen` text.
- `parseJsonInput(text)` — parses JSON; accepts `{ nodes }` or `{ groom: { nodes } }`
  and always ensures a `relations` array exists.

### `backend/models/projectModel.js`
Plain-object schema helpers: `createNode`, `createRelation`, `createProject`. No ORM —
the data model lives on the client; these are just shape constructors.

---

## 14. Frontend reference (file-by-file)

### Entry & root
- **`src/main.jsx`** — mounts `<App />` into `#root` inside `React.StrictMode`.
- **`src/App.jsx`** — the orchestrator. Owns persistent state (`projectName`, `theme`,
  `script` via `useLocalStorage`), undo/redo, UI state, compiled `svg`/`mermaid`/`model`,
  search, share, and modal visibility. Defines the **ActivityBar** and **StatusBar**.
  Key functions:
  - `compile(text)` — POST `/api/geneoscript/compile`, compute tree stats, `renderMermaid`, log results.
  - `renderMermaid(code)` — `window.mermaid.render` with `curve: 'stepBefore'`, no max width.
  - `handleFileImport` — `.gen` → editor; `.json` → JSON importer; else → Mermaid importer.
  - `loadSample` / `clearAll` / `handleShare` (encode script into URL hash) / `triggerImport`.
- **`src/index.css`** — Tailwind layers + all global styling. Declares CSS variables for
  the VS Code dark theme, button/utility classes (`.btn-primary`, `.btn-ghost`,
  `.select-dark`, `.editor-gutter`, `.canvas-inner`, `.modal-*`, `.help-*`, `.statusbar-item`,
  `.actbar-btn`, etc.) and scrollbar styling.

### Constants
- **`constants/samples.js`** — `SAMPLES` (8 full scripts: small, nuclear, joint, extended,
  singleParent, blended, multiGen, large), `SAMPLE_LABELS`, `DEFAULT_SAMPLE = 'nuclear'`.
- **`constants/events.js`** — `EVENTS`: 10 ceremony presets (Wedding, Engagement, Mundan,
  Namkaran, Annaprashan, Vastu Puja, Upanayana, Godh Bharai, Birthday, Custom), each with
  name/colour/`ecLight`/`dual`/description. This is a **preset catalogue**; the main UI
  currently uses the fixed lime-green accent rather than reading these values.

### Hooks
- **`useLocalStorage.js`** — drop-in `useState` that reads/writes JSON in `localStorage`.
- **`useUndoRedo.js`** — 100-entry history with a 600 ms debounced push (`schedulePush`),
  plus `undo`/`redo`/`canUndo`/`canRedo`.

### Libs
- **`lib/api.js`** — `post()` fetch wrapper; exports `api.compile`, `api.generate`,
  `api.importJson`, `api.importMermaid`, `api.convert`. Throws on non-OK responses.
- **`lib/export.js`** — `exportSVG`, `exportPNG`/`exportJPG` (2× raster + watermark),
  `exportMarkdown` (Mermaid fence), `exportGENEOScript`, `exportJSON`; `downloadBlob` helper.
- **`lib/relations.js`** — `REL_LABEL` map + `relLabel()`, `findRelationPath()` (bidirectional
  BFS), and `encodeScript`/`decodeScript` (UTF-8 → base64 for the share URL).

### Components
- **`Header.jsx`** — top bar: logo, editable project name, breadcrumb, status badge,
  theme `<select>`, Help, Share (copied state), Compile button.
- **`Sidebar.jsx`** — resizable (180–340 px) explorer with `Section`/`Item` helpers.
  Three modes: **Explorer** (samples/import/export/tools/tree-stats/workspace),
  **Search** (person lookup + result list), **Settings** (theme + version).
- **`Editor.jsx`** — VS Code-style editor: synced line gutter, active line, code minimap,
  Tab→2 spaces, cursor line/col reporting, modified-dot, undo/redo, `▶ Run`,
  footer with Ln/Col, lines, chars, Spaces/UTF-8/`.gen`. Handles `Ctrl+Enter`,
  `Ctrl+Z`, `Ctrl+Shift+Z`/`Ctrl+Y`.
- **`Console.jsx`** — resizable bottom panel with **Console / Problems / Output** tabs,
  timestamped colour-coded log lines, error/warning counts, and a collapse handle.
- **`CanvasViewport.jsx`** — `forwardRef` SVG viewport. Injects SVG HTML, normalises SVG
  width/height from the viewBox, and provides **wheel zoom (cursor-anchored)**, **drag pan**,
  **touch pinch/pan**, **Fit**, **1:1 reset**, **fullscreen**. Exposes `fit`, `reset`,
  `panToNode` via an imperative handle. Also applies **node highlighting** (search results
  get a lime glow) and no node auto-fits on each new SVG.

### Modals
- **`HelpModal.jsx`** — 9-tab in-app docs: Overview, Syntax, Relations, Validation,
  Samples, Canvas, Import/Export, Shortcuts, Full Example.
- **`MermaidModal.jsx`** — read-only generated Mermaid with a Copy button.
- **`MermaidEditorModal.jsx`** — live Mermaid editor + preview; can pull the current
  compiled Mermaid, render it, and convert back into GENEOScript (`mermaid2geneo`).
- **`ConverterModal.jsx`** — 5-mode converter with mode tabs, input/output panes,
  “Use Editor Content”, copy, and “Load into Editor”.
- **`RelationFinderModal.jsx`** — choose two people, run BFS, and render the relationship
  chain with labelled steps plus a plain-English summary.

---

## 15. REST API reference

Base URL: **`http://localhost:5000/api`** — all bodies are `application/json`.

| Method | Path | Body | Returns |
|--------|------|------|---------|
| `POST` | `/geneoscript/compile` | `{ text }` | `{ success, model, mermaidCode, validationErrors, parseErrors }` |
| `POST` | `/geneoscript/parse` | `{ text }` | `{ nodes, relations, parseErrors }` |
| `POST` | `/geneoscript/validate` | `model` (`{ nodes, relations }`) | `{ errors }` |
| `POST` | `/geneoscript/generate` | `model` | `{ mermaidCode }` |
| `POST` | `/import/json` | `{ text }` | `{ nodes, relations, ..., mermaidCode }` |
| `POST` | `/import/mermaid` | `{ text }` | `{ nodes, relations, ..., mermaidCode }` |
| `POST` | `/convert` | `{ mode, input }` | `{ output, stats }` |
| `GET` | `/health` | — | `{ status: 'ok', timestamp }` |

**Convert modes:** `geneo2json`, `geneo2mermaid`, `mermaid2geneo`, `json2mermaid`, `json2geneo`.

### Examples

`POST /geneoscript/compile`

```json
// request
{ "text": "PERSON DAD\nNAME Ravi\n..." }

// success response
{
  "success": true,
  "model": { "nodes": [ ... ], "relations": [ ... ] },
  "mermaidCode": "graph TB\n  ...",
  "validationErrors": [ { "type": "warning", "message": "..." } ],
  "parseErrors": []
}

// parse-error response
{
  "success": false,
  "parseErrors": ["Line 3: PERSON missing ID"],
  "model": { ... },
  "mermaidCode": null,
  "validationErrors": []
}
```

`POST /convert`

```json
// request
{ "mode": "geneo2mermaid", "input": "PERSON DAD\n..." }

// response
{ "output": "graph TB\n  ...", "stats": "6 persons, 8 relations" }
```

`GET /health`

```json
{ "status": "ok", "timestamp": "2026-12-12T10:00:00.000Z" }
```

---

## 16. Configuration & environment

### Environment variables
| Variable | Where | Default | Description |
|----------|-------|---------|-------------|
| `PORT` | backend | `5000` | Express listening port |

### Frontend dev proxy (`frontend/vite.config.js`)
Dev server runs on `5173` and proxies `/api` → `http://localhost:5000`.

### localStorage keys (client persistence)
| Key | Stores |
|-----|--------|
| `geneo_projectName` | Project name |
| `geneo_theme` | Mermaid diagram theme |
| `geneo_script` | Current editor script |

### Nginx (`frontend/nginx.conf`)
- Serves the built SPA with `try_files ... /index.html` fallback.
- Proxies `/api/` → `http://backend:5000` (container network).

### Mermaid
Loaded from CDN in `frontend/index.html`:
`https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js`.
Themes available: `dark`, `default`, `forest`, `neutral`, `base`.

---

## 17. How it was developed

GENEOScript was built as a clean **full-stack** exercise, from the language up to the UI:

**1. Defining the language (DSL design).**
A minimal, line-oriented grammar was chosen so it is easy to parse and easy for
non-programmers to write. Two statements (`PERSON` blocks and `RELATION` lines) cover
everything; comments and blank lines are ignored. Generation codes (`G+2`, `G0`, …) give
the layout engine an explicit depth signal.

**2. Parsing (backend).**
`parserService.js` converts raw text into an internal model: an array of person nodes and
an array of directed relations, plus a list of parse errors. IDs are unique keys.

**3. Semantic validation (backend).**
`validatorService.js` encodes real-world genealogy rules (parents older than children;
fathers are male; spouses share a generation; no ancestor loops) on top of the raw model,
so mistakes are caught before rendering.

**4. Diagram generation (backend).**
`mermaidService.js` turns the model into Mermaid `graph TB`. The hard part was **layout**:
married couples are represented with a junction **dot**, children hang off that dot, and
phantom dots align single-parent children. Dashed vs solid edges encode blood vs non-blood
relationships, and orthogonal routing keeps the tree tidy.

**5. Rendering (frontend).**
The SPA posts the script, receives Mermaid source, and uses **Mermaid.js** to render SVG in
the browser. A custom **CanvasViewport** adds zoom/pan/fit/fullscreen and node highlighting
because plain Mermaid output is static.

**6. UX & tooling.**
A VS Code-like shell (activity bar, explorer, editor, console, status bar) was built with
React + Tailwind. Supporting tools grew around the core loop: import/export, a 5-mode
converter for round-tripping formats, a live Mermaid editor, a relationship path finder,
search, undo/redo, and shareable URLs.

**7. Packaging & deployment.**
Docker multi-stage builds and Nginx serve the frontend and proxy the API, while the backend
runs on a slim Node image. Locally, Vite’s proxy keeps the two servers on one origin for the client.

---

## 18. Deployment (Docker & production)

### Docker Compose
```bash
docker compose up --build      # start
docker compose down            # stop
```

- **backend** — built from `backend/Dockerfile` (`node:20-alpine`, `npm ci --omit=dev`),
  listens on `5000`, not published to the host.
- **frontend** — multi-stage build → static files served by `nginx:alpine`; published as
  `5173:80`; Nginx proxies `/api/` to `backend:5000`.

Open **http://localhost:5173**.

### Manual production build
```bash
# Frontend
cd frontend
npm install
npm run build          # outputs to frontend/dist/

# Backend
cd ../backend
npm install --omit=dev
npm start              # node server.js (PORT=5000)
```

Serve `frontend/dist/` with any static host and point `/api` at the Express server
(either reverse-proxy or set the same origin path). The app expects the API under `/api`.

---

## 19. Troubleshooting

| Symptom | Likely cause / fix |
|---------|--------------------|
| “Render error” after compile | Malformed Mermaid/model — check the Console/Problems tab; fix parse errors first |
| Frontend shows network/`Request failed` | Backend not running, or not on port `5000`; start `npm run dev` in `backend` |
| Blank canvas | No successful compile yet — press **Compile** or load a sample |
| Exports disabled | Export image/source buttons require a compiled tree (SVG/Mermaid script present) |
| Changes not saved | `localStorage` is disabled/cleared — data is client-side only |
| Docker: `/api` 502 | Backend container not healthy or not on the compose network; check `docker compose logs` |
| Mermaid diagram won’t load | CDN blocked; Mermaid is loaded from jsDelivr at page load |

---

## 20. Notes & limitations

- **No database / no accounts** — the backend processes text per request; the browser owns
  state. Refreshing keeps your work (via `localStorage`), but clearing storage loses it.
- **Single-canvas layout** — `constants/events.js` defines a `dual` flag for a wedding
  two-panel mode, but the current `App.jsx` renders a single canvas and uses a fixed accent
  colour; the event presets are a catalogue not yet wired into the main UI.
- **Mermaid-based rendering** — the visual language targets Mermaid’s `graph TB`; exotic
  layouts (very dense trees) may need manual tweaking in the Mermaid Editor.
- **Legacy file** — the root `index.html` is a pre-React standalone reference page; the
  active app lives in `frontend/`.
- **Model is derived** — because the script is the source of truth, JSON/Mermaid are
  regenerable artifacts; keep the `.gen` file if you want a durable, diff-friendly record.

---

## Credits

**GENEOScript v1.0** — built with Node.js, Express, React, Vite, Tailwind CSS and Mermaid.

> *Making family trees as easy as writing a list.*
