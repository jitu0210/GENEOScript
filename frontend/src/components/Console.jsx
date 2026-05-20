import { useState, useCallback, useRef } from 'react'

const ICONS = { error: '✗', warning: '⚠', success: '✓', info: 'ℹ' }
const MIN_H = 36
const MAX_H = 520

export default function Console({ logs }) {
  const [height, setHeight] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 80 : 130
  )
  const heightRef = useRef(height)

  const onMouseDown = useCallback((e) => {
    if (window.innerWidth < 768) return
    e.preventDefault()
    const startY = e.clientY
    const startH = heightRef.current

    document.body.style.cursor = 'ns-resize'
    const onMove = (mv) => {
      const next = Math.min(MAX_H, Math.max(MIN_H, startH + (startY - mv.clientY)))
      heightRef.current = next
      setHeight(next)
    }
    const onUp = () => {
      document.body.style.cursor = ''
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [])

  const collapsed = height <= MIN_H

  return (
    <footer className="flex flex-col flex-shrink-0 border-t relative select-none"
      style={{ height, background: '#0e0e1a', borderColor: '#222238' }}>

      {/* Drag handle — desktop only */}
      <div
        onMouseDown={onMouseDown}
        className="absolute top-0 left-0 right-0 z-10 items-center justify-center cursor-ns-resize hidden md:flex"
        style={{ height: 8 }}
        title="Drag to resize">
        <div style={{ width: 36, height: 3, borderRadius: 2, background: '#2a2a44' }} />
      </div>

      {/* Header */}
      <div className="flex items-center gap-2 px-4 border-b flex-shrink-0"
        style={{ paddingTop: 10, paddingBottom: 6, borderColor: '#1a1a2e' }}>
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{
          background: logs.some(l => l.type === 'error')   ? '#f87171'
                    : logs.some(l => l.type === 'warning') ? '#fbbf24'
                    : logs.some(l => l.type === 'success') ? '#4ade80'
                    : '#222238'
        }} />
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Console · Validation Output</span>
        <span className="ml-auto text-[10px] text-muted cursor-ns-resize select-none hidden md:block">↕ drag to resize</span>
      </div>

      {!collapsed && (
        <div className="flex-1 overflow-y-auto px-4 py-2">
          {logs.length === 0 && (
            <p className="text-[11px] text-muted italic">Compile a tree to see output here.</p>
          )}
          {logs.map((entry, i) => (
            <div key={i} className={`log-line log-${entry.type || 'info'}`}>
              <span className="mr-1.5">{ICONS[entry.type] || 'ℹ'}</span>
              {entry.message}
            </div>
          ))}
        </div>
      )}
    </footer>
  )
}
