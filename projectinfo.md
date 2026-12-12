# GENEOScript — Project Documentation

---

## Table of Contents

1. [What is GENEOScript?](#1-what-is-geneoscript)
2. [How It Works](#2-how-it-works)
3. [GENEOScript Language Syntax](#3-geneoscript-language-syntax)
4. [Relation Types Reference](#4-relation-types-reference)
5. [Real-World Use Cases](#5-real-world-use-cases)
6. [Supported Ceremony Events](#6-supported-ceremony-events)
7. [Why GENEOScript is Better Than Other Platforms](#7-why-geneoscript-is-better-than-other-platforms)
8. [Project Directory Structure](#8-project-directory-structure)
9. [File-by-File Reference](#9-file-by-file-reference)
10. [API Reference](#10-api-reference)
11. [Running the Project](#11-running-the-project)

---

## 1. What is GENEOScript?

**GENEOScript** is a domain-specific scripting language and visual builder for creating family tree diagrams. You write a simple, human-readable script that describes family members and their relationships, and the application instantly compiles it into a clean, top-down visual tree diagram.

Think of it as **code for your family tree** — the same way you write HTML to describe a webpage, you write GENEOScript to describe a family.

### Core idea in one sentence
> _Write structured text describing people and relationships → get a professional, right-angle family tree diagram ready to export._

### Key capabilities
- Describe any family structure: nuclear, joint, extended, blended, multi-generational, single-parent
- Supports 20+ relationship types covering blood, marriage, step, adoptive, and godparent connections
- Compiles to Mermaid diagram syntax, rendered as SVG in-browser
- Export to SVG, PNG, JPG, Markdown, JSON, or `.gen` file
- Built-in validation: catches duplicate IDs, age rule violations, gender mismatches, circular ancestry
- Ceremony-aware: presets for 10 Indian family events (Wedding, Mundan, Namkaran, etc.)
- Converter: round-trip between GENEOScript, Mermaid, and JSON formats

---

## 2. How It Works

```
  ┌─────────────────────┐
  │  GENEOScript Editor │   User types PERSON / RELATION blocks
  └──────────┬──────────┘
             │  Ctrl+Enter  (or ▶ Compile button)
             ▼
  ┌─────────────────────┐
  │   Parser Service    │   Tokenises keywords → builds node + relation model
  └──────────┬──────────┘
             ▼
  ┌─────────────────────┐
  │  Validator Service  │   Checks age rules, gender rules, generation gaps, circular ancestry
  └──────────┬──────────┘
             ▼
  ┌─────────────────────┐
  │  Mermaid Generator  │   Builds Mermaid graph TB source with junction dots, edge labels, styles
  └──────────┬──────────┘
             ▼
  ┌─────────────────────┐
  │  Mermaid.js (CDN)   │   Renders Mermaid source → SVG in-browser
  └──────────┬──────────┘
             ▼
  ┌─────────────────────┐
  │  Canvas Viewport    │   Displays SVG with pan, zoom, fit, fullscreen controls
  └─────────────────────┘
```

The backend is a lightweight Express REST API. The frontend is a React + Vite app styled with Tailwind CSS.

---

## 3. GENEOScript Language Syntax

### 3.1 Comments

```
// This is a comment — ignored by the parser
# Also a comment
% Also a comment (Mermaid-style)
```

---

### 3.2 PERSON Block

Define each family member with a `PERSON` block. The ID must be unique and contain no spaces.

```
PERSON <UNIQUE_ID>
NAME   <Full Name>
AGE    <number>
GENDER <M | F>
GEN    <G+3 | G+2 | G+1 | G0 | G-1 | ...>
STATUS <optional text, e.g. "Deceased">
```

**Field rules:**

| Field | Required | Description |
|-------|----------|-------------|
| `PERSON <ID>` | Yes | Unique alphanumeric ID, no spaces. Convention: `ROLE_GEN_NNN` |
| `NAME` | Recommended | Full display name shown inside the node box |
| `AGE` | Optional | Integer. Validator enforces parent must be ≥ child + 15 years |
| `GENDER` | Recommended | `M` (male) or `F` (female). Drives label logic and validation |
| `GEN` | Recommended | Generation level. `G0` = subject, `G+1` = parents, `G+2` = grandparents, `G-1` = children |
| `STATUS` | Optional | Free text, e.g. `Deceased`, `Adopted` |

**ID naming convention (recommended):**

```
ROLE_GEN_NNN

Examples:
  GDF_P2_001   →  Grandfather, Generation +2, person 001
  DAD_P1_001   →  Father, Generation +1, person 001
  SON_G0_001   →  Son, Generation 0 (subject), person 001
  GGF_P3_001   →  Great-grandfather, Generation +3
```

---

### 3.3 RELATION Statement

After all `PERSON` blocks, declare relationships:

```
RELATION <FROM_ID> <RELATION_TYPE> <TO_ID>
```

**Examples:**

```
RELATION DAD_P1_001  MARRIED_TO   MOM_P1_001
RELATION DAD_P1_001  FATHER_OF    SON_G0_001
RELATION MOM_P1_001  MOTHER_OF    SON_G0_001
RELATION SON_G0_001  SIBLING_OF   DAU_G0_001
RELATION DAD_P1_001  ADOPTED_BY   GDF_P2_001
```

---

### 3.4 Complete Example

```geneo
// Small Family — grandparents, parents, 2 children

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

**This produces:**

```
[Govind, 68 (M)] ---"father"--- ●  ---"mother"--- [Savitri, 64 (F)]
                                 |
                               "son"
                                 ↓
[Anita, 39 (F)]  ---"mother"--- ●  ---"father"--- [Ravi, 42 (M)]
                                 |
                    "son" ←──────┴──────→ "daughter"
                     ↓                        ↓
           [Karan, 16 (M)]          [Diya, 13 (F)]
```

---

### 3.5 Visual Language

The generated diagram uses a clear visual grammar:

| Visual element | Meaning |
|---|---|
| White rectangle `["Name, Age (M)"]` | Person node |
| `(M)` suffix in node | Male |
| `(F)` suffix in node | Female |
| Dark filled circle `●` | Couple junction dot — marks a married pair |
| Plain line `---` with `"father"` / `"mother"` label | Spouse connects to the couple dot |
| Arrow `→` with `"son"` / `"daughter"` / `"child"` label | Parent-to-child descent |
| Dashed arrow `-.->` | Non-blood relationship (sibling, cousin, step, godparent, etc.) |
| Right-angle elbow joints | All edges route orthogonally — no diagonal lines |

---

## 4. Relation Types Reference

### Parent / Child (solid arrow `-->`)

| Type | Direction | Meaning |
|------|-----------|---------|
| `FATHER_OF` | Father → Child | Biological or legal father |
| `MOTHER_OF` | Mother → Child | Biological or legal mother |
| `PARENT_OF` | Parent → Child | Generic, gender-neutral |
| `SON_OF` | Son → Parent | Reverse: son of |
| `DAUGHTER_OF` | Daughter → Parent | Reverse: daughter of |
| `CHILD_OF` | Child → Parent | Reverse: generic child of |

### Marriage / Partnership (plain line `---`)

| Type | Meaning |
|------|---------|
| `MARRIED_TO` | Legal or religious marriage |
| `CORE_COUPLE` | Primary/highlighted couple (bold line) |

### Lateral / Non-blood (dashed arrow `-.->`)

| Type | Meaning |
|------|---------|
| `SIBLING_OF` | Brother or sister |
| `BROTHER_OF` | Specifically male sibling |
| `SISTER_OF` | Specifically female sibling |
| `COUSIN_OF` | First cousin |
| `HALF_SIBLING` | Shares one parent |
| `STEP_PARENT` | Step-parent relationship |
| `STEP_CHILD` | Step-child relationship |
| `ADOPTIVE_PARENT` | Legal adoptive parent |
| `ADOPTED_BY` | Reverse: adopted by |
| `GODPARENT_OF` | Godparent |
| `GODCHILD_OF` | Reverse: godchild of |

---

## 5. Real-World Use Cases

### 5.1 Indian Wedding Ceremonies
The primary use case. During Indian weddings, priests, pandits, event managers, and families need to document the exact lineage of both bride and groom. GENEOScript lets you type in both family trees, compile them into a single combined diagram, and print or share it digitally.

- Groom's side and bride's side on one combined canvas
- Export as PDF-ready SVG or high-resolution PNG for the wedding album
- Share the tree digitally with relatives who can't attend

### 5.2 Genealogy Research
Family historians and genealogists can document multi-generational trees (3–5+ generations) in a script that is version-controllable, diff-able, and shareable as plain text.

- Store as a `.gen` text file — can be committed to Git
- Import/export to JSON for integration with other genealogy databases
- The validator catches inconsistencies (impossible ages, gender mismatches)

### 5.3 Hospital / Medical Records
Doctors often need a quick family medical history tree to understand hereditary conditions. A GENEOScript tree documents lineage clearly without requiring specialized medical software.

- Attach the exported PNG to patient records
- Use GEN levels to quickly identify 1st-degree vs 2nd-degree relatives

### 5.4 Legal & Estate Planning
Lawyers and estate planners document heirs, dependents, and legal relationships. The script format is unambiguous and auditable.

- Blended family support covers step-children, adoptive parents, half-siblings
- Export as Mermaid Markdown — embeds directly into legal documents or Notion pages

### 5.5 School & Academic Projects
Students studying family structures, anthropology, or genealogy can quickly build family tree assignments. Teachers can distribute the `.gen` format as a structured assignment template.

### 5.6 Religious & Temple Records
Temples and religious organizations maintain family lineage records (Kuldeep patra, Vanshavali). GENEOScript provides a standard format for digitizing these records.

### 5.7 Software Development (Domain Modeling)
Developers can use GENEOScript to model entity relationships, inheritance hierarchies, or organizational trees wherever a human-readable, text-based format is preferred over GUI tools.

---

## 6. Supported Ceremony Events

GENEOScript includes 10 built-in Indian ceremony presets, each with its own accent colour and layout mode:

| Event | Mode | Accent | Description |
|-------|------|--------|-------------|
| Wedding | Dual canvas | Lime green | Groom + Bride trees side by side |
| Engagement (Sagai) | Single | Purple | Engagement ceremony family |
| Mundan | Single | Sky blue | First haircut ceremony |
| Namkaran | Single | Blue | Baby naming ceremony |
| Annaprashan | Single | Orange | First rice-feeding ceremony |
| Vastu Puja | Single | Green | House-warming ceremony |
| Upanayana | Single | Indigo | Sacred thread / Janeu ceremony |
| Godh Bharai | Single | Pink | Baby shower |
| Birthday | Single | Amber | Birthday celebration |
| Custom Event | Single | Grey | Any other occasion |

The **Wedding** mode is the flagship feature — it renders both families on a single combined canvas, making it immediately usable for printing wedding invitations, distributing to guests, or for the officiating priest.

---

## 7. Why GENEOScript is Better Than Other Platforms

### Comparison table

| Feature | GENEOScript | FamilySearch | MyHeritage | Canva / Draw.io | Raw Mermaid |
|---------|-------------|--------------|------------|-----------------|-------------|
| Text/code-first input | ✅ | ❌ GUI only | ❌ GUI only | ❌ GUI only | ✅ but no family model |
| Instant live preview | ✅ | Slow cloud sync | Slow cloud sync | ✅ | ✅ |
| Works fully offline | ✅ (after load) | ❌ cloud-required | ❌ cloud-required | Partial | ✅ |
| No account / login | ✅ | ❌ | ❌ | ❌ | ✅ |
| Export to SVG/PNG/JPG | ✅ | Limited | Paid | ✅ | Manual |
| Export to Markdown | ✅ | ❌ | ❌ | ❌ | Manual |
| Indian ceremony presets | ✅ 10 presets | ❌ | ❌ | ❌ | ❌ |
| Validation rules | ✅ age/gender/gen | Basic | Basic | ❌ | ❌ |
| Version-control friendly | ✅ plain text .gen | ❌ binary/cloud | ❌ | ❌ | ✅ |
| Round-trip import/export | ✅ | ❌ | Partial | ❌ | ✅ |
| Free to use | ✅ | ✅ (limited) | ❌ freemium | ❌ freemium | ✅ |
| Blended/step families | ✅ full support | Partial | Partial | Manual | Manual |
| Circular ancestry detection | ✅ | ❌ | ❌ | ❌ | ❌ |

### Why text-based wins for families

1. **Speed** — Typing is faster than dragging boxes. A 3-generation family tree takes ~2 minutes to write vs ~15 minutes in a GUI tool.
2. **Shareable by text message** — A `.gen` file is plain text. You can send it over WhatsApp and the recipient can compile it instantly.
3. **Diff-able** — When a family member's information changes, you can see exactly what was updated using any text diff tool.
4. **No proprietary lock-in** — The `.gen` format is plain text. If the app disappears tomorrow, your data is still readable.
5. **Programmer-friendly** — Genealogy data can be generated programmatically and fed into GENEOScript for bulk tree generation.

---

## 8. Project Directory Structure

```
GENEOScript/
│
├── projectinfo.md              ← This documentation file
├── index.html                  ← Legacy standalone HTML reference page
│
├── backend/                    ← Node.js + Express REST API
│   ├── server.js               ← App entry point, mounts all routes
│   ├── package.json            ← Backend dependencies (express, cors, nodemon)
│   │
│   ├── routes/
│   │   ├── geneoscript.js        ← POST /api/geneoscript/* (compile, parse, validate, generate)
│   │   ├── import.js           ← POST /api/import/* (json, mermaid)
│   │   └── convert.js          ← POST /api/convert (5-mode converter)
│   │
│   ├── controllers/
│   │   ├── geneoscriptController.js  ← Handles compile / parse / validate / generate
│   │   ├── importController.js     ← Handles JSON and Mermaid file imports
│   │   └── convertController.js   ← Handles all 5 conversion modes
│   │
│   └── services/
│       ├── parserService.js        ← Tokenises GENEOScript text → node/relation model
│       ├── validatorService.js     ← Validates model (age, gender, gen, circular)
│       ├── mermaidService.js       ← Converts model → Mermaid graph TB source
│       ├── importerService.js      ← Parses JSON/Mermaid files → model
│       └── converterService.js     ← Utilities: normalise, modelToGENEOScript, parseJsonInput
│
└── frontend/                   ← React 18 + Vite + Tailwind CSS
    ├── package.json            ← Frontend dependencies
    ├── vite.config.js          ← Vite config (React plugin, proxy to :5000)
    ├── tailwind.config.js      ← Tailwind theme (custom CSS vars for VS Code dark theme)
    ├── index.html              ← HTML entry point, loads Mermaid from CDN
    │
    └── src/
        ├── main.jsx            ← React root, mounts <App />
        ├── App.jsx             ← Root component: state, compile flow, modal orchestration
        ├── index.css           ← Global styles, CSS variables, VS Code-inspired dark theme
        │
        ├── constants/
        │   ├── samples.js      ← 8 built-in GENEOScript sample scripts
        │   └── events.js       ← 10 ceremony event presets (name, colour, dual flag)
        │
        ├── hooks/
        │   └── useLocalStorage.js  ← useState persisted to localStorage
        │
        ├── lib/
        │   ├── api.js          ← Fetch wrapper for all backend API calls
        │   └── export.js       ← SVG / PNG / JPG / Markdown / GENEOScript / JSON export
        │
        └── components/
            ├── Header.jsx          ← Top bar: project name, theme selector, compile button
            ├── Sidebar.jsx         ← Explorer panel: samples, import, export, tools
            ├── Editor.jsx          ← Monaco-style textarea with Tab key support, line numbers
            ├── Console.jsx         ← Bottom log panel showing compile results and warnings
            ├── CanvasViewport.jsx  ← SVG canvas with pan/zoom/pinch/fit/fullscreen
            │
            └── modals/
                ├── HelpModal.jsx         ← Full reference documentation modal
                ├── MermaidModal.jsx      ← View the generated Mermaid source code
                ├── MermaidEditorModal.jsx← Direct Mermaid code editor with live preview
                └── ConverterModal.jsx    ← 5-mode syntax converter
```

---

## 9. File-by-File Reference

### Backend

#### `backend/server.js`
Application entry point. Creates an Express app, registers CORS and JSON body parser middleware, mounts the three route groups, exposes a `/api/health` ping endpoint, and starts listening on `PORT` (default 5000).

#### `backend/routes/geneoscript.js`
Mounts four routes under `/api/geneoscript`:
- `POST /compile` — full pipeline: parse → validate → generate Mermaid
- `POST /parse` — parser only, returns raw model
- `POST /validate` — validator only, takes a model object
- `POST /generate` — Mermaid generator only, takes a model object

#### `backend/routes/import.js`
- `POST /api/import/json` — accepts `{ text }` JSON string, returns model + mermaidCode
- `POST /api/import/mermaid` — accepts `{ text }` Mermaid string, returns model + mermaidCode

#### `backend/routes/convert.js`
- `POST /api/convert` — accepts `{ mode, input }`, returns `{ output, stats }`

#### `backend/controllers/geneoscriptController.js`
Orchestrates the compile pipeline. On `compile`: parses text, short-circuits on parse errors, runs validator, runs Mermaid generator, returns full result including `validationErrors` and `mermaidCode`.

#### `backend/controllers/importController.js`
Calls `importJSON` or `importMermaid` from the importer service, then calls `generateMermaid` to produce the rendered code. Returns the model plus `mermaidCode`.

#### `backend/controllers/convertController.js`
Validates mode, normalises input, then dispatches to one of five conversion paths using the parser, Mermaid generator, importer, and converter services.

#### `backend/services/parserService.js`
Line-by-line tokeniser. Recognises keywords `PERSON`, `NAME`, `AGE`, `GENDER`, `GEN`, `STATUS`, `RELATION`. Comments (`//`, `#`, `%`) are skipped. Returns `{ nodes[], relations[], parseErrors[] }`.

#### `backend/services/validatorService.js`
Semantic validation on the parsed model:
- Duplicate node IDs → error
- Missing NAME / GENDER / GEN → warning
- Unknown ID in RELATION → error
- Parent age < child age + 15 → error
- FATHER_OF by a non-male node → error
- MOTHER_OF by a non-female node → error
- Parent and child in same generation → warning
- Spouses in different generations → warning
- Circular ancestry (DFS cycle detection) → error

Returns an array of `{ type: 'error'|'warning', message }` objects.

#### `backend/services/mermaidService.js`
The core graph builder. Takes a model and produces Mermaid `graph TB` source:
1. Discovers married couples → creates junction dot nodes (`CP_...`)
2. Maps children to their parents' couple junction dot
3. Creates phantom dots for step-children of a coupled parent (level alignment fix)
4. Emits person nodes with `["Name, Age (M/F)"]` labels
5. Emits `---` plain-line edges with `"father"`/`"mother"` labels for marriage connections
6. Emits `-->` arrow edges with `"son"`/`"daughter"`/`"child"` labels for parent-child
7. Emits `-.->` dashed edges for non-blood relationships
8. Applies white-fill styles to person nodes and dark-fill to junction dots

#### `backend/services/importerService.js`
- `importJSON(jsonStr)` — parses a JSON project file, validates `nodes` and `relations` arrays exist
- `importMermaid(mermaidStr)` — regex-parses Mermaid source; maps edge labels back to relation types (e.g. `"father"` → `FATHER_OF`) for accurate round-trip; skips junction dot nodes

#### `backend/services/converterService.js`
Utility helpers:
- `normalise(text)` — strips BOM, normalises line endings
- `modelToGENEOScript(model)` — serialises a model back to GENEOScript `.gen` format
- `parseJsonInput(text)` — parses JSON input, ensures `relations` array always present

---

### Frontend

#### `frontend/src/main.jsx`
React root. Renders `<App />` into `#root`.

#### `frontend/src/App.jsx`
Root application component. Owns all shared state:
- `script` — editor content (persisted to localStorage)
- `svg`, `mermaid`, `model` — compile output
- `status` — idle / compiling / ok / warning / error
- `consoleLogs` — array of log entries shown in the Console
- `currentTheme` — Mermaid diagram theme (persisted)
- Modal open/close booleans

Key functions:
- `compile(text)` — calls `api.compile`, then `renderMermaid`
- `renderMermaid(code)` — calls `window.mermaid.render` with `stepBefore` curve config
- `handleFileImport` — routes `.gen` files to editor, `.json` to JSON importer, others to Mermaid importer
- `loadSample(key)` — sets editor content and compiles immediately

#### `frontend/src/index.css`
All global CSS. Implements a VS Code–inspired dark theme using CSS custom properties (`--vsc-bg`, `--vsc-text`, `--vsc-border`, `--ec` accent colour, etc.). Contains utility classes for the activity bar, status bar, explorer items, and canvas controls.

#### `frontend/src/constants/samples.js`
Exports `SAMPLES` (8 complete GENEOScript scripts) and `SAMPLE_LABELS` (display names). Loaded by Sidebar for the sample picker and by App for the default boot script.

#### `frontend/src/constants/events.js`
Exports `EVENTS` — 10 ceremony presets each with `name`, `color`, `ecLight`, `dual` (boolean), and `desc`. Used to set the app accent colour and activate dual-canvas mode for Wedding.

#### `frontend/src/hooks/useLocalStorage.js`
Drop-in `useState` replacement that persists its value to `localStorage`. Used for `projectName`, `currentTheme`, and `script`.

#### `frontend/src/lib/api.js`
Thin fetch wrapper. All POST calls go to `/api/*` (proxied to Express on port 5000 in dev). Throws on non-OK responses. Exports `api.compile`, `api.generate`, `api.importJson`, `api.importMermaid`, `api.convert`.

#### `frontend/src/lib/export.js`
Client-side export functions:
- `exportSVG` — downloads raw SVG HTML as `.svg`
- `exportPNG` / `exportJPG` — renders SVG to canvas at 2× resolution, adds GENEOScript watermark, downloads as `.png` / `.jpg`
- `exportMarkdown` — wraps Mermaid code in a ` ```mermaid ``` ` fence block, downloads as `.md`
- `exportGENEOScript` — downloads raw editor text as `.gen`
- `exportJSON` — serialises the project payload (nodes, relations, metadata) as `.json`

#### `frontend/src/components/Header.jsx`
Top application bar. Contains the project name input (editable), Mermaid theme selector, Help button, and the primary Compile button.

#### `frontend/src/components/Sidebar.jsx`
Explorer/settings side panel. Resizable (180–340 px). Sections:
- **Explorer**: sample picker, Clear button
- **Import**: JSON file, Mermaid file
- **Export**: SVG, PNG, JPG, Markdown, GENEOScript, JSON (disabled when no compiled tree)
- **Tools**: View Mermaid code, Converter, Mermaid Editor
- **Settings**: Diagram theme selector

#### `frontend/src/components/Editor.jsx`
The GENEOScript text editor. Features: Tab key inserts 2 spaces, cursor position tracking (reported to status bar), syntax-aware placeholder. Styled to look like a VS Code editor panel.

#### `frontend/src/components/Console.jsx`
Bottom log panel. Shows timestamped messages from the compile pipeline: success summary, validation warnings, parse errors. Each entry is colour-coded (green = success, yellow = warning, red = error, blue = info).

#### `frontend/src/components/CanvasViewport.jsx`
SVG display with full interaction:
- Mouse wheel: zoom toward cursor
- Click + drag: pan
- Two-finger pinch: mobile zoom
- Fit button: auto-scales and centres tree
- 1:1 button: resets to 100%
- Fullscreen button: uses browser Fullscreen API
- Auto-fits every time a new SVG is compiled

#### `frontend/src/components/modals/HelpModal.jsx`
In-app documentation modal with 8 tabbed sections: Overview, Mermaid Syntax, Edge Types, Node Styling, Events, Canvas Controls, Import/Export, Full Example.

#### `frontend/src/components/modals/MermaidModal.jsx`
Simple read-only modal that shows the raw generated Mermaid source code. Includes a Copy button. Useful for pasting into other Mermaid-compatible tools (GitHub, Obsidian, Notion).

#### `frontend/src/components/modals/MermaidEditorModal.jsx`
Advanced Mermaid code editor with split-panel live preview. Allows direct editing of the generated Mermaid code, rendering it instantly, and loading the result back into the GENEOScript editor via round-trip conversion.

#### `frontend/src/components/modals/ConverterModal.jsx`
5-mode batch converter:
- `GENEOScript → JSON`
- `GENEOScript → Mermaid`
- `Mermaid → GENEOScript`
- `JSON → Mermaid`
- `JSON → GENEOScript`

Input can be pasted manually or pulled from the active editor. Output can be copied or loaded directly into the editor.

---

## 10. API Reference

All requests use `Content-Type: application/json`. Base URL: `http://localhost:5000/api`

---

### POST `/geneoscript/compile`

Full pipeline: parse → validate → generate Mermaid.

**Request:**
```json
{ "text": "PERSON ...\nRELATION ..." }
```

**Response (success):**
```json
{
  "success": true,
  "model": { "nodes": [...], "relations": [...] },
  "mermaidCode": "graph TB\n  ...",
  "validationErrors": [{ "type": "warning", "message": "..." }],
  "parseErrors": []
}
```

**Response (parse error):**
```json
{
  "success": false,
  "parseErrors": ["Line 3: PERSON missing ID"],
  "mermaidCode": null,
  "validationErrors": []
}
```

---

### POST `/geneoscript/generate`

Mermaid generator only. Accepts an existing model.

**Request:**
```json
{ "nodes": [...], "relations": [...] }
```

**Response:**
```json
{ "mermaidCode": "graph TB\n  ..." }
```

---

### POST `/import/json`

Import a JSON project file.

**Request:**
```json
{ "text": "{\"nodes\":[...],\"relations\":[...]}" }
```

**Response:**
```json
{ "nodes": [...], "relations": [...], "mermaidCode": "graph TB\n  ..." }
```

---

### POST `/import/mermaid`

Import a Mermaid `.mmd` / `.md` file.

**Request:**
```json
{ "text": "graph TB\n  A --> B\n  ..." }
```

**Response:**
```json
{ "nodes": [...], "relations": [...], "mermaidCode": "graph TB\n  ..." }
```

---

### POST `/convert`

**Request:**
```json
{ "mode": "geneo2json", "input": "PERSON ..." }
```

**Modes:**

| Mode | Input format | Output format |
|------|-------------|---------------|
| `geneo2json` | GENEOScript | JSON |
| `geneo2mermaid` | GENEOScript | Mermaid |
| `mermaid2geneo` | Mermaid | GENEOScript |
| `json2mermaid` | JSON project | Mermaid |
| `json2geneo` | JSON project | GENEOScript |

**Response:**
```json
{ "output": "...", "stats": "6 persons, 8 relations" }
```

---

### GET `/health`

```json
{ "status": "ok", "timestamp": "2026-06-02T10:00:00.000Z" }
```

---

## 11. Running the Project

### Prerequisites
- Node.js 18+
- npm 9+

### Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### Start development servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev       # uses nodemon for auto-reload

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev       # uses Vite dev server with HMR
```

Open `http://localhost:5173` in your browser.

### Build for production

```bash
cd frontend
npm run build     # outputs to frontend/dist/
```

Serve `frontend/dist/` with any static file server. The backend should be deployed separately (or reverse-proxied at `/api`).

### Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Express server port |

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + Enter` | Compile / re-render the tree |
| `Tab` (in editor) | Insert 2 spaces |
| Mouse wheel | Zoom in/out toward cursor |
| Click + drag (canvas) | Pan |
| Two-finger pinch (touch) | Zoom |

---

*GENEOScript — Making family trees as easy as writing a list.*
