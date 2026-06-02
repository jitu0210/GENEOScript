const EDGE_MAP = {
  SIBLING_OF:'-.->',BROTHER_OF:'-.->',SISTER_OF:'-.->',COUSIN_OF:'-.->',
  HALF_SIBLING:'-.->',STEP_PARENT:'-.->',STEP_CHILD:'-.->',
  ADOPTIVE_PARENT:'-.->',ADOPTED_BY:'-.->',GODPARENT_OF:'-.->',GODCHILD_OF:'-.->',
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

function safeId(id)   { return (id || '').replace(/[^a-zA-Z0-9_]/g, '_'); }
function safeLabel(t) { return (t  || '').replace(/"/g, "'").replace(/\n/g, ' '); }

function parentLabel(gender) {
  return gender === 'M' ? 'father' : gender === 'F' ? 'mother' : 'parent';
}
function childLabel(gender) {
  return gender === 'M' ? 'son' : gender === 'F' ? 'daughter' : 'child';
}

function coupleOfParent(parentId, coupleMap) {
  for (const c of coupleMap.values()) {
    if (c.aId === parentId || c.bId === parentId) return c.dotId;
  }
  return null;
}

function generateMermaid(model) {
  const { nodes, relations = [] } = model;
  if (!nodes || nodes.length === 0) return 'graph TB\n  empty["No persons defined yet"]';

  const nodeById = new Map(nodes.map(n => [n.id, n]));

  // ── 1. Married couples → junction dot ────────────────────────────────────
  const coupleMap = new Map();
  for (const rel of relations) {
    if (rel.type !== 'MARRIED_TO' && rel.type !== 'CORE_COUPLE') continue;
    const key = [rel.from, rel.to].sort().join('|');
    if (!coupleMap.has(key)) {
      coupleMap.set(key, {
        dotId: `CP_${safeId(rel.from)}_${safeId(rel.to)}`,
        aId: rel.from, bId: rel.to,
      });
    }
  }

  // ── 2. Map each child to its parents' couple dot ──────────────────────────
  const childParentIds = new Map();
  for (const rel of relations) {
    if (['FATHER_OF','MOTHER_OF','PARENT_OF'].includes(rel.type)) {
      if (!childParentIds.has(rel.to)) childParentIds.set(rel.to, []);
      childParentIds.get(rel.to).push(rel.from);
    } else if (['CHILD_OF','SON_OF','DAUGHTER_OF'].includes(rel.type)) {
      if (!childParentIds.has(rel.from)) childParentIds.set(rel.from, []);
      childParentIds.get(rel.from).push(rel.to);
    }
  }

  const childDot = new Map();
  for (const [childId, parents] of childParentIds) {
    outer: for (let i = 0; i < parents.length; i++) {
      for (let j = i + 1; j < parents.length; j++) {
        const key = [parents[i], parents[j]].sort().join('|');
        if (coupleMap.has(key)) { childDot.set(childId, coupleMap.get(key).dotId); break outer; }
      }
    }
  }

  // ── 3. Phantom dots for single-parent children of a coupled parent ────────
  // Routes the child one extra level down so it aligns with the couple's
  // shared children instead of floating one rank too high.
  const singleParentDots = new Map(); // parentId → phantomDotId
  for (const rel of relations) {
    const isReverse = ['CHILD_OF','SON_OF','DAUGHTER_OF'].includes(rel.type);
    if (!isReverse && !['FATHER_OF','MOTHER_OF','PARENT_OF'].includes(rel.type)) continue;
    const childId  = isReverse ? rel.from : rel.to;
    const parentId = isReverse ? rel.to   : rel.from;
    if (childDot.has(childId)) continue;
    if (!coupleOfParent(parentId, coupleMap)) continue;
    if (!singleParentDots.has(parentId))
      singleParentDots.set(parentId, `SP_${safeId(parentId)}`);
  }

  // ── 4. Build Mermaid source ───────────────────────────────────────────────
  let out = 'graph TB\n\n';

  // Person nodes — white box, "Name, Age (M)" / "(F)" format (index.html style)
  for (const node of nodes) {
    const nid  = safeId(node.id);
    const name = safeLabel(node.name || node.id);
    const age  = node.age != null ? `, ${node.age}` : '';
    const gend = node.gender ? ` (${node.gender})` : '';
    out += `  ${nid}["${name}${age}${gend}"]\n`;
  }

  // Couple junction dots — plain dark circle, matches index.html: CP_NAME(( ))
  if (coupleMap.size > 0) {
    out += '\n';
    for (const { dotId } of coupleMap.values()) {
      out += `  ${dotId}(( ))\n`;
    }
  }

  // Phantom dots for single-parent children
  if (singleParentDots.size > 0) {
    out += '\n';
    for (const phantomId of singleParentDots.values()) {
      out += `  ${phantomId}(( ))\n`;
    }
  }

  out += '\n';

  // ── 5. Edges ──────────────────────────────────────────────────────────────
  // Visual language (exact match to index.html reference):
  //   ---  plain line  = parent connects to couple dot ("father" / "mother" label)
  //   -->  arrow       = couple dot connects to child  ("son" / "daughter" label)
  //   -.-> dashed      = non-blood relation
  //
  // NOTE: Dagre treats undirected --- edges as same-rank constraints, so both
  // spouses and their couple dot automatically land on the same horizontal row.
  // This is why wives/husbands with no defined parents still align correctly.
  const emitted = new Set();

  for (const rel of relations) {
    const fid = safeId(rel.from);
    const tid = safeId(rel.to);

    if (rel.type === 'MARRIED_TO' || rel.type === 'CORE_COUPLE') {
      const key    = [rel.from, rel.to].sort().join('|');
      const couple = coupleMap.get(key);
      if (!couple) continue;
      const aNode  = nodeById.get(rel.from);
      const bNode  = nodeById.get(rel.to);
      // Always "father"/"mother" — matches index.html reference exactly
      out += `  ${fid} ---|"${parentLabel(aNode?.gender)}"| ${couple.dotId}\n`;
      out += `  ${tid} ---|"${parentLabel(bNode?.gender)}"| ${couple.dotId}\n`;

    } else if (['FATHER_OF','MOTHER_OF','PARENT_OF'].includes(rel.type)) {
      const dot = childDot.get(rel.to);
      if (dot) {
        const pk = `${dot}|${rel.to}`;
        if (!emitted.has(pk)) {
          emitted.add(pk);
          out += `  ${dot} -->|"${childLabel(nodeById.get(rel.to)?.gender)}"| ${tid}\n`;
        }
      } else {
        const phantom = singleParentDots.get(rel.from);
        if (phantom) {
          const pk = `${phantom}|${tid}`;
          if (!emitted.has(pk)) {
            emitted.add(pk);
            out += `  ${phantom} -->|"${childLabel(nodeById.get(rel.to)?.gender)}"| ${tid}\n`;
          }
        } else {
          out += `  ${fid} -->|"${REL_LABELS[rel.type] ?? 'child'}"| ${tid}\n`;
        }
      }

    } else if (['CHILD_OF','SON_OF','DAUGHTER_OF'].includes(rel.type)) {
      const dot = childDot.get(rel.from);
      if (dot) {
        const pk = `${dot}|${rel.from}`;
        if (!emitted.has(pk)) {
          emitted.add(pk);
          out += `  ${dot} -->|"${childLabel(nodeById.get(rel.from)?.gender)}"| ${fid}\n`;
        }
      } else {
        const phantom = singleParentDots.get(rel.to);
        if (phantom) {
          const pk = `${phantom}|${fid}`;
          if (!emitted.has(pk)) {
            emitted.add(pk);
            out += `  ${phantom} -->|"${childLabel(nodeById.get(rel.from)?.gender)}"| ${fid}\n`;
          }
        } else {
          out += `  ${tid} -->|"${REL_LABELS[rel.type] ?? 'child'}"| ${fid}\n`;
        }
      }

    } else {
      const edge = EDGE_MAP[rel.type] ?? '-.->';
      const lbl  = REL_LABELS[rel.type] ?? rel.type.toLowerCase().replace(/_/g, ' ');
      out += `  ${fid} ${edge}|"${lbl}"| ${tid}\n`;
    }
  }

  // Connect phantom dots to their parent with a plain line
  for (const [parentId, phantomId] of singleParentDots) {
    const node = nodeById.get(parentId);
    out += `  ${safeId(parentId)} ---|"${parentLabel(node?.gender)}"| ${phantomId}\n`;
  }

  // ── 6. Styles ─────────────────────────────────────────────────────────────
  out += '\n';

  // White nodes, dark border (index.html reference style)
  for (const node of nodes) {
    out += `  style ${safeId(node.id)} fill:#ffffff,color:#111111,stroke:#374151,stroke-width:1.5px\n`;
  }

  // Couple junction dots — small dark filled circle
  for (const { dotId } of coupleMap.values()) {
    out += `  style ${dotId} fill:#555555,stroke:#555555,stroke-width:2px,color:#555555\n`;
  }

  // Phantom dots — slightly lighter to distinguish from couple dots
  for (const phantomId of singleParentDots.values()) {
    out += `  style ${phantomId} fill:#9ca3af,stroke:#9ca3af,stroke-width:1.5px,color:#9ca3af\n`;
  }

  return out;
}

module.exports = { generateMermaid };
