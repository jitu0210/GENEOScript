import { useState, useCallback, useRef } from 'react'

const ICONS  = { error: '✗', warning: '⚠', success: '✓', info: 'ℹ' }
const MIN_H  = 28
const MAX_H  = 400

function fmt(d) {
  if (!d) return ''
  const h = d.getHours().toString().padStart(2,'0')
  const m = d.getMinutes().toString().padStart(2,'0')
  const s = d.getSeconds().toString().padStart(2,'0')
  return `${h}:${m}:${s}`
}

export default function Console({ logs }) {
  const [height,   setHeight]   = useState(130)
  const heightRef               = useRef(130)
  const [activeTab, setActiveTab] = useState('console')

  const problems = logs.filter(l => l.type === 'error' || l.type === 'warning')
  const errCount  = logs.filter(l => l.type === 'error').length
  const warnCount = logs.filter(l => l.type === 'warning').length

  const onMouseDown = useCallback((e) => {
    if (window.innerWidth < 768) return
    e.preventDefault()
    const startY = e.clientY, startH = heightRef.current
    document.body.style.cursor = 'ns-resize'
    const onMove = (mv) => {
      const next = Math.min(MAX_H, Math.max(MIN_H, startH + (startY - mv.clientY)))
      heightRef.current = next; setHeight(next)
    }
    const onUp = () => { document.body.style.cursor = ''; window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
    window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp)
  }, [])

  const collapsed = height <= MIN_H

  const displayLogs = activeTab === 'problems' ? problems : logs

  return (
    <div className="flex flex-col flex-shrink-0 relative"
      style={{ height, background: '#1e1e1e', borderTop: '1px solid var(--vsc-border)' }}>

      {/* Drag handle */}
      <div onMouseDown={onMouseDown}
        className="absolute top-0 left-0 right-0 z-10 hidden md:flex items-center justify-center cursor-ns-resize"
        style={{ height: 6 }}>
        <div style={{ width: 32, height: 2, background: '#3c3c3c', borderRadius: 1 }} />
      </div>

      {/* Panel tab bar */}
      <div className="flex items-center flex-shrink-0 select-none"
        style={{ height: 28, paddingTop: 6, background: '#252526', borderBottom: collapsed ? 'none' : '1px solid var(--vsc-border)' }}>
        <button className={`panel-tab ${activeTab === 'console' ? 'active' : ''}`} onClick={() => setActiveTab('console')}>
          Console
        </button>
        <button className={`panel-tab ${activeTab === 'problems' ? 'active' : ''}`} onClick={() => setActiveTab('problems')}>
          Problems
          {(errCount + warnCount) > 0 && (
            <span style={{ marginLeft: 4, background: errCount > 0 ? '#f14c4c' : '#cca700', color: '#fff', borderRadius: 2, fontSize: 9, padding: '0 4px', fontWeight: 700 }}>
              {errCount + warnCount}
            </span>
          )}
        </button>
        <button className={`panel-tab ${activeTab === 'output' ? 'active' : ''}`} onClick={() => setActiveTab('output')}>
          Output
        </button>
        <div className="ml-auto flex items-center gap-2 pr-3">
          {/* error/warning counts */}
          {errCount > 0 && (
            <span style={{ color: '#f14c4c', fontSize: 11, display: 'flex', alignItems: 'center', gap: 3 }}>
              <span>✗</span><span>{errCount}</span>
            </span>
          )}
          {warnCount > 0 && (
            <span style={{ color: '#cca700', fontSize: 11, display: 'flex', alignItems: 'center', gap: 3 }}>
              <span>⚠</span><span>{warnCount}</span>
            </span>
          )}
          <button title="Clear console" style={{ color: '#585858', fontSize: 12 }}
            className="hover:text-white transition-colors px-1" onClick={() => {}}>⊘</button>
          <span className="text-[10px] hidden md:block cursor-ns-resize select-none" style={{ color: '#444' }}>↕</span>
        </div>
      </div>

      {!collapsed && (
        <div className="flex-1 overflow-y-auto" style={{ padding: '4px 0' }}>
          {activeTab === 'output' ? (
            <div style={{ padding: '4px 12px', fontSize: 11, color: '#585858', fontFamily: 'monospace' }}>
              <div>[GENEOScript] Language server ready</div>
              <div>[Parser] Initialized · v1.0</div>
              <div>[Mermaid] Renderer loaded</div>
            </div>
          ) : displayLogs.length === 0 ? (
            <p style={{ padding: '4px 12px', fontSize: 11, color: '#585858', fontStyle: 'italic' }}>
              {activeTab === 'problems' ? 'No problems detected.' : 'Compile a tree to see output here.'}
            </p>
          ) : (
            displayLogs.map((entry, i) => (
              <div key={i} className={`log-line log-${entry.type || 'info'}`} style={{ paddingLeft: 12, paddingRight: 12 }}>
                <span style={{ opacity: .5, fontSize: 10, fontFamily: 'monospace', flexShrink: 0, marginTop: 2 }}>
                  {fmt(entry.time)}
                </span>
                <span style={{ flexShrink: 0, fontSize: 11 }}>{ICONS[entry.type] || 'ℹ'}</span>
                <span style={{ fontSize: 12 }}>{entry.message}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
