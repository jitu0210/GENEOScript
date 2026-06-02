import { useState, useCallback, useRef } from 'react'
import { SAMPLE_LABELS, DEFAULT_SAMPLE } from '../constants/samples.js'

const MIN_W = 180
const MAX_W = 340
const DEFAULT_W = 220

function Section({ title, icon, defaultOpen = true, children, badge }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <div className="explorer-section-hdr" onClick={() => setOpen(v => !v)}>
        <span style={{ fontSize: 10, color: '#858585', transition: 'transform .15s', display: 'inline-block', transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}>▶</span>
        <span style={{ fontSize: 11 }}>{icon}</span>
        <span className="flex-1">{title}</span>
        {badge && <span style={{ background: '#3c3c3c', color: '#858585', fontSize: 10, borderRadius: 2, padding: '0 4px', minWidth: 16, textAlign: 'center' }}>{badge}</span>}
      </div>
      {open && <div>{children}</div>}
    </div>
  )
}

function Item({ icon, label, onClick, disabled, accent, indent = 0 }) {
  return (
    <div
      className={`explorer-item${disabled ? ' opacity-40 cursor-not-allowed' : ''}`}
      style={{ paddingLeft: 12 + indent * 8 }}
      onClick={disabled ? undefined : onClick}>
      <span className="explorer-item-icon" style={{ color: accent || '#858585' }}>{icon}</span>
      <span style={{ color: accent ? accent : 'var(--vsc-text)', fontSize: 12 }}>{label}</span>
    </div>
  )
}

