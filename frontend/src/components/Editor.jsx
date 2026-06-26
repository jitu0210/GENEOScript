import { useRef, useCallback, useEffect, useState } from 'react'

const LINE_H = 20 // must match --line-h in CSS

export default function Editor({ script, onScriptChange, onCompile, onCursorChange, projectName, status, onUndo, onRedo, canUndo, canRedo }) {
  const textareaRef = useRef(null)
  const gutterRef   = useRef(null)
  const [activeLine, setActiveLine] = useState(1)
  const [modified,   setModified]   = useState(false)

  const lines = (script || '').split('\n')
  const lineCount = lines.length

  /* sync gutter scroll with textarea */
  const syncScroll = useCallback(() => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }, [])

  /* cursor position → update status bar + active line */
  const updateCursor = useCallback(() => {
    const ta = textareaRef.current
    if (!ta || !onCursorChange) return
    const val  = ta.value
    const pos  = ta.selectionStart
    const before = val.slice(0, pos)
    const line = before.split('\n').length
    const col  = pos - before.lastIndexOf('\n')
    setActiveLine(line)
    onCursorChange({ line, col })
  }, [onCursorChange])

  /* mark modified when script changes after first render */
  const mountedRef = useRef(false)
  useEffect(() => {
    if (!mountedRef.current) { mountedRef.current = true; return }
    setModified(true)
  }, [script])

  /* clear modified after successful compile */
  useEffect(() => {
    if (status === 'ok' || status === 'warning') setModified(false)
  }, [status])

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
      e.preventDefault(); onUndo?.(); return
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
      e.preventDefault(); onRedo?.(); return
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onCompile(); return }
    if (e.key === 'Tab') {
      e.preventDefault()
      const s = e.target.selectionStart
      const v = e.target.value
      onScriptChange(v.slice(0, s) + '  ' + v.slice(e.target.selectionEnd))
      requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = s + 2 })
    }
  }

  const statusColor = { ok: '#4ec9b0', warning: '#cca700', error: '#f14c4c', compiling: '#75beff' }[status]

  return (
    <div className="flex flex-col w-full h-full overflow-hidden"
      style={{ background: 'var(--vsc-bg)' }}>

      {/* Tab bar */}
      <div className="flex items-end flex-shrink-0 overflow-x-auto"
        style={{ background: 'var(--vsc-tabbar)', borderBottom: '1px solid var(--vsc-border)', height: 35, minHeight: 35 }}>
        <div className="editor-tab active">
          <span style={{ color: '#ce9178', fontSize: 11, flexShrink: 0 }}>◆</span>
          <span>script.gen</span>
          {modified && <span className="tab-modified" style={{ background: 'var(--vsc-text)', opacity: .7 }} />}
          <span className="tab-close" onClick={e => { e.stopPropagation(); if (confirm('Clear editor?')) { onScriptChange(''); setModified(false) } }}>✕</span>
        </div>
        <div className="flex-1" />
        {/* editor actions */}
        <div className="flex items-center gap-1 px-2 h-full" style={{ borderLeft: '1px solid var(--vsc-border)' }}>
          <button onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)"
            style={{ color: canUndo ? '#858585' : '#3c3c3c', fontSize: 14, padding: '1px 5px', lineHeight: 1, cursor: canUndo ? 'pointer' : 'not-allowed' }}
            className="transition-colors hover:text-white">
            ↩
          </button>
          <button onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)"
            style={{ color: canRedo ? '#858585' : '#3c3c3c', fontSize: 14, padding: '1px 5px', lineHeight: 1, cursor: canRedo ? 'pointer' : 'not-allowed' }}
            className="transition-colors hover:text-white">
            ↪
          </button>
          <button onClick={onCompile} title="Compile (Ctrl+Enter)"
            style={{ color: 'var(--ec)', fontSize: 11, padding: '2px 8px', background: 'rgba(200,255,62,0.08)', border: '1px solid rgba(200,255,62,0.2)', borderRadius: 2 }}
            className="flex items-center gap-1 text-xs font-semibold transition-colors hover:bg-opacity-20">
            ▶ Run
          </button>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="breadcrumbs flex-shrink-0">
        <span className="bc-item" style={{ color: '#858585' }}>workspace</span>
        <span className="bc-sep">›</span>
        <span className="bc-item" style={{ color: '#858585' }}>{projectName || 'project'}</span>
        <span className="bc-sep">›</span>
        <span className="bc-current" style={{ color: '#ce9178' }}>script.gen</span>
        {statusColor && (
          <span className="ml-auto flex items-center gap-1" style={{ fontSize: 10, color: statusColor }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor, display: 'inline-block' }} />
            {status}
          </span>
        )}
      </div>

      {/* Editor body: gutter + textarea */}
      <div className="flex flex-1 overflow-hidden min-h-0">

        {/* Line numbers gutter */}
        <div ref={gutterRef} className="editor-gutter flex-shrink-0" style={{ paddingTop: 4, paddingBottom: 4 }}>
          {lines.map((_, i) => (
            <div key={i} className={`editor-gutter-line${i + 1 === activeLine ? ' active-line' : ''}`}>
              {i + 1}
            </div>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={script}
          onChange={e => { onScriptChange(e.target.value); updateCursor() }}
          onKeyDown={handleKeyDown}
          onClick={updateCursor}
          onKeyUp={updateCursor}
          onScroll={syncScroll}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          placeholder="// Type GENEOScript here, or load a sample from the Explorer"
          className="flex-1 w-full editor-textarea"
          style={{ paddingTop: 4, paddingLeft: 12, paddingBottom: 100 }}
        />

        {/* Minimap (decorative) */}
        <div className="hidden lg:flex flex-col flex-shrink-0 overflow-hidden"
          style={{ width: 50, background: '#1e1e1e', borderLeft: '1px solid #2d2d2d', opacity: .5 }}>
          <div style={{ padding: '4px 2px' }}>
            {lines.slice(0, 80).map((ln, i) => (
              <div key={i} style={{
                height: 2, marginBottom: 1,
                background: ln.startsWith('//') ? '#4a4a4a' :
                            ln.startsWith('PERSON') ? '#569cd6' :
                            ln.startsWith('RELATION') ? '#ce9178' :
                            ln.startsWith('NAME') ? '#4ec9b0' :
                            ln.trim() ? '#555' : 'transparent',
                width: `${Math.min(100, (ln.trim().length / 40) * 100)}%`,
                borderRadius: 1,
              }} />
            ))}
          </div>
        </div>
      </div>

      {/* Editor footer — language + encoding */}
      <div className="flex items-center flex-shrink-0 select-none"
        style={{ height: 20, background: '#252526', borderTop: '1px solid var(--vsc-border)', padding: '0 8px' }}>
        <div className="flex items-center gap-3" style={{ fontSize: 11, color: '#585858' }}>
          <span style={{ color: '#858585' }}>GENEOScript</span>
          <span>·</span>
          <span>Ln {activeLine}, Col {script ? (() => { const b = script.slice(0, textareaRef.current?.selectionStart || 0); return b.length - b.lastIndexOf('\n') })() : 1}</span>
          <span>·</span>
          <span>{lineCount} lines</span>
          <span>·</span>
          <span>{(script || '').length} chars</span>
        </div>
        <div className="ml-auto flex items-center gap-2" style={{ fontSize: 11, color: '#585858' }}>
          <span>Spaces: 2</span>
          <span>·</span>
          <span>UTF-8</span>
          <span>·</span>
          <span style={{ color: '#ce9178' }}>.gen</span>
        </div>
      </div>
    </div>
  )
}
