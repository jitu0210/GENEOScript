const ICONS = { error: '✗', warning: '⚠', success: '✓', info: 'ℹ' }

export default function Console({ logs }) {
  return (
    <footer className="flex flex-col flex-shrink-0 border-t" style={{ height: 130, background: '#0e0e1a', borderColor: '#222238' }}>
      <div className="flex items-center gap-2 px-4 py-1.5 border-b flex-shrink-0" style={{ borderColor: '#1a1a2e' }}>
        <span className="w-2 h-2 rounded-full" style={{ background: logs.some(l => l.type === 'error') ? '#f87171' : logs.some(l => l.type === 'warning') ? '#fbbf24' : logs.some(l => l.type === 'success') ? '#4ade80' : '#222238' }} />
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Console · Validation Output</span>
      </div>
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
    </footer>
  )
}
