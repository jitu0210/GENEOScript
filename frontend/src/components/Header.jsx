const STATUS_LABELS = { idle: 'Ready', compiling: 'Compiling…', ok: 'OK', warning: 'Warnings', error: 'Error' }

export default function Header({ projectName, currentTheme, status, onProjectNameChange, onThemeChange, onHelp, onCompile, onMenuToggle, onShare, shareToast, hasScript }) {
  return (
    <header className="flex items-center justify-between flex-shrink-0 select-none"
      style={{ height: 40, background: '#3c3c3c', borderBottom: '1px solid #252526', paddingLeft: 12, paddingRight: 10 }}>

      {/* Left — logo + project name */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button onClick={onMenuToggle} className="btn-ghost px-1.5 py-1 lg:hidden" style={{ fontSize: 14 }}>☰</button>

        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center justify-center rounded-sm text-[10px] font-black"
            style={{ width: 24, height: 24, background: 'var(--ec)', color: '#111' }}>GS</div>
          <span className="text-sm font-semibold hidden sm:block" style={{ color: '#ccc', letterSpacing: '.01em' }}>
            GENEO<span style={{ color: 'var(--ec)' }}>Script</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-1 text-xs" style={{ color: '#858585' }}>
          <span>—</span>
          <input
            type="text"
            value={projectName}
            onChange={e => onProjectNameChange(e.target.value)}
            className="bg-transparent border-none outline-none text-xs"
            style={{ color: '#ccc', width: 160, caretColor: 'var(--ec)' }}
            placeholder="untitled"
          />
        </div>

        {/* Breadcrumb path hint */}
        <div className="hidden lg:flex items-center gap-1 text-[11px]" style={{ color: '#585858' }}>
          <span>/</span>
          <span>workspace</span>
          <span>/</span>
          <span style={{ color: '#858585' }}>script.gen</span>
        </div>
      </div>

      {/* Center — status badge */}
      <div className="hidden sm:flex items-center justify-center flex-shrink-0 px-4">
        <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-sm status-${status}`}
          style={{ letterSpacing: '.02em' }}>
          {STATUS_LABELS[status] || status}
        </span>
      </div>

      {/* Right — controls */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <select value={currentTheme} onChange={e => onThemeChange(e.target.value)}
          className="select-dark hidden sm:block" style={{ fontSize: 11 }}>
          <option value="dark">Theme: Dark</option>
          <option value="default">Theme: Default</option>
          <option value="forest">Theme: Forest</option>
          <option value="neutral">Theme: Neutral</option>
          <option value="base">Theme: Base</option>
        </select>
        <button onClick={onHelp} className="btn-ghost" style={{ fontSize: 11, padding: '3px 8px' }}>
          ? Help
        </button>
        <button onClick={onShare} disabled={!hasScript} title="Copy shareable link"
          className="btn-ghost hidden sm:flex items-center gap-1"
          style={{ fontSize: 11, padding: '3px 8px', opacity: hasScript ? 1 : 0.4, position: 'relative' }}>
          {shareToast ? '✓ Copied!' : '⬡ Share'}
        </button>
        <button onClick={onCompile}
          className="btn-primary flex items-center gap-1.5"
          style={{ padding: '4px 12px', fontSize: 12 }}>
          <span style={{ fontSize: 10 }}>▶</span>
          <span>Compile</span>
          <span style={{ fontSize: 10, opacity: 0.7, fontWeight: 400, letterSpacing: 0 }}>Ctrl+↵</span>
        </button>
      </div>
    </header>
  )
}
