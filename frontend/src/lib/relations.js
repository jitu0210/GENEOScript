/* ── Relationship path finder (BFS) ─────────────────────────────────── */

const REL_LABEL = {
  FATHER_OF:       { fwd: 'father of',         rev: 'child of' },
  MOTHER_OF:       { fwd: 'mother of',          rev: 'child of' },
  PARENT_OF:       { fwd: 'parent of',          rev: 'child of' },
  CHILD_OF:        { fwd: 'child of',           rev: 'parent of' },
  SON_OF:          { fwd: 'son of',             rev: 'parent of' },
  DAUGHTER_OF:     { fwd: 'daughter of',        rev: 'parent of' },
  MARRIED_TO:      { fwd: 'married to',         rev: 'married to' },
  CORE_COUPLE:     { fwd: 'partner of',         rev: 'partner of' },
  SIBLING_OF:      { fwd: 'sibling of',         rev: 'sibling of' },
  BROTHER_OF:      { fwd: 'brother of',         rev: 'sibling of' },
  SISTER_OF:       { fwd: 'sister of',          rev: 'sibling of' },
  COUSIN_OF:       { fwd: 'cousin of',          rev: 'cousin of' },
  HALF_SIBLING:    { fwd: 'half-sibling of',    rev: 'half-sibling of' },
  STEP_PARENT:     { fwd: 'step-parent of',     rev: 'step-child of' },
  STEP_CHILD:      { fwd: 'step-child of',      rev: 'step-parent of' },
  ADOPTIVE_PARENT: { fwd: 'adoptive parent of', rev: 'adopted by' },
  ADOPTED_BY:      { fwd: 'adopted by',         rev: 'adoptive parent of' },
  GODPARENT_OF:    { fwd: 'godparent of',       rev: 'godchild of' },
  GODCHILD_OF:     { fwd: 'godchild of',        rev: 'godparent of' },
}

export function relLabel(type, fwd) {
  const entry = REL_LABEL[type]
  if (!entry) return type.toLowerCase().replace(/_/g, ' ')
  return fwd ? entry.fwd : entry.rev
}

/**
 * BFS over the relation graph (bidirectional).
 * Returns array of { fromId, toId, type, fwd } steps, or null if unreachable.
 */
export function findRelationPath(nodes, relations, fromId, toId) {
  if (fromId === toId) return []

  const adj = new Map()
  nodes.forEach(n => adj.set(n.id, []))
  relations.forEach(r => {
    adj.get(r.from)?.push({ id: r.to,   type: r.type, fwd: true  })
    adj.get(r.to)?.push(  { id: r.from, type: r.type, fwd: false })
  })

  const visited = new Set([fromId])
  const queue = [{ id: fromId, path: [] }]

  while (queue.length) {
    const { id, path } = queue.shift()
    for (const edge of (adj.get(id) || [])) {
      if (visited.has(edge.id)) continue
      visited.add(edge.id)
      const step = { fromId: id, toId: edge.id, type: edge.type, fwd: edge.fwd }
      const newPath = [...path, step]
      if (edge.id === toId) return newPath
      queue.push({ id: edge.id, path: newPath })
    }
  }

  return null
}

/* ── URL share encoding ──────────────────────────────────────────────── */

export function encodeScript(script) {
  const bytes  = new TextEncoder().encode(script)
  const binary = Array.from(bytes, b => String.fromCharCode(b)).join('')
  return btoa(binary)
}

export function decodeScript(encoded) {
  const binary = atob(encoded)
  const bytes  = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder().decode(bytes)
}
