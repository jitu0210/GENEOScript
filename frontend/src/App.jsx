import { useState, useEffect, useRef, useCallback } from 'react'
import { SAMPLES, DEFAULT_SAMPLE } from './constants/samples.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { useUndoRedo } from './hooks/useUndoRedo.js'
import { api } from './lib/api.js'
import { exportSVG, exportPNG, exportJPG, exportMarkdown, exportGENEOScript, exportJSON } from './lib/export.js'
import { encodeScript, decodeScript } from './lib/relations.js'

import Header          from './components/Header.jsx'
import Sidebar         from './components/Sidebar.jsx'
import Editor          from './components/Editor.jsx'
import CanvasViewport  from './components/CanvasViewport.jsx'
import Console         from './components/Console.jsx'
import MermaidModal    from './components/modals/MermaidModal.jsx'
import HelpModal       from './components/modals/HelpModal.jsx'
import ConverterModal  from './components/modals/ConverterModal.jsx'
import MermaidEditorModal from './components/modals/MermaidEditorModal.jsx'
import RelationFinderModal from './components/modals/RelationFinderModal.jsx'

const APP_COLOR       = '#C8FF3E'
const APP_COLOR_LIGHT = 'rgba(200,255,62,0.05)'

let mmdRenderCounter = 0

/* ── Activity Bar ─────────────────────────────────────────────────────────── */
function ActivityBar({ activeSection, onToggle }) {
  const items = [
    { key: 'explorer', icon: <ExplorerIcon />, label: 'Explorer' },
    { key: 'search',   icon: <SearchIcon />,   label: 'Search' },
    { key: 'help',     icon: <HelpIcon />,     label: 'Help' },
    { key: 'settings', icon: <SettingsIcon />, label: 'Settings' },
  ]
  return (
    <div className="flex flex-col items-center flex-shrink-0 select-none"
      style={{ width: 48, background: 'var(--vsc-actbar)', borderRight: '1px solid #252526' }}>
      <div className="flex-1 flex flex-col items-center w-full pt-1">
        {items.slice(0, 3).map(it => (
          <button key={it.key} title={it.label}
            className={`actbar-btn ${activeSection === it.key ? 'active' : ''}`}
            onClick={() => onToggle(it.key)}>
            {it.icon}
          </button>
        ))}
      </div>
      <div className="flex flex-col items-center w-full pb-1">
        {items.slice(3).map(it => (
          <button key={it.key} title={it.label}
            className={`actbar-btn ${activeSection === it.key ? 'active' : ''}`}
            onClick={() => onToggle(it.key)}>
            {it.icon}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ── Status Bar ───────────────────────────────────────────────────────────── */
function StatusBar({ status, lineCount, colNum, zoom }) {
  const statusColors = {
    idle: '#007acc', compiling: '#007acc',
    ok: '#007acc', warning: '#cca700', error: '#c72e0f'
  }
  const statusLabels = { idle: 'Ready', compiling: 'Compiling…', ok: 'OK', warning: 'Warnings', error: 'Error' }
  const bg = statusColors[status] || '#007acc'
  return (
    <div className="flex items-center flex-shrink-0 overflow-hidden select-none"
      style={{ height: 22, background: bg, borderTop: '1px solid rgba(0,0,0,0.3)' }}>
      <div className="statusbar-item gap-1.5">
        <span style={{ fontSize: 10 }}>⎇</span>
        <span>main</span>
      </div>
      <div className="statusbar-item">
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(255,255,255,0.7)', display: 'inline-block' }} />
        <span>{statusLabels[status] || status}</span>
      </div>
      <div className="ml-auto flex items-center">
        <div className="statusbar-item">Ln {lineCount}, Col {colNum}</div>
        <div className="statusbar-item" style={{ borderLeft: '1px solid rgba(255,255,255,0.2)' }}>Spaces: 2</div>
        <div className="statusbar-item" style={{ borderLeft: '1px solid rgba(255,255,255,0.2)' }}>UTF-8</div>
        <div className="statusbar-item" style={{ borderLeft: '1px solid rgba(255,255,255,0.2)' }}>GENEOScript</div>
        <div className="statusbar-item" style={{ borderLeft: '1px solid rgba(255,255,255,0.2)' }}>
          {zoom}%
        </div>
      </div>
    </div>
  )
}

/* ── SVG Icons ────────────────────────────────────────────────────────────── */
function ExplorerIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 3h8v2H3zm0 4h8v2H3zm0 4h6v2H3zm10-8h2l4 4v13H13V3zm2 1.5V8h3.5z"/>
    </svg>
  )
}
function SearchIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="22" y2="22"/>
    </svg>
  )
}
function HelpIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10"/>
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  )
}
function SettingsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  )
}

