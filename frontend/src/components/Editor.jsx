export default function Editor({ isDual, activeSide, script, onScriptChange, onSideChange, onCompile }) {
  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const s = e.target.selectionStart
      const val = e.target.value
      const next = val.slice(0, s) + '  ' + val.slice(e.target.selectionEnd)
      onScriptChange(next)
      requestAnimationFrame(() => {
        e.target.selectionStart = e.target.selectionEnd = s + 2
      })
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onCompile() }
  }

  return (
    <div className="flex flex-col w-full h-full overflow-hidden">
      {/* Pane header */}
      {isDual ? (
        <div className="flex border-b flex-shrink-0" style={{ borderColor: '#222238' }}>
          <button onClick={() => onSideChange('groom')}
            className={`tab-btn flex-1 ${activeSide === 'groom' ? 'active' : ''}`}>
            Groom's Family
          </button>
          <button onClick={() => onSideChange('bride')}
            className={`tab-btn flex-1 ${activeSide === 'bride' ? 'active' : ''}`}>
            Bride's Family
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 px-3 py-2 border-b flex-shrink-0" style={{ borderColor: '#222238' }}>
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: 'var(--ec)' }} />
          <span className="text-xs font-semibold text-muted uppercase tracking-wider">GENEOScript Editor</span>
          <span className="ml-auto text-[10px] text-muted hidden sm:block">Ctrl+Enter to compile</span>
        </div>
      )}

      <textarea
        value={script}
        onChange={e => onScriptChange(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        placeholder="// Type GENEOScript here, or click Load Sample"
        className="flex-1 w-full p-4 editor-textarea resize-none"
      />
    </div>
  )
}
