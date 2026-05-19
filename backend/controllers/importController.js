const { importJSON, importMermaid } = require('../services/importerService')
const { generateMermaid }           = require('../services/mermaidService')

/** POST /api/import/json */
exports.fromJSON = (req, res) => {
  const { text } = req.body
  if (typeof text !== 'string')
    return res.status(400).json({ error: 'text (string) is required' })
  try {
    const model      = importJSON(text)
    const mermaidCode = generateMermaid(model)
    return res.json({ ...model, mermaidCode })
  } catch (err) {
    return res.status(400).json({ error: err.message })
  }
}

/** POST /api/import/mermaid */
exports.fromMermaid = (req, res) => {
  const { text } = req.body
  if (typeof text !== 'string')
    return res.status(400).json({ error: 'text (string) is required' })
  try {
    const model      = importMermaid(text)
    const mermaidCode = generateMermaid(model)
    return res.json({ ...model, mermaidCode })
  } catch (err) {
    return res.status(400).json({ error: err.message })
  }
}
