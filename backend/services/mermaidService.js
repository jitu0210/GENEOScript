const GEN_LABELS = {
  4:'GEN +4 · Great-Great Grandparents', 3:'GEN +3 · Great Grandparents',
  2:'GEN +2 · Grandparents', 1:'GEN +1 · Parents', 0:'GEN 0 · Self',
  '-1':'GEN -1 · Children', '-2':'GEN -2 · Grandchildren', '-3':'GEN -3 · Great Grandchildren',
};

const EDGE_MAP = {
  PARENT_OF:'-->',FATHER_OF:'-->',MOTHER_OF:'-->',
  CHILD_OF:'<--',SON_OF:'<--',DAUGHTER_OF:'<--',
  MARRIED_TO:'---',CORE_COUPLE:'==>',
  SIBLING_OF:'-.->', BROTHER_OF:'-.->', SISTER_OF:'-.->', COUSIN_OF:'-.->',
  HALF_SIBLING:'-.->', STEP_PARENT:'-.->', STEP_CHILD:'-.->', ADOPTIVE_PARENT:'-.->',
  ADOPTED_BY:'-.->', GODPARENT_OF:'-.->', GODCHILD_OF:'-.->',
};

const REL_LABELS = {
  PARENT_OF:'parent',FATHER_OF:'father',MOTHER_OF:'mother',
  CHILD_OF:'child',SON_OF:'son',DAUGHTER_OF:'daughter',
  MARRIED_TO:'married',CORE_COUPLE:'partner',
  SIBLING_OF:'sibling',BROTHER_OF:'brother',SISTER_OF:'sister',
  COUSIN_OF:'cousin',HALF_SIBLING:'half-sibling',
  STEP_PARENT:'step-parent',STEP_CHILD:'step-child',
  ADOPTIVE_PARENT:'adoptive',ADOPTED_BY:'adopted',
  GODPARENT_OF:'godparent',GODCHILD_OF:'godchild',
};

function parseGenNum(g) {
  if (!g) return 0;
  const m = g.match(/^G([+-]?\d+)$/i);
  return m ? parseInt(m[1], 10) : 0;
}

function safeId(id)    { return (id||'').replace(/[^a-zA-Z0-9_]/g,'_'); }
function safeLabel(t)  { return (t||'').replace(/"/g,"'").replace(/\n/g,' '); }
function sgId(n)       { return n < 0 ? `GEN_N${Math.abs(n)}` : `GEN_P${n}`; }
function sgLabel(n)    { return GEN_LABELS[n] ?? `GEN ${n>=0?'+':''}${n}`; }

function generateMermaid(model) {
  const { nodes, relations } = model;
  if (!nodes || nodes.length === 0) return 'graph TB\n  empty["No persons defined yet"]';

  const groups = new Map();
  for (const node of nodes) {
    const g = parseGenNum(node.generation);
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(node);
  }

  const gens = [...groups.keys()].sort((a,b) => b-a);
  let out = 'graph TB\n';

  for (const g of gens) {
    out += `\n  subgraph ${sgId(g)}["${safeLabel(sgLabel(g))}"]\n`;
    for (const node of groups.get(g)) {
      const nid  = safeId(node.id);
      const name = safeLabel(node.name || node.id);
      const age  = node.age !== null ? `, ${node.age}` : '';
      const gen  = node.gender ? ` (${node.gender})` : '';
      out += `    ${nid}["${name}${age}${gen}"]\n`;
    }
    out += '  end\n';
  }

  out += '\n';
  for (const rel of relations) {
    const fid   = safeId(rel.from), tid = safeId(rel.to);
    const edge  = EDGE_MAP[rel.type] ?? '-.->';
    const label = REL_LABELS[rel.type] ?? rel.type.toLowerCase().replace(/_/g,' ');
    out += `  ${fid} ${edge}|"${label}"| ${tid}\n`;
  }

  out += '\n';
  for (const node of nodes) {
    const nid = safeId(node.id);
    if      (node.gender === 'M') out += `  style ${nid} fill:#3b82f6,color:#fff,stroke:#1d4ed8,stroke-width:2px\n`;
    else if (node.gender === 'F') out += `  style ${nid} fill:#ec4899,color:#fff,stroke:#9d174d,stroke-width:2px\n`;
    else                          out += `  style ${nid} fill:#6b7280,color:#fff,stroke:#374151,stroke-width:2px\n`;
  }

  return out;
}

module.exports = { generateMermaid };
