const { parseFamScript }   = require('../services/parserService')
const { validateFamScript } = require('../services/validatorService')
const { generateMermaid }  = require('../services/mermaidService')

/** POST /api/famscript/compile */
exports.compile = (req, res) => {
  const { text } = req.body
  if (typeof text !== 'string')
    return res.status(400).json({ error: 'text (string) is required' })

  const model = parseFamScript(text.trim())

  if (model.parseErrors.length)
    return res.json({ success: false, parseErrors: model.parseErrors, model, mermaidCode: null, validationErrors: [] })

  if (!model.nodes.length)
    return res.json({ success: false, parseErrors: ['Editor is empty — write some FamScript first.'], model, mermaidCode: null, validationErrors: [] })

  const validationErrors = validateFamScript(model)
  const mermaidCode      = generateMermaid(model)

  return res.json({ success: true, model, mermaidCode, validationErrors, parseErrors: [] })
}

/** POST /api/famscript/parse */
exports.parse = (req, res) => {
  const { text } = req.body
  if (typeof text !== 'string')
    return res.status(400).json({ error: 'text (string) is required' })
  return res.json(parseFamScript(text))
}

/** POST /api/famscript/validate */
exports.validate = (req, res) => {
  const model = req.body
  if (!model || !Array.isArray(model.nodes))
    return res.status(400).json({ error: 'Valid model with nodes[] required' })
  return res.json({ errors: validateFamScript(model) })
}

/** POST /api/famscript/generate */
exports.generate = (req, res) => {
  const model = req.body
  if (!model || !Array.isArray(model.nodes))
    return res.status(400).json({ error: 'Valid model with nodes[] required' })
  return res.json({ mermaidCode: generateMermaid(model) })
}
