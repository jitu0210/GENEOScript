function parseGenNum(g) {
  if (!g) return NaN;
  const m = g.match(/^G([+-]?\d+)$/i);
  return m ? parseInt(m[1], 10) : NaN;
}

const PARENT_TYPES  = new Set(['PARENT_OF','FATHER_OF','MOTHER_OF']);
const CHILD_TYPES   = new Set(['CHILD_OF','SON_OF','DAUGHTER_OF']);
const MARRIAGE_TYPES = new Set(['MARRIED_TO','CORE_COUPLE']);

function validateGENEOScript(model) {
  const errors  = [];
  const { nodes, relations } = model;
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  const seen = new Set();
  for (const n of nodes) {
    if (seen.has(n.id)) errors.push({ type: 'error',   message: `Duplicate node ID: "${n.id}"` });
    seen.add(n.id);
    if (!n.name)       errors.push({ type: 'warning', message: `${n.id}: missing NAME` });
    if (!n.gender)     errors.push({ type: 'warning', message: `${n.id}: missing GENDER` });
    if (!n.generation) errors.push({ type: 'warning', message: `${n.id}: missing GEN` });
  }

  for (const rel of relations) {
    const A = nodeMap.get(rel.from);
    const B = nodeMap.get(rel.to);
    if (!A) { errors.push({ type: 'error', message: `Unknown ID in RELATION: "${rel.from}"` }); continue; }
    if (!B) { errors.push({ type: 'error', message: `Unknown ID in RELATION: "${rel.to}"` });  continue; }

    const gA = parseGenNum(A.generation), gB = parseGenNum(B.generation);

    if (PARENT_TYPES.has(rel.type)) {
      if (!isNaN(gA) && !isNaN(gB) && gA !== gB + 1)
        errors.push({ type: 'warning', message: `Generation mismatch: ${A.id} (${A.generation}) PARENT_OF ${B.id} (${B.generation}) — parent should be 1 gen above child` });
      if (A.age !== null && B.age !== null && A.age < B.age + 15)
        errors.push({ type: 'error',   message: `Age rule: ${A.id} (age ${A.age}) must be >= ${B.id} (age ${B.age}) + 15` });
      if (rel.type === 'FATHER_OF' && A.gender && A.gender !== 'M')
        errors.push({ type: 'error',   message: `Gender rule: ${A.id} declared FATHER_OF but GENDER is not M` });
      if (rel.type === 'MOTHER_OF' && A.gender && A.gender !== 'F')
        errors.push({ type: 'error',   message: `Gender rule: ${A.id} declared MOTHER_OF but GENDER is not F` });
    }

    if (CHILD_TYPES.has(rel.type)) {
      if (!isNaN(gA) && !isNaN(gB) && gA !== gB - 1)
        errors.push({ type: 'warning', message: `Generation mismatch: ${A.id} (${A.generation}) CHILD_OF ${B.id} (${B.generation})` });
      if (A.age !== null && B.age !== null && B.age < A.age + 15)
        errors.push({ type: 'error',   message: `Age rule: ${B.id} (age ${B.age}) parent of ${A.id} (age ${A.age}) must be >= child age + 15` });
    }

    if (MARRIAGE_TYPES.has(rel.type) && !isNaN(gA) && !isNaN(gB) && gA !== gB)
      errors.push({ type: 'warning', message: `Marriage rule: ${A.id} (${A.generation}) and ${B.id} (${B.generation}) are in different generations` });
  }

  errors.push(...detectCircular(nodes, relations));
  return errors;
}

function detectCircular(nodes, relations) {
  const errors   = [];
  const children = new Map(nodes.map(n => [n.id, []]));
  for (const rel of relations) {
    if (PARENT_TYPES.has(rel.type)  && children.has(rel.from)) children.get(rel.from).push(rel.to);
    if (CHILD_TYPES.has(rel.type)   && children.has(rel.to))   children.get(rel.to).push(rel.from);
  }
  const visited = new Set(), inStack = new Set(), reported = new Set();
  function dfs(id) {
    if (inStack.has(id) && !reported.has(id)) { reported.add(id); errors.push({ type: 'error', message: `Circular ancestry detected involving: "${id}"` }); return; }
    if (visited.has(id)) return;
    visited.add(id); inStack.add(id);
    for (const c of (children.get(id) || [])) dfs(c);
    inStack.delete(id);
  }
  for (const n of nodes) dfs(n.id);
  return errors;
}

module.exports = { validateGENEOScript };
