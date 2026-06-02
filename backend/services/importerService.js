function importJSON(jsonStr) {
  let data;
  try { data = JSON.parse(jsonStr); } catch (e) { throw new Error('Invalid JSON: ' + e.message); }
  if (!data.nodes || !data.relations) throw new Error('JSON must have "nodes" and "relations" arrays');
  return { nodes: data.nodes, relations: data.relations, projectName: data.projectName || '', version: data.version || '1.0', settings: data.settings || {} };
}

// Maps edge labels back to relation types for round-trip accuracy
const LABEL_TYPE = {
  father:'FATHER_OF', mother:'MOTHER_OF', parent:'PARENT_OF',
  son:'SON_OF', daughter:'DAUGHTER_OF', child:'CHILD_OF',
  married:'MARRIED_TO', spouse:'MARRIED_TO', partner:'CORE_COUPLE',
  sibling:'SIBLING_OF', brother:'BROTHER_OF', sister:'SISTER_OF',
  cousin:'COUSIN_OF', 'half-sibling':'HALF_SIBLING',
  'step-parent':'STEP_PARENT', 'step-child':'STEP_CHILD',
  adoptive:'ADOPTIVE_PARENT', adopted:'ADOPTED_BY',
  godparent:'GODPARENT_OF', godchild:'GODCHILD_OF',
};

function importMermaid(mermaidStr) {
  const nodes = [], relations = [], nodeSet = new Set();
  const EDGES = [
    { re: /^(\w+)\s*-->\s*\|?"?([^"|]*)"?\|?\s*(\w+)/,  base: 'PARENT_OF'  },
    { re: /^(\w+)\s*<--\s*\|?"?([^"|]*)"?\|?\s*(\w+)/,  base: 'CHILD_OF'   },
    { re: /^(\w+)\s*===>\s*\|?"?([^"|]*)"?\|?\s*(\w+)/, base: 'CORE_COUPLE'},
    { re: /^(\w+)\s*---\s*\|?"?([^"|]*)"?\|?\s*(\w+)/,  base: 'MARRIED_TO' },
    { re: /^(\w+)\s*-\.->\s*\|?"?([^"|]*)"?\|?\s*(\w+)/,base: 'SIBLING_OF' },
  ];

  for (const raw of mermaidStr.split('\n')) {
    const line = raw.trim();
    if (!line || /^(graph|subgraph|end|style|classDef|class |%%)/.test(line)) continue;

    const nm = line.match(/^(\w+)\[["'](.+?)["']\]$/) || line.match(/^(\w+)\(["'](.+?)["']\)$/);
    if (nm && !line.includes('-->') && !line.includes('---') && !line.includes('==>') && !line.includes('-.-')) {
      if (!nodeSet.has(nm[1])) { nodeSet.add(nm[1]); nodes.push({ id: nm[1], name: nm[2], age: null, gender: '', generation: '', status: '' }); }
      continue;
    }

    for (const { re, base } of EDGES) {
      const m = line.match(re);
      if (m) {
        const label = m[2].trim().toLowerCase();
        const type  = LABEL_TYPE[label] || base;
        relations.push({ from: m[1], to: m[3], type });
        for (const id of [m[1], m[3]])
          if (!nodeSet.has(id)) { nodeSet.add(id); nodes.push({ id, name: id, age: null, gender: '', generation: '', status: '' }); }
        break;
      }
    }
  }
  return { nodes, relations };
}

module.exports = { importJSON, importMermaid };