export default function App() {
  /* ── persistent state ── */
  const [projectName,  setProjectName]  = useLocalStorage('geneo_projectName', 'My Family Tree')
  const [currentTheme, setCurrentTheme] = useLocalStorage('geneo_theme',       'dark')
  const [script,       setScriptLS]     = useLocalStorage('geneo_script',       '')

  /* ── undo / redo ── */
  const { schedulePush, undo: undoScript, redo: redoScript, canUndo, canRedo } = useUndoRedo(script)

  const setScript = useCallback((val) => {
    setScriptLS(val)
    schedulePush(val)
  }, [setScriptLS, schedulePush])

  const handleUndo = useCallback(() => {
    const val = undoScript()
    if (val !== undefined) setScriptLS(val)
  }, [undoScript, setScriptLS])

  const handleRedo = useCallback(() => {
    const val = redoScript()
    if (val !== undefined) setScriptLS(val)
  }, [redoScript, setScriptLS])

  /* ── ui state ── */
  const [status,         setStatus]         = useState('idle')
  const [consoleLogs,    setConsoleLogs]     = useState([])
  const [mobileView,     setMobileView]      = useState('editor')
  const [activeSection,  setActiveSection]   = useState('explorer')
  const [sidebarVisible, setSidebarVisible]  = useState(true)
  const [cursorPos,      setCursorPos]       = useState({ line: 1, col: 1 })
  const [canvasZoom,     setCanvasZoom]      = useState(100)
  const [treeStats,      setTreeStats]       = useState(null)

  /* ── svg / model / mermaid state ── */
  const [svg,     setSvg]     = useState(null)
  const [mermaid, setMermaid] = useState('')
  const [model,   setModel]   = useState(null)

  /* ── search ── */
  const canvasRef = useRef(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedId,  setSelectedId]  = useState(null)

  const _safeId = id => (id || '').replace(/[^a-zA-Z0-9_]/g, '_')

  const matchedNodes = searchQuery.trim() && model?.nodes
    ? model.nodes.filter(n =>
        n.name?.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        n.id?.toLowerCase().includes(searchQuery.toLowerCase().trim())
      )
    : []

  const highlightIds = selectedId
    ? [_safeId(selectedId)]
    : matchedNodes.map(n => _safeId(n.id))

  const handleSearchChange = (q) => { setSearchQuery(q); setSelectedId(null) }
  const handleSearchSelect = (id) => {
    const next = selectedId === id ? null : id
    setSelectedId(next)
    if (next) canvasRef.current?.panToNode(_safeId(next))
  }

  /* ── modals ── */
  const [showMermaid,       setShowMermaid]       = useState(false)
  const [showHelp,          setShowHelp]          = useState(false)
  const [showConverter,     setShowConverter]     = useState(false)
  const [showMmdEditor,     setShowMmdEditor]     = useState(false)
  const [showRelFinder,     setShowRelFinder]     = useState(false)

  /* ── share ── */
  const [shareToast, setShareToast] = useState(false)

  const fileInputRef  = useRef(null)
  const importModeRef = useRef('json')

  /* ── CSS vars ── */
  useEffect(() => {
    document.documentElement.style.setProperty('--ec',       APP_COLOR)
    document.documentElement.style.setProperty('--ec-light', APP_COLOR_LIGHT)
  }, [])

  /* ── render Mermaid ── */
  const renderMermaid = useCallback(async (code) => {
    const mmd = window.mermaid
    mmd.initialize({ startOnLoad: false, theme: currentTheme, securityLevel: 'loose', flowchart: { curve: 'stepBefore', useMaxWidth: false, nodeSpacing: 80, rankSpacing: 80 } })
    const uid = `mmd_${++mmdRenderCounter}_${Date.now()}`
    try {
      const { svg: svgHtml } = await mmd.render(uid, code)
      document.getElementById('d' + uid)?.remove()
      document.querySelectorAll(`body > [id^="dmmd_"]`).forEach(el => el.remove())
      return svgHtml
    } catch (err) {
      document.getElementById('d' + uid)?.remove()
      throw err
    }
  }, [currentTheme])

  /* ── compile ── */
  const compile = useCallback(async (text) => {
    const src = text !== undefined ? text : script
    if (!src.trim()) {
      setConsoleLogs([{ type: 'info', message: 'Editor is empty — load a sample or start writing GENEOScript.', time: new Date() }])
      setStatus('idle'); return
    }
    setStatus('compiling')
    try {
      const res = await api.compile(src)
      if (!res.success) {
        setConsoleLogs(res.parseErrors.map(m => ({ type: 'error', message: m, time: new Date() })))
        setStatus('error'); return
      }
      setModel(res.model)
      setMermaid(res.mermaidCode)

      const GEN_ORDER = ['G+4','G+3','G+2','G+1','G0','G-1','G-2','G-3']
      const genMap = {}
      for (const n of res.model.nodes) genMap[n.generation] = (genMap[n.generation] || 0) + 1
      const genBreakdown = GEN_ORDER.filter(g => genMap[g]).map(g => ({ gen: g, count: genMap[g] }))
      const nodesWithAge = res.model.nodes.filter(n => n.age !== null && n.age !== undefined)
      const oldest   = nodesWithAge.length ? nodesWithAge.reduce((a, b) => a.age > b.age ? a : b) : null
      const youngest = nodesWithAge.length ? nodesWithAge.reduce((a, b) => a.age < b.age ? a : b) : null
      const maleCount   = res.model.nodes.filter(n => n.gender === 'M').length
      const femaleCount = res.model.nodes.filter(n => n.gender === 'F').length

      setTreeStats({
        persons: res.model.nodes.length,
        relations: res.model.relations.length,
        genBreakdown,
        oldest,
        youngest,
        maleCount,
        femaleCount,
      })
      const svgHtml = await renderMermaid(res.mermaidCode)
      setSvg(svgHtml)
      const errs = res.validationErrors
      const summary = {
        type: errs.length ? 'warning' : 'success',
        message: `Compiled successfully · ${res.model.nodes.length} persons · ${res.model.relations.length} relations${errs.length ? ` · ${errs.length} warning(s)` : ''}`,
        time: new Date()
      }
      setConsoleLogs([summary, ...errs.map(e => ({ ...e, time: new Date() }))])
      setStatus(errs.length ? 'warning' : 'ok')
    } catch (e) {
      setConsoleLogs([{ type: 'error', message: 'Render error: ' + e.message, time: new Date() }])
      setStatus('error')
    }
  }, [script, renderMermaid])

  /* ── re-render on theme change ── */
  useEffect(() => {
    if (!mermaid) return
    renderMermaid(mermaid).then(s => setSvg(s)).catch(() => {})
  }, [currentTheme]) // eslint-disable-line

  /* ── Ctrl+Enter ── */
  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); compile() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [compile])

  /* ── boot (+ shared URL detection) ── */
  useEffect(() => {
    const hash = window.location.hash
    if (hash.startsWith('#share=')) {
      try {
        const shared = decodeScript(hash.slice(7))
        window.history.replaceState(null, '', window.location.pathname)
        setScriptLS(shared)
        schedulePush(shared)
        setConsoleLogs([{ type: 'info', message: 'Shared family tree loaded from URL link.', time: new Date() }])
        setTimeout(() => compile(shared), 100)
        return
      } catch {}
    }
    if (!script.trim()) {
      const initial = SAMPLES[DEFAULT_SAMPLE]
      setScript(initial)
      setTimeout(() => compile(initial), 100)
    } else {
      setTimeout(() => compile(script), 100)
    }
  }, []) // eslint-disable-line

  const handleShare = () => {
    if (!script.trim()) return
    const encoded = encodeScript(script)
    const url = `${window.location.origin}${window.location.pathname}#share=${encoded}`
    navigator.clipboard.writeText(url).then(() => {
      setShareToast(true)
      setTimeout(() => setShareToast(false), 2800)
    }).catch(() => {
      prompt('Copy this link to share your tree:', url)
    })
  }

  const loadSample = (key) => {
    const text = SAMPLES[key] || SAMPLES[DEFAULT_SAMPLE]
    setScript(text)
    compile(text)
  }

  const clearAll = () => {
    if (!confirm('Clear editor content?')) return
    setScript(''); setSvg(null); setMermaid(''); setModel(null)
    setConsoleLogs([]); setStatus('idle'); setTreeStats(null)
  }

  const triggerImport = (mode) => { importModeRef.current = mode; fileInputRef.current?.click() }

  const handleFileImport = async (e) => {
    const file = e.target.files[0]; if (!file) return
    const text = await file.text()

    // .gen files are GENEOScript — load directly into editor and compile
    if (file.name.endsWith('.gen')) {
      setScript(text)
      compile(text)
      setConsoleLogs([{ type: 'info', message: `Loaded GENEOScript file "${file.name}" into editor`, time: new Date() }])
      e.target.value = ''
      return
    }

    try {
      const res = importModeRef.current === 'json' ? await api.importJson(text) : await api.importMermaid(text)
      setModel(res); setMermaid(res.mermaidCode)
      const s = await renderMermaid(res.mermaidCode); setSvg(s)
      setConsoleLogs([{ type: 'success', message: `Imported "${file.name}" · ${res.nodes.length} nodes · ${res.relations.length} relations`, time: new Date() }])
      setStatus('ok')
    } catch (err) {
      setConsoleLogs([{ type: 'error', message: 'Import error: ' + err.message, time: new Date() }])
      setStatus('error')
    }
    e.target.value = ''
  }

  const toggleSection = (key) => {
    if (key === 'help') { setShowHelp(true); return }
    if (key === 'settings') {
      setActiveSection(v => v === 'settings' ? 'explorer' : 'settings')
      setSidebarVisible(true); return
    }
    if (activeSection === key && sidebarVisible) { setSidebarVisible(false) }
    else { setActiveSection(key); setSidebarVisible(true) }
  }

  const lineCount = (script || '').split('\n').length
  const pn = projectName

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: 'var(--vsc-bg)', color: 'var(--vsc-text)' }}>

      <Header
        projectName={projectName}   currentTheme={currentTheme}  status={status}
        onProjectNameChange={setProjectName}  onThemeChange={setCurrentTheme}
        onHelp={() => setShowHelp(true)}  onCompile={() => compile()}
        onMenuToggle={() => setSidebarVisible(v => !v)}
        onShare={handleShare}  shareToast={shareToast}  hasScript={!!script.trim()}
      />

      <main className="flex flex-1 overflow-hidden min-h-0">

        {/* Activity Bar */}
        <ActivityBar activeSection={sidebarVisible ? activeSection : null} onToggle={toggleSection} />

        {/* Sidebar / Explorer */}
        {sidebarVisible && (
          <Sidebar
            activeSection={activeSection}
            hasSvg={!!svg}  hasMmd={!!mermaid}  hasScript={!!script.trim()}
            currentTheme={currentTheme}  onThemeChange={setCurrentTheme}
            treeStats={treeStats}
            hasModel={!!model}
            searchQuery={searchQuery}  matchedNodes={matchedNodes}  selectedId={selectedId}
            onSearchChange={handleSearchChange}  onSearchSelect={handleSearchSelect}
            onLoadSample={loadSample}  onClear={clearAll}
            onImportJson={() => { triggerImport('json') }}
            onImportMermaid={() => { triggerImport('mermaid') }}
            onExportSvg={()  => svg     && exportSVG(svg,     `${pn}.svg`)}
            onExportPng={()  => svg     && exportPNG(svg,     `${pn}.png`)}
            onExportJpg={()  => svg     && exportJPG(svg,     `${pn}.jpg`)}
            onExportMd={()   => mermaid && exportMarkdown(mermaid, pn)}
            onExportFam={()  => script.trim() && exportGENEOScript(script, pn)}
            onExportJson={() => exportJSON({ projectName: pn, version: '1.0', nodes: model?.nodes || [], relations: model?.relations || [], settings: { theme: currentTheme } })}
            onViewMermaid={() => { if (!mermaid.trim()) return alert('Compile a tree first.'); setShowMermaid(true) }}
            onConverter={() => setShowConverter(true)}
            onMermaidEditor={() => setShowMmdEditor(true)}
            onRelFinder={() => { if (!model) return alert('Compile a tree first.'); setShowRelFinder(true) }}
          />
        )}

        {/* Work area */}
        <div className="flex flex-col flex-1 overflow-hidden min-h-0">
          <div className="flex flex-1 overflow-hidden min-h-0">

            {/* Editor panel */}
            <div
              className={`flex-col border-r flex-shrink-0 overflow-hidden w-full md:w-[32%] ${mobileView === 'editor' ? 'flex' : 'hidden'} md:flex`}
              style={{ borderColor: 'var(--vsc-border)' }}>
              <Editor
                script={script}
                onScriptChange={setScript}
                onCompile={() => compile()}
                onCursorChange={setCursorPos}
                projectName={projectName}
                status={status}
                onUndo={handleUndo}
                onRedo={handleRedo}
                canUndo={canUndo}
                canRedo={canRedo}
              />
            </div>

            {/* Preview panel */}
            <div className={`flex-col flex-1 overflow-hidden min-h-0 ${mobileView === 'preview' ? 'flex' : 'hidden'} md:flex`}>
              {/* Canvas header */}
              <div className="flex items-center gap-0 border-b flex-shrink-0"
                style={{ borderColor: 'var(--vsc-border)', background: 'var(--vsc-tabbar)', height: 35 }}>
                <div className="flex items-center gap-2 px-4 h-full"
                  style={{ borderTop: '1px solid var(--vsc-accent)', background: 'var(--vsc-bg)', borderRight: '1px solid var(--vsc-border)' }}>
                  <span style={{ color: APP_COLOR, fontSize: 11 }}>◉</span>
                  <span className="text-xs" style={{ color: 'var(--vsc-text)' }}>Tree Preview</span>
                </div>
                <div className="ml-auto flex items-center gap-3 px-3">
                  {treeStats && (
                    <>
                      <span className="info-badge"><span style={{ color: '#569cd6' }}>⬡</span> {treeStats.persons} persons</span>
                      <span className="info-badge"><span style={{ color: '#ce9178' }}>⇢</span> {treeStats.relations} relations</span>
                    </>
                  )}
                  <span className="text-[10px]" style={{ color: 'var(--vsc-muted)' }}>Scroll · Drag · Pinch</span>
                </div>
              </div>
              <CanvasViewport
                ref={canvasRef}
                svgHtml={svg}
                highlightIds={highlightIds}
                onZoomChange={setCanvasZoom}
                emptyMessage={'Write GENEOScript and press <strong>▶ Compile</strong>,<br>or load a sample to get started.'}
              />
            </div>

          </div>

          {/* Console panel */}
          <Console logs={consoleLogs} />
        </div>

      </main>

      {/* Mobile bottom tab bar */}
      <div className="flex md:hidden border-t flex-shrink-0"
        style={{ background: 'var(--vsc-tabbar)', borderColor: 'var(--vsc-border)' }}>
        {[['editor','✏','Editor'],['menu','☰','Menu'],['compile','▶','Compile'],['preview','◉','Preview']].map(([k,ic,lb]) => (
          <button key={k}
            onClick={() => k === 'compile' ? compile() : setMobileView(k)}
            className="flex-1 py-2.5 flex flex-col items-center gap-0.5 transition-colors"
            style={{ color: mobileView === k ? APP_COLOR : 'var(--vsc-muted)', fontSize: 10, fontWeight: 700 }}>
            <span style={{ fontSize: 14, lineHeight: 1 }}>{ic}</span>
            {lb}
          </button>
        ))}
      </div>

      <StatusBar
        status={status}
        lineCount={cursorPos.line}
        colNum={cursorPos.col}
        zoom={canvasZoom}
      />

      <input ref={fileInputRef} type="file" hidden accept=".json,.md,.mmd,.txt,.gen" onChange={handleFileImport} />

      {showMermaid    && <MermaidModal     code={mermaid} onClose={() => setShowMermaid(false)} />}
      {showHelp       && <HelpModal                       onClose={() => setShowHelp(false)} />}
      {showConverter  && <ConverterModal
        editorContent={script}
        onLoadIntoEditor={setScript}
        onClose={() => setShowConverter(false)} />}
      {showMmdEditor  && <MermaidEditorModal
        editorContent={script} currentTheme={currentTheme}
        onLoadIntoEditor={setScript}
        onClose={() => setShowMmdEditor(false)} />}
      {showRelFinder  && <RelationFinderModal model={model} onClose={() => setShowRelFinder(false)} />}
    </div>
  )
}
