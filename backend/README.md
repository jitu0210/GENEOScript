# FamScript Backend

Express.js REST API. No database — all data is processed in memory.

## Setup

```bash
npm install
npm run dev     # development (nodemon)
npm start       # production
```

Runs on http://localhost:5000

## Endpoints

| Method | Path                    | Body                   | Returns                          |
|--------|-------------------------|------------------------|----------------------------------|
| POST   | /api/famscript/compile  | { text }               | { success, model, mermaidCode, validationErrors, parseErrors } |
| POST   | /api/famscript/parse    | { text }               | { nodes, relations, parseErrors } |
| POST   | /api/famscript/validate | model                  | { errors }                        |
| POST   | /api/famscript/generate | model                  | { mermaidCode }                   |
| POST   | /api/import/json        | { text }               | model + mermaidCode               |
| POST   | /api/import/mermaid     | { text }               | model + mermaidCode               |
| POST   | /api/convert            | { mode, input }        | { output, stats }                 |
| GET    | /api/health             | —                      | { status, timestamp }             |

### Convert modes
`fam2json` · `fam2mermaid` · `mermaid2fam` · `json2mermaid` · `json2fam`
