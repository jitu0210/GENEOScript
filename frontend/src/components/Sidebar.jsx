import { useState, useCallback, useRef } from 'react'

const MIN_W = 44
const MAX_W = 320
const DEFAULT_W = 176

export default function Sidebar({ isDual, hasSingleSvg, hasGroomSvg, hasBrideSvg, hasSingleMmd, hasGroomMmd, hasBrideMmd, hasSingleScript, hasGroomScript, hasBrideScript, onLoadSample, onClear, onImportJson, onImportMermaid, onExportSvg, onExportPng, onExportJpg, onExportMd, onExportFam, onExportGroomSvg, onExportGroomPng, onExportGroomMd, onExportGroomFam, onExportBrideSvg, onExportBridePng, onExportBrideMd, onExportBrideFam, onExportJson, onViewMermaid, onConverter, onMermaidEditor }) {
  const [width, setWidth] = useState(DEFAULT_W)
  const widthRef = useRef(DEFAULT_W)

  const onMouseDown = useCallback((e) => {
    if (window.innerWidth < 1024) return // sidebar is an overlay on mobile/tablet — no resize
    e.preventDefault()
    const startX = e.clientX
    const startW = widthRef.current

    document.body.style.cursor = 'ew-resize'
    const onMove = (mv) => {
      const next = Math.min(MAX_W, Math.max(MIN_W, startW + (mv.clientX - startX)))
      widthRef.current = next
      setWidth(next)
    }
    const onUp = () => {
      document.body.style.cursor = ''
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [])

  const collapsed = width <= MIN_W + 20

  return (
    <nav className="flex flex-col gap-1 overflow-y-auto py-3 px-2 flex-shrink-0 border-r relative select-none h-full"
      style={{ width, background: '#0e0e1a', borderColor: '#222238' }}>

      {/* Drag handle — desktop only (lg+) */}
      <div
        onMouseDown={onMouseDown}
        className="absolute top-0 right-0 bottom-0 z-10 items-center justify-center cursor-ew-resize hidden lg:flex"
        style={{ width: 6 }}
        title="Drag to resize">
        <div style={{ width: 3, height: 36, borderRadius: 2, background: '#2a2a44' }} />
      </div>

      {!collapsed ? (
        <>
          <button onClick={onLoadSample} className="sidebar-btn font-semibold" style={{ color: 'var(--ec)' }}>
            ◆ Load Sample
          </button>
          <button onClick={onClear} className="btn-danger text-xs px-3 py-1.5 rounded text-left">✕ Clear</button>

          <hr className="border-border my-1" />
          <div className="sidebar-label">Import</div>
          <button onClick={onImportJson}    className="sidebar-btn">JSON File</button>
          <button onClick={onImportMermaid} className="sidebar-btn">Mermaid File</button>

          <hr className="border-border my-1" />
          <div className="sidebar-label">Export</div>

          {!isDual && (
            <div className="flex flex-col gap-0.5">
              <button onClick={onExportSvg} disabled={!hasSingleSvg}    className="sidebar-btn disabled:opacity-40">SVG</button>
              <button onClick={onExportPng} disabled={!hasSingleSvg}    className="sidebar-btn disabled:opacity-40">PNG</button>
              <button onClick={onExportJpg} disabled={!hasSingleSvg}    className="sidebar-btn disabled:opacity-40">JPG</button>
              <button onClick={onExportMd}  disabled={!hasSingleMmd}    className="sidebar-btn disabled:opacity-40">Mermaid (.md)</button>
              <button onClick={onExportFam} disabled={!hasSingleScript} className="sidebar-btn disabled:opacity-40">GENEOScript (.gen)</button>
            </div>
          )}

          {isDual && (
            <div className="flex flex-col gap-0.5">
              <div className="text-[10px] font-semibold px-3 py-0.5" style={{ color: '#3b82f6' }}>Groom's Side</div>
              <button onClick={onExportGroomSvg} disabled={!hasGroomSvg}    className="sidebar-btn disabled:opacity-40">SVG</button>
              <button onClick={onExportGroomPng} disabled={!hasGroomSvg}    className="sidebar-btn disabled:opacity-40">PNG</button>
              <button onClick={onExportGroomMd}  disabled={!hasGroomMmd}    className="sidebar-btn disabled:opacity-40">Mermaid (.md)</button>
              <button onClick={onExportGroomFam} disabled={!hasGroomScript} className="sidebar-btn disabled:opacity-40">GENEOScript (.gen)</button>
              <div className="text-[10px] font-semibold px-3 py-0.5 mt-1" style={{ color: '#ec4899' }}>Bride's Side</div>
              <button onClick={onExportBrideSvg} disabled={!hasBrideSvg}    className="sidebar-btn disabled:opacity-40">SVG</button>
              <button onClick={onExportBridePng} disabled={!hasBrideSvg}    className="sidebar-btn disabled:opacity-40">PNG</button>
              <button onClick={onExportBrideMd}  disabled={!hasBrideMmd}    className="sidebar-btn disabled:opacity-40">Mermaid (.md)</button>
              <button onClick={onExportBrideFam} disabled={!hasBrideScript} className="sidebar-btn disabled:opacity-40">GENEOScript (.gen)</button>
            </div>
          )}

          <button onClick={onExportJson} className="sidebar-btn">JSON Project</button>

          <hr className="border-border my-1" />
          <button onClick={onViewMermaid}   className="sidebar-btn">{ } View Mermaid</button>
          <button onClick={onConverter}     className="sidebar-btn">⇄ Converter</button>
          <button onClick={onMermaidEditor} className="sidebar-btn">⊞ Mermaid Editor</button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 pt-1">
          <button onClick={onLoadSample} title="Load Sample" className="sidebar-btn px-2">◆</button>
          <button onClick={onClear}      title="Clear"       className="btn-danger text-xs px-2 py-1 rounded">✕</button>
          <hr className="border-border w-full my-1" />
          <button onClick={onImportJson}    title="Import JSON"    className="sidebar-btn px-2">↓J</button>
          <button onClick={onImportMermaid} title="Import Mermaid" className="sidebar-btn px-2">↓M</button>
          <hr className="border-border w-full my-1" />
          <button onClick={onViewMermaid}   title="View Mermaid"   className="sidebar-btn px-2">{ }</button>
          <button onClick={onConverter}     title="Converter"      className="sidebar-btn px-2">⇄</button>
          <button onClick={onMermaidEditor} title="Mermaid Editor" className="sidebar-btn px-2">⊞</button>
        </div>
      )}
    </nav>
  )
}
