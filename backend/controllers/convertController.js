const { parseFamScript }   = require('../services/parserService')
const { validateFamScript } = require('../services/validatorService')
const { generateMermaid }  = require('../services/mermaidService')
const { importMermaid }    = require('../services/importerService')
const { normalise, modelToFamScript, parseJsonInput } = require('../services/converterService')

const VALID_MODES = new Set(['fam2json', 'fam2mermaid', 'mermaid2fam', 'json2mermaid', 'json2fam'])

/** POST /api/convert */
exports.convert = (req, res) => {
  const { mode, input } = req.body

  if (!mode || typeof input !== 'string')
    return res.status(400).json({ error: 'mode and input (string) are required' })

  if (!VALID_MODES.has(mode))
    return res.status(400).json({ error: `Unknown mode: "${mode}". Valid modes: ${[...VALID_MODES].join(', ')}` })

  const text = normalise(input)
  if (!text)
    return res.status(400).json({ error: 'Input is empty after normalisation' })

  try {
    let output = ''
    let stats  = ''

    switch (mode) {
      case 'fam2json': {
        const model = parseFamScript(text)
        if (model.parseErrors.length) throw new Error(model.parseErrors[0])
        if (!model.nodes.length)      throw new Error('No PERSON blocks found')
        const warnings = validateFamScript(model)
        output = JSON.stringify({ nodes: model.nodes, relations: model.relations }, null, 2)
        stats  = `${model.nodes.length} persons, ${model.relations.length} relations${warnings.length ? ` · ${warnings.length} warning(s)` : ''}`
        break
      }
      case 'fam2mermaid': {
        const model = parseFamScript(text)
        if (model.parseErrors.length) throw new Error(model.parseErrors[0])
        if (!model.nodes.length)      throw new Error('No PERSON blocks found')
        const warnings = validateFamScript(model)
        output = generateMermaid(model)
        stats  = `${model.nodes.length} persons, ${model.relations.length} relations${warnings.length ? ` · ${warnings.length} warning(s)` : ''}`
        break
      }
      case 'mermaid2fam': {
        const model = importMermaid(text)
        if (!model.nodes.length) throw new Error('No nodes found in Mermaid code')
        output = modelToFamScript(model)
        stats  = `${model.nodes.length} persons, ${model.relations.length} relations`
        break
      }
      case 'json2mermaid': {
        const model = parseJsonInput(text)
        output = generateMermaid(model)
        stats  = `${model.nodes.length} persons`
        break
      }
      case 'json2fam': {
        const model = parseJsonInput(text)
        output = modelToFamScript(model)
        stats  = `${model.nodes.length} persons, ${model.relations.length} relations`
        break
      }
    }

    return res.json({ output, stats })
  } catch (err) {
    return res.status(400).json({ error: err.message })
  }
}
