function importJSON(jsonStr) {
  let data;
  try { data = JSON.parse(jsonStr); } catch (e) { throw new Error('Invalid JSON: ' + e.message); }
  if (!data.nodes || !data.relations) throw new Error('JSON must have "nodes" and "relations" arrays');
  return { nodes: data.nodes, relations: data.relations, projectName: data.projectName || '', version: data.version || '1.0', settings: data.settings || {} };
}

function importMermaid(mermaidStr) {
  const nodes = [], relations = [], nodeSet = new Set();
  const EDGES = [
    { re: /^(\w+)\s*-->\s*\|?"?([^"|]*)"?\|?\s*(\w+)/,  type: 'PARENT_OF'    },
    { re: /^(\w+)\s*<--\s*\|?"?([^"|]*)"?\|?\s*(\w+)/,  type: 'CHILD_OF'     },
    { re: /^(\w+)\s*===>\s*\|?"?([^"|]*)"?\|?\s*(\w+)/, type: 'CORE_COUPLE'  },
    { re: /^(\w+)\s*---\s*\|?"?([^"|]*)"?\|?\s*(\w+)/,  type: 'MARRIED_TO'   },
    { re: /^(\w+)\s*-\.->\s*\|?"?([^"|]*)"?\|?\s*(\w+)/,type: 'STEP_RELATION' },
  ];

  for (const raw of mermaidStr.split('\n')) {
    const line = raw.trim();
    if (!line || /^(graph|subgraph|end|style|classDef|class |%%)/.test(line)) continue;

    const nm = line.match(/^(\w+)\[["'](.+?)["']\]$/) || line.match(/^(\w+)\(["'](.+?)["']\)$/);
    if (nm && !line.includes('-->') && !line.includes('---') && !line.includes('==>') && !line.includes('-.-')) {
      if (!nodeSet.has(nm[1])) { nodeSet.add(nm[1]); nodes.push({ id: nm[1], name: nm[2], age: null, gender: '', generation: '', status: '' }); }
      continue;
    }

    for (const { re, type } of EDGES) {
      const m = line.match(re);
      if (m) {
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
