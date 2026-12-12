const BASE = '/api'

async function post(endpoint, body) {
  const res = await fetch(`${BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const api = {
  compile:       (text)        => post('/geneoscript/compile',  { text }),
  generate:      (model)       => post('/geneoscript/generate', model),
  importJson:    (text)        => post('/import/json',        { text }),
  importMermaid: (text)        => post('/import/mermaid',     { text }),
  convert:       (mode, input) => post('/convert',            { mode, input }),
}
