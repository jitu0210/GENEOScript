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
4. [How it works](#4-how-it-works)
5. [Using the app (walkthrough)](#5-using-the-app-walkthrough)
6. [The GENEOScript language](#6-the-geneoscript-language)
7. [Relationship types reference](#7-relationship-types-reference)
8. [Validation rules](#8-validation-rules)
9. [Import, Export & Converters](#9-import-export--converters)
10. [Keyboard shortcuts](#10-keyboard-shortcuts)
11. [Architecture](#11-architecture)
12. [Algorithms & diagram layout](#12-algorithms--diagram-layout)
13. [Tech stack](#13-tech-stack)
14. [Credits](#14-credits)

---

## 1. Who is this for?

GENEOScript is designed to be usable by **two very different audiences**:

**Non-technical users** — priests/pandits, wedding planners, families, teachers,
students, genealogists and record keepers. If you can fill in a form with lines like
`NAME`, `AGE`, `GENDER`, you can build a family tree. There is no dragging and no
special software to learn.

**Developers** — a clean, full-stack reference project that turns structured text into
a rendered diagram, with a friendly UI for writing, previewing and exporting.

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
| **Editor** | Clean code editor with line numbers, active-line highlight, minimap, Tab = 2 spaces, cursor line/column |
| **Compile** | One-click or `Ctrl+Enter` — turns your script into a rendered tree |
| **Diagrams** | Auto-laid-out top-down tree with marriage junction dots, labelled edges (`father`, `mother`, `son`, …), right-angle routing |
| **Canvas** | Wheel zoom toward cursor, drag to pan, pinch-to-zoom on touch, **Fit**, **1:1**, fullscreen |
| **Validation** | Catches duplicate IDs, age problems, gender mismatches, generation gaps and circular ancestry — errors vs warnings |
| **Samples** | 8 ready-made family scripts (nuclear, joint, extended, blended, multi-generational, …) |
| **Search** | Search persons by name/ID and jump to the match on the canvas |
| **Find Relationship** | Pick any two people and see the chain of relationships connecting them |
| **Import** | JSON project files, Mermaid files, and raw `.gen` scripts |
| **Export** | SVG, PNG, JPG, Markdown (Mermaid), `.gen`, JSON project |
| **Converters** | Convert between GENEOScript, Mermaid and JSON |
| **Mermaid tools** | View the generated Mermaid, and a live Mermaid code editor with preview |
| **Share** | Create a shareable link that contains the current tree |
| **Undo/Redo** | Full edit history |
| **Themes** | Multiple diagram themes |
| **Auto-save** | Your work is saved in your browser automatically |

---

## 3. Quick Start

### Prerequisites
- **Node.js 18+** and **npm 9+**
- A modern browser (Chrome, Edge, Firefox, Safari)

### Run locally

You need **two terminals** (frontend + backend).

```bash
# Terminal 1 — Backend
cd backend
npm install
npm run dev
```

```bash
# Terminal 2 — Frontend
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Run with Docker

```bash
docker compose up --build
```

Then open **http://localhost:5173**.

### First steps in the app
1. The app boots with a default sample, or pick one from **Explorer → Samples** → **Load Sample**.
2. Edit the script in the left editor.
3. Press **▶ Compile** (or `Ctrl+Enter`).
4. Pan/zoom the tree, then use **Export** to download SVG/PNG/JPG/Markdown/`.gen`/JSON.

---

## 4. How it works

```
   Your GENEOScript  ──▶  Parse  ──▶  Validate  ──▶  Generate diagram source
                                                            │
                       Canvas view  ◀──  Render  ◀──────────┘
```

1. **Write** — you author `PERSON` and `RELATION` blocks in the editor.
2. **Compile** — the script is read into a structured model of people and relationships.
3. **Validate** — sensible family rules are checked and any problems are reported.
4. **Generate** — the model is turned into a diagram definition.
5. **Render** — the diagram is drawn as an interactive, zoomable tree.
6. **Export** — save it as an image, Markdown, script or project file.

The result is the same script always producing the same clean diagram.

---

## 5. Using the app (walkthrough)

The interface is laid out like a modern code editor: a sidebar, an editor pane, a
preview canvas, a bottom log panel and a status bar.

### Layout
- **Top bar** — project name, status indicator, theme selector, **Help**, **Share**, and the primary **▶ Compile** button.
- **Sidebar / Explorer** — collapsible sections:
  - **Samples** — 8 built-in scripts + *Load Sample*.
  - **Import** — JSON project, Mermaid file.
  - **Export** — SVG, PNG, JPG, Markdown, GENEOScript (`.gen`), JSON project.
  - **Tools** — Find Relationship, View Mermaid Code, Syntax Converter, Mermaid Editor.
  - **Tree Stats** — persons, relations, male/female counts, oldest/youngest, per-generation bar chart.
  - **Search** — find a person by name or ID.
  - **Settings** — diagram theme.
- **Editor pane** — where you write GENEOScript.
- **Preview pane** — the rendered tree with zoom / Fit / 1:1 / fullscreen controls.
- **Log panel (bottom)** — compile messages, warnings and errors, colour-coded for quick reading.
- **Status bar** — compile status, cursor position and current zoom level.

### The compile loop
1. Type or load a script.
2. Click **▶ Compile** or press **Ctrl+Enter**.
3. On success the tree renders and auto-fits; the log shows a summary plus any warnings.
4. On syntax problems, rendering is skipped and errors are shown.
5. On warnings, the tree still renders but the issues are flagged.

### Search & highlight
Use **Search** to find a person by name or ID. Selecting a result highlights that node
on the canvas and brings it into view.

### Find Relationship
Open **Tools → Find Relationship**, choose two people, and the app shows the chain of
relationships connecting them (e.g. *"Karan is the son of Ravi, who is …"*).

### Share
**Share** creates a link that contains the current tree; send it to anyone and they can
open and view the same tree.

---

## 6. The GENEOScript language

A GENEOScript file is plain text, usually saved with the extension **`.gen`**.

### 6.1 Comments
Any of these comment styles are ignored:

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
> from either person's point of view; the app normalises them into the diagram.

---

## 8. Validation rules

The app checks your script on every compile. **Errors** stop the diagram from being
produced and **warnings** let it render but flag the issue.

| # | Rule | Type | Description |
|---|------|------|-------------|
| 1 | Duplicate ID | Error | No two `PERSON` blocks may share an ID |
| 2 | Missing fields | Warning | `NAME`, `GENDER`, `GEN` are recommended |
| 3 | Age rule | Error | Parent must be ≥ child age **+ 15** |
| 4 | Gender rule | Error | `FATHER_OF` needs `M`; `MOTHER_OF` needs `F` |
| 5 | Generation rule | Warning | Parent `GEN` should be exactly 1 higher than child |
| 6 | Marriage rule | Warning | Spouses should share the same `GEN` |
| 7 | Circular ancestry | Error | Ancestor chain may not loop back to itself |

> Multiple warnings/errors are reported together so you can fix a batch in one pass.

---

## 9. Import, Export & Converters

### Import
| Format | Behaviour |
|--------|-----------|
| `.json` project | Loads a saved project and renders the tree |
| Mermaid (`.mmd` / `.md`) | Loads a Mermaid diagram, re-renders it |
| `.gen` | Loads a GENEOScript file into the editor |

### Export
| Format | Best for |
|--------|----------|
| **SVG** | Presentations, print, web embedding |
| **PNG** | WhatsApp, email (high resolution, watermark) |
| **JPG** | Smaller files with a white background |
| **Markdown** | GitHub README, Notion, Obsidian (Mermaid block) |
| **GENEOScript** | The raw editor text → `.gen` |
| **JSON project** | Saving/sharing progress, re-importable |

### Converters (Tools → Syntax Converter)
Convert between the three formats; input can be pasted or pulled from the editor, and
output can be copied or loaded back into the editor.

| Conversion |
|------------|
| GENEOScript → JSON |
| GENEOScript → Mermaid |
| Mermaid → GENEOScript |
| JSON → Mermaid |
| JSON → GENEOScript |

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

## 11. Architecture

GENEOScript is a **decoupled client–server application** built as a **layered, 3-tier
system** with a **compiler-style processing pipeline** at its core.

### High-level shape

```
┌─────────────── Presentation (Browser SPA) ───────────────┐
│  UI components  →  editor state  →  API client           │
│        ▲                                  │              │
│  SVG canvas  ←  Mermaid renderer  ←  diagram source      │
└───────────────────────────────────────────┼─────────────┘
                                             │ JSON over HTTP
                                             ▼
┌─────────────── Application (REST API) ───────────────────┐
│  Routes  →  Controllers  →  Services                     │
│                 Parser → Validator → Generator           │
└──────────────────────────────────────────────────────────┘
```

### Layers & patterns

| Layer | Role | Style |
|-------|------|-------|
| Presentation | React single-page app, component-based UI, one-way data flow | Component-based |
| Client state | Editor, preferences and history held in the browser | Centralized state + hooks |
| API | Node.js + Express exposes JSON endpoints | REST, layered (routes → controllers → services) |
| Domain core | Parse → Validate → Generate | Pipeline / compiler (pipes-and-filters) |
| Rendering | Diagram source → SVG | Delegated rendering |
| Packaging | Static frontend + API, containerized | Client–server, same-origin |

### Key architectural characteristics
- **Stateless backend** — no database or sessions; every request is a pure
  input → output transformation, which keeps it simple to scale and reason about.
- **Separation of concerns** — parsing, validation and diagram generation are
  independent stages that can run on their own or chained together.
- **Single source of truth** — the written script is authoritative; the internal
  model and diagram are derived artifacts that can always be regenerated.
- **Client-owned state & rendering** — the browser handles the working state,
  rendering and file exports.
- **Text-first, portable data** — outputs are human-readable text/exports with no
  proprietary lock-in.

---

## 12. Algorithms & diagram layout

### Parsing (lexing)
A **deterministic, single-pass, line-oriented tokenizer**. Each non-empty, non-comment
line is split on whitespace; the first token selects a keyword (`PERSON`, `NAME`,
`RELATION`, …) and a keyword dispatch builds the model. Cost is **O(n)** in the number
of lines.

### Data model
The parsed result is a **directed graph**:
- **Nodes** — persons, held in a **hash map keyed by unique ID** for O(1) lookups.
- **Edges** — relations (`from → type → to`) stored as a list and expanded into an
  **adjacency map** when algorithms need neighbourhoods.

### Validation
- **Local constraint checks** per edge (age ≥ child + 15, gender match, generation
  gap, spouse same generation): **O(V + E)**.
- **Duplicate-ID detection** via a hash set.
- **Circular-ancestry detection** — a **depth-first search (DFS)** with a recursion /
  visit stack (grey–black colouring) flags any back edge that closes a cycle: **O(V + E)**.

### Diagram generation
1. **Couple discovery** — marriage edges are grouped and de-duplicated (unordered-pair
   set) into one **junction node** per couple.
2. **Parent → child mapping** — each child's parent set is matched against couples; if
   both parents are a couple, the child attaches to that couple's junction node.
3. **Phantom (alignment) nodes** — a single-parent child of a coupled parent gets an
   intermediate placeholder so it settles on the right rank instead of floating a level
   too high.
4. **Edge emission** — solid, dashed and labelled edges encode blood vs. non-blood vs.
   marriage links.

Overall cost is **O(V + E)** using hash maps.

### Layout (the hard part)
Final node positions are produced by **Mermaid's flowchart engine, which uses Dagre** —
a **layered / hierarchical (Sugiyama-style) graph layout**:
1. **Cycle removal**, then **rank / layer assignment** (generations become rows).
2. **Ordering within layers** to minimize edge crossings.
3. **Coordinate assignment**.
4. **Orthogonal edge routing** (right-angle elbows, no diagonals).

Generation exploits a subtle trick: marriage links are emitted as **undirected edges**,
which the layout engine treats as *same-rank* constraints — so spouses line up on one
row automatically, even when they have no parents defined.

### Other algorithms
- **Relationship finder** — **breadth-first search (BFS)** over the relation graph
  treated as undirected, returning the **shortest chain** between two people: **O(V + E)**.
- **Search** — substring match over names/IDs: **O(V)** per query.
- **Undo / redo** — **bounded stack** history with **debounced snapshots** so rapid
  keystrokes batch into single steps.
- **Reverse import** — pattern matching over diagram lines to rebuild the graph.
- **Raster export** — vector SVG is drawn to a **canvas bitmap at 2×** for crisp
  PNG/JPG output.

---

## 13. Tech stack

- **Frontend:** React, Vite, Tailwind CSS
- **Diagram rendering:** Mermaid (layered graph layout via Dagre)
- **Backend:** Node.js, Express
- **Packaging:** Docker

---

## 14. Credits

**GENEOScript v1.0** — a code-first way to build, view and share family trees.

> *Making family trees as easy as writing a list.*
