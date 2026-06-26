import { useState } from 'react'
import { findRelationPath, relLabel } from '../../lib/relations.js'

const GEN_LABELS = {
  'G+4':'Great-Great GP','G+3':'Great GP','G+2':'Grandparent',
  'G+1':'Parent','G0':'Self/Sibling','G-1':'Child','G-2':'Grandchild','G-3':'Great-Grandchild',
}

export default function RelationFinderModal({ model, onClose }) {
  const nodes = model?.nodes || []
  const [fromId, setFromId] = useState(nodes[0]?.id || '')
  const [toId,   setToId]   = useState(nodes[1]?.id || '')
  const [path,   setPath]   = useState(undefined) // undefined = not searched yet

  const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]))

  const find = () => {
    if (!fromId || !toId || !model) return
    const result = findRelationPath(nodes, model.relations, fromId, toId)
    setPath(result)
  }

  const personLabel = (n) =>
    n ? `${n.name || n.id}${n.age != null ? ` (${n.age})` : ''}` : '?'

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width: 'min(90vw, 560px)', maxHeight: '85vh' }}>

        <div className="modal-header">
          <h3 className="text-sm font-bold text-fs-text">How Are We Related?</h3>
          <button onClick={onClose} className="btn-sm">Close</button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <p className="text-xs" style={{ color: '#858585' }}>
            Select two people and find the relationship chain connecting them.
          </p>

          {/* Person selects */}
          <div className="flex gap-3 flex-wrap">
            <div className="flex-1 min-w-[180px]">
              <div style={{ fontSize: 10, color: '#858585', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 4 }}>Person A</div>
              <select value={fromId} onChange={e => { setFromId(e.target.value); setPath(undefined) }}
                className="select-dark w-full" style={{ fontSize: 12 }}>
                {nodes.map(n => (
                  <option key={n.id} value={n.id}>{n.name || n.id}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-w-[180px]">
              <div style={{ fontSize: 10, color: '#858585', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 4 }}>Person B</div>
              <select value={toId} onChange={e => { setToId(e.target.value); setPath(undefined) }}
                className="select-dark w-full" style={{ fontSize: 12 }}>
                {nodes.map(n => (
                  <option key={n.id} value={n.id}>{n.name || n.id}</option>
                ))}
              </select>
            </div>
          </div>

          <button onClick={find} disabled={fromId === toId || !fromId || !toId}
            className="w-full flex items-center justify-center gap-2 py-2 text-sm font-semibold rounded-sm transition-colors"
            style={{ background: 'rgba(200,255,62,0.1)', color: 'var(--ec)', border: '1px solid rgba(200,255,62,0.25)', opacity: fromId === toId ? 0.4 : 1 }}>
            ⇌ Find Relationship
          </button>

          {/* Result */}
          {path !== undefined && (
            <div style={{ borderTop: '1px solid #222238', paddingTop: 16 }}>
              {path === null && (
                <div style={{ textAlign: 'center', color: '#585858', fontSize: 13, padding: '16px 0' }}>
                  No connection found between these two people.
                </div>
              )}
              {path !== null && path.length === 0 && (
                <div style={{ textAlign: 'center', color: '#585858', fontSize: 13, padding: '16px 0' }}>
                  Same person selected.
                </div>
              )}
              {path !== null && path.length > 0 && (
                <div>
                  <div style={{ fontSize: 10, color: '#858585', textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 12 }}>
                    {path.length} step{path.length !== 1 ? 's' : ''} apart
                  </div>

                  <div className="space-y-1">
                    {/* First person */}
                    <PersonChip node={nodeById[fromId]} />

                    {path.map((step, i) => (
                      <div key={i}>
                        <div className="flex items-center gap-2 py-1" style={{ paddingLeft: 20 }}>
                          <span style={{ color: '#555', fontSize: 12 }}>↓</span>
                          <span style={{
                            fontSize: 11, color: '#ce9178', fontStyle: 'italic',
                            background: 'rgba(206,145,120,0.08)', padding: '1px 6px', borderRadius: 2
                          }}>
                            {relLabel(step.type, step.fwd)}
                          </span>
                        </div>
                        <PersonChip node={nodeById[step.toId]} />
                      </div>
                    ))}
                  </div>

                  {/* Relationship summary sentence */}
                  <div style={{ marginTop: 16, padding: '8px 12px', background: 'rgba(200,255,62,0.05)', border: '1px solid rgba(200,255,62,0.15)', borderRadius: 4 }}>
                    <span style={{ fontSize: 12, color: '#c4c4e0' }}>
                      <strong style={{ color: 'var(--ec)' }}>{nodeById[fromId]?.name || fromId}</strong>
                      {' is the '}
                      <strong style={{ color: '#ce9178' }}>{relLabel(path[0].type, path[0].fwd)}</strong>
                      {path.length === 1
                        ? <> of <strong style={{ color: 'var(--ec)' }}>{nodeById[toId]?.name || toId}</strong>.</>
                        : <> of {personLabel(nodeById[path[0].toId])}{path.length > 1 ? ', who connects through ' + (path.length - 1) + ' more step(s) to ' : ''}<strong style={{ color: 'var(--ec)' }}>{nodeById[toId]?.name || toId}</strong>.</>
                      }
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function PersonChip({ node }) {
  if (!node) return null
  const GEN_LABELS = {
    'G+4':'Great-Great GP','G+3':'Great GP','G+2':'Grandparent',
    'G+1':'Parent','G0':'Self/Sibling','G-1':'Child','G-2':'Grandchild','G-3':'Great-Grandchild',
  }
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      background: '#1a1a2e', border: '1px solid #222238', borderRadius: 5,
      padding: '7px 12px',
    }}>
      <div style={{
        width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
        background: node.gender === 'M' ? 'rgba(117,190,255,0.15)' : 'rgba(240,144,160,0.15)',
        border: `1px solid ${node.gender === 'M' ? 'rgba(117,190,255,0.4)' : 'rgba(240,144,160,0.4)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14, color: node.gender === 'M' ? '#75beff' : '#f090a0',
      }}>
        {node.gender === 'M' ? '♂' : node.gender === 'F' ? '♀' : '?'}
      </div>
      <div>
        <div style={{ fontSize: 13, color: '#e0e0f0', fontWeight: 600 }}>{node.name || node.id}</div>
        <div style={{ fontSize: 10, color: '#585858' }}>
          {node.generation}{GEN_LABELS[node.generation] ? ` · ${GEN_LABELS[node.generation]}` : ''}
          {node.age != null ? ` · ${node.age} yrs` : ''}
        </div>
      </div>
    </div>
  )
}