export default function Sidebar({ activeSection, hasSvg, hasMmd, hasScript, currentTheme, onThemeChange, onLoadSample, onClear, onImportJson, onImportMermaid, onExportSvg, onExportPng, onExportJpg, onExportMd, onExportFam, onExportJson, onViewMermaid, onConverter, onMermaidEditor }) {
  const [width, setWidth]         = useState(DEFAULT_W)
  const widthRef                  = useRef(DEFAULT_W)
  const [selectedSample, setSel]  = useState(DEFAULT_SAMPLE)

  const onMouseDown = useCallback((e) => {
    if (window.innerWidth < 1024) return
    e.preventDefault()
    const startX = e.clientX, startW = widthRef.current
    document.body.style.cursor = 'ew-resize'
    const onMove = (mv) => {
      const next = Math.min(MAX_W, Math.max(MIN_W, startW + (mv.clientX - startX)))
      widthRef.current = next; setWidth(next)
    }
    const onUp = () => { document.body.style.cursor = ''; window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
    window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp)
  }, [])

  return (
    <nav className="flex flex-col flex-shrink-0 relative select-none overflow-hidden h-full"
      style={{ width, background: 'var(--vsc-sidebar)', borderRight: '1px solid var(--vsc-border)' }}>

      {/* Panel title */}
      <div className="flex items-center justify-between px-3 flex-shrink-0"
        style={{ height: 35, borderBottom: '1px solid var(--vsc-border)', background: '#252526' }}>
        <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', color: '#bbb', textTransform: 'uppercase' }}>
          {activeSection === 'settings' ? 'Settings' : 'Explorer'}
        </span>
        <div className="flex items-center gap-1">
          <button title="New file" style={{ color: '#858585', fontSize: 14, padding: '2px 4px', lineHeight: 1 }}
            className="hover:text-white transition-colors">+</button>
          <button title="Collapse all" style={{ color: '#858585', fontSize: 11, padding: '2px 4px' }}
            className="hover:text-white transition-colors">⊟</button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden" style={{ fontSize: 13 }}>

        {activeSection === 'settings' ? (
          <div className="p-3 flex flex-col gap-3">
            <div>
              <div style={{ fontSize: 10, color: '#858585', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 6 }}>Diagram Theme</div>
              <select value={currentTheme} onChange={e => onThemeChange(e.target.value)} className="select-dark w-full">
                <option value="dark">Dark</option>
                <option value="default">Default</option>
                <option value="forest">Forest</option>
                <option value="neutral">Neutral</option>
                <option value="base">Base</option>
              </select>
            </div>
            <div style={{ fontSize: 11, color: '#585858', paddingTop: 8, borderTop: '1px solid var(--vsc-border)' }}>
              GENEOScript v1.0<br />
              <span style={{ color: '#3c3c3c' }}>© 2024 GENEO Labs</span>
            </div>
          </div>
        ) : (
          <>
            {/* SAMPLES */}
            <Section title="Samples" icon="📄" defaultOpen={true}>
              <div className="px-3 pb-2 pt-1">
                <select
                  value={selectedSample}
                  onChange={e => setSel(e.target.value)}
                  className="select-dark w-full mb-1.5" style={{ fontSize: 11 }}>
                  {Object.entries(SAMPLE_LABELS).map(([k, l]) => (
                    <option key={k} value={k}>{l}</option>
                  ))}
                </select>
                <button onClick={() => onLoadSample(selectedSample)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-xs rounded-sm font-semibold transition-colors"
                  style={{ background: 'rgba(200,255,62,0.1)', color: 'var(--ec)', border: '1px solid rgba(200,255,62,0.25)' }}>
                  <span style={{ fontSize: 11 }}>▶</span> Load Sample
                </button>
              </div>
            </Section>

            {/* IMPORT */}
            <Section title="Import" icon="⬇" defaultOpen={false}>
              <Item icon="{ }" label="JSON Project"  onClick={onImportJson}    indent={1} />
              <Item icon="~"   label="Mermaid File"  onClick={onImportMermaid} indent={1} />
            </Section>

            {/* EXPORT */}
            <Section title="Export" icon="⬆" defaultOpen={true}>
              <div style={{ paddingLeft: 12, paddingBottom: 4 }}>
                <div style={{ fontSize: 10, color: '#585858', textTransform: 'uppercase', letterSpacing: '.06em', padding: '4px 0 2px 8px' }}>Image</div>
                <Item icon="▣" label="Export SVG"              onClick={onExportSvg}  disabled={!hasSvg}    indent={1} accent={hasSvg ? '#4ec9b0' : undefined} />
                <Item icon="▣" label="Export PNG"              onClick={onExportPng}  disabled={!hasSvg}    indent={1} accent={hasSvg ? '#4ec9b0' : undefined} />
                <Item icon="▣" label="Export JPG"              onClick={onExportJpg}  disabled={!hasSvg}    indent={1} accent={hasSvg ? '#4ec9b0' : undefined} />
                <div style={{ fontSize: 10, color: '#585858', textTransform: 'uppercase', letterSpacing: '.06em', padding: '4px 0 2px 8px' }}>Source</div>
                <Item icon="~" label="Mermaid (.md)"           onClick={onExportMd}   disabled={!hasMmd}    indent={1} accent={hasMmd ? '#ce9178' : undefined} />
                <Item icon="◆" label="GENEOScript (.gen)"      onClick={onExportFam}  disabled={!hasScript} indent={1} accent={hasScript ? 'var(--ec)' : undefined} />
                <Item icon="{ }" label="JSON Project"          onClick={onExportJson}                       indent={1} accent="#75beff" />
              </div>
            </Section>

            {/* TOOLS */}
            <Section title="Tools" icon="⚙" defaultOpen={false}>
              <Item icon="{ }" label="View Mermaid Code" onClick={onViewMermaid}   indent={1} />
              <Item icon="⇄"  label="Syntax Converter"  onClick={onConverter}     indent={1} />
              <Item icon="⊞"  label="Mermaid Editor"    onClick={onMermaidEditor} indent={1} />
            </Section>

            {/* DANGER */}
            <Section title="Workspace" icon="⊘" defaultOpen={false}>
              <Item icon="✕" label="Clear Editor" onClick={onClear} indent={1} accent="#f14c4c" />
            </Section>
          </>
        )}
      </div>

      {/* Drag resize handle */}
      <div onMouseDown={onMouseDown}
        className="absolute top-0 right-0 bottom-0 z-10 hidden lg:flex items-center justify-center cursor-ew-resize"
        style={{ width: 4 }}>
        <div style={{ width: 1, height: 40, background: '#474747', borderRadius: 1 }} />
      </div>
    </nav>
  )
}
