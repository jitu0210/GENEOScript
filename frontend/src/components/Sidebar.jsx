export default function Sidebar({ isDual, hasSingleSvg, hasGroomSvg, hasBrideSvg, hasSingleMmd, hasGroomMmd, hasBrideMmd, hasSingleScript, hasGroomScript, hasBrideScript, onLoadSample, onClear, onImportJson, onImportMermaid, onExportSvg, onExportPng, onExportJpg, onExportMd, onExportFam, onExportGroomSvg, onExportGroomPng, onExportGroomMd, onExportGroomFam, onExportBrideSvg, onExportBridePng, onExportBrideMd, onExportBrideFam, onExportJson, onViewMermaid, onConverter, onMermaidEditor }) {
  return (
    <nav className="flex flex-col gap-1 overflow-y-auto py-3 px-2 flex-shrink-0 border-r"
      style={{ width: 176, background: '#0e0e1a', borderColor: '#222238' }}>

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
          <button onClick={onExportSvg} disabled={!hasSingleSvg} className="sidebar-btn disabled:opacity-40">SVG</button>
          <button onClick={onExportPng} disabled={!hasSingleSvg} className="sidebar-btn disabled:opacity-40">PNG</button>
          <button onClick={onExportJpg} disabled={!hasSingleSvg} className="sidebar-btn disabled:opacity-40">JPG</button>
          <button onClick={onExportMd}  disabled={!hasSingleMmd} className="sidebar-btn disabled:opacity-40">Mermaid (.md)</button>
          <button onClick={onExportFam} disabled={!hasSingleScript} className="sidebar-btn disabled:opacity-40">FAMScript (.fam)</button>
        </div>
      )}

      {isDual && (
        <div className="flex flex-col gap-0.5">
          <div className="text-[10px] font-semibold px-3 py-0.5" style={{ color: '#3b82f6' }}>Groom's Side</div>
          <button onClick={onExportGroomSvg} disabled={!hasGroomSvg}    className="sidebar-btn disabled:opacity-40">SVG</button>
          <button onClick={onExportGroomPng} disabled={!hasGroomSvg}    className="sidebar-btn disabled:opacity-40">PNG</button>
          <button onClick={onExportGroomMd}  disabled={!hasGroomMmd}    className="sidebar-btn disabled:opacity-40">Mermaid (.md)</button>
          <button onClick={onExportGroomFam} disabled={!hasGroomScript} className="sidebar-btn disabled:opacity-40">FAMScript (.fam)</button>
          <div className="text-[10px] font-semibold px-3 py-0.5 mt-1" style={{ color: '#ec4899' }}>Bride's Side</div>
          <button onClick={onExportBrideSvg} disabled={!hasBrideSvg}    className="sidebar-btn disabled:opacity-40">SVG</button>
          <button onClick={onExportBridePng} disabled={!hasBrideSvg}    className="sidebar-btn disabled:opacity-40">PNG</button>
          <button onClick={onExportBrideMd}  disabled={!hasBrideMmd}    className="sidebar-btn disabled:opacity-40">Mermaid (.md)</button>
          <button onClick={onExportBrideFam} disabled={!hasBrideScript} className="sidebar-btn disabled:opacity-40">FAMScript (.fam)</button>
        </div>
      )}

      <button onClick={onExportJson} className="sidebar-btn">JSON Project</button>

      <hr className="border-border my-1" />
      <button onClick={onViewMermaid}   className="sidebar-btn">{ } View Mermaid</button>
      <button onClick={onConverter}     className="sidebar-btn">⇄ Converter</button>
      <button onClick={onMermaidEditor} className="sidebar-btn">⊞ Mermaid Editor</button>
    </nav>
  )
}
