import { useState, useEffect, useRef, useCallback } from 'react'
import { EVENTS } from './constants/events.js'
import { SAMPLES } from './constants/samples.js'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import { api } from './lib/api.js'
import { exportSVG, exportPNG, exportJPG, exportMarkdown, exportGENEOScript, exportJSON } from './lib/export.js'

import Header          from './components/Header.jsx'
import Sidebar         from './components/Sidebar.jsx'
import Editor          from './components/Editor.jsx'
import CanvasViewport  from './components/CanvasViewport.jsx'
import Console         from './components/Console.jsx'
import MermaidModal    from './components/modals/MermaidModal.jsx'
import HelpModal       from './components/modals/HelpModal.jsx'
import ConverterModal  from './components/modals/ConverterModal.jsx'
import MermaidEditorModal from './components/modals/MermaidEditorModal.jsx'

let mmdRenderCounter = 0

export default function App() {
  /* ── persistent state ── */
  const [currentEvent,  setCurrentEventRaw]  = useLocalStorage('fam_event',       'wedding')
  const [projectName,   setProjectName]       = useLocalStorage('fam_projectName', 'My Family Tree')
  const [currentTheme,  setCurrentTheme]      = useLocalStorage('fam_theme',       'dark')
  const [scripts,       setScripts]           = useLocalStorage('fam_scripts',     { single: '', groom: '', bride: '' })

  /* ── ui state ── */
  const [activeSide,   setActiveSide]   = useState('groom')
  const [status,       setStatus]       = useState('idle')
  const [consoleLogs,  setConsoleLogs]  = useState([])
  const [sidebarOpen,  setSidebarOpen]  = useState(false)
  const [mobileView,   setMobileView]   = useState('editor') // 'editor' | 'preview'

  /* ── svg / model / mermaid state ── */
  const [svgs,    setSvgs]    = useState({ single: null, groom: null, bride: null })
  const [mermaids,setMermaids]= useState({ single: '', groom: '', bride: '' })
  const [models,  setModels]  = useState({ single: null, groom: null, bride: null })

  /* ── modals ── */
  const [showMermaid,  setShowMermaid]  = useState(false)
  const [showHelp,     setShowHelp]     = useState(false)
  const [showConverter,setShowConverter]= useState(false)
  const [showMmdEditor,setShowMmdEditor]= useState(false)

  /* ── file import ref ── */
  const fileInputRef = useRef(null)
  const importModeRef = useRef('json')

  const isDual = EVENTS[currentEvent]?.dual

  /* ── apply event CSS vars ── */
  useEffect(() => {
    const ev = EVENTS[currentEvent]
    document.documentElement.style.setProperty('--ec',       ev.color)
    document.documentElement.style.setProperty('--ec-light', ev.ecLight)
  }, [currentEvent])

  /* ── render a Mermaid code string to SVG HTML (browser-side) ── */
  const renderMermaid = useCallback(async (code) => {
    const mermaid = window.mermaid
    mermaid.initialize({ startOnLoad: false, theme: currentTheme, securityLevel: 'loose' })
    const uid = `mmd_${++mmdRenderCounter}_${Date.now()}`
    try {
      const { svg } = await mermaid.render(uid, code)
      const tmp = document.getElementById('d' + uid)
      if (tmp) tmp.remove()
      document.querySelectorAll(`body > [id^="dmmd_"]`).forEach(el => el.remove())
      return svg
    } catch (err) {
      const tmp = document.getElementById('d' + uid)
      if (tmp) tmp.remove()
      throw err
    }
  }, [currentTheme])

  /* ── save current editor script before switching ── */
  const saveCurrentScript = useCallback((newScripts) => {
    setScripts(prev => ({ ...prev, ...newScripts }))
  }, [setScripts])

  /* ── get active script text from state ── */
  const getScript = (side) => scripts[side] || ''

  /* ── compile single canvas ── */
  const compileSingle = useCallback(async (text) => {
    if (!text.trim()) {
      setConsoleLogs([{ type: 'info', message: 'Editor is empty — load a sample or start writing GENEOScript.' }])
      setStatus('idle'); return
    }
    try {
      const res = await api.compile(text)
      if (!res.success) {
        setConsoleLogs(res.parseErrors.map(m => ({ type: 'error', message: m })))
        setStatus('error'); return
      }
      setModels(p  => ({ ...p,  single: res.model }))
      setMermaids(p => ({ ...p, single: res.mermaidCode }))
      const svg = await renderMermaid(res.mermaidCode)
      setSvgs(p => ({ ...p, single: svg }))
      const errs = res.validationErrors
      const summary = { type: errs.length ? 'warning' : 'success', message: `Compiled · ${res.model.nodes.length} persons · ${res.model.relations.length} relations${errs.length ? ` · ${errs.length} warning(s)` : ''}` }
      setConsoleLogs([summary, ...errs])
      setStatus(errs.length ? 'warning' : 'ok')
    } catch (e) {
      setConsoleLogs([{ type: 'error', message: 'Error: ' + e.message }])
      setStatus('error')
    }
  }, [renderMermaid])

  /* ── compile wedding (dual) ── */
  const compileWedding = useCallback(async (groomText, brideText) => {
    const allLogs = []; let hasError = false

    const compileSide = async (text, prefix, side) => {
      if (!text.trim()) { setSvgs(p => ({ ...p, [side]: null })); return }
      try {
        const res = await api.compile(text)
        if (!res.success) {
          res.parseErrors.forEach(m => allLogs.push({ type: 'error', message: `[${prefix}] ${m}` }))
          hasError = true; return
        }
        const errs = res.validationErrors
        errs.forEach(e => allLogs.push({ ...e, message: `[${prefix}] ${e.message}` }))
        setModels(p   => ({ ...p,   [side]: res.model }))
        setMermaids(p => ({ ...p,   [side]: res.mermaidCode }))
        const svg = await renderMermaid(res.mermaidCode)
        setSvgs(p => ({ ...p, [side]: svg }))
        allLogs.unshift({ type: errs.length ? 'warning' : 'success', message: `${prefix}'s side compiled · ${res.model.nodes.length} persons · ${res.model.relations.length} relations` })
      } catch (e) {
        allLogs.push({ type: 'error', message: `[${prefix}] Render failed: ${e.message}` })
        hasError = true
      }
    }

    await compileSide(groomText, 'Groom', 'groom')
    await compileSide(brideText, 'Bride', 'bride')

    if (!groomText.trim() && !brideText.trim()) {
      setConsoleLogs([{ type: 'info', message: 'Both panels are empty — load a sample or start writing.' }])
      setStatus('idle'); return
    }
    setConsoleLogs(allLogs)
    setStatus(hasError ? 'error' : allLogs.some(l => l.type === 'warning') ? 'warning' : 'ok')
  }, [renderMermaid])

  /* ── main compile entry ── */
  const compile = useCallback(async () => {
    setStatus('compiling')
    if (isDual) await compileWedding(getScript('groom'), getScript('bride'))
    else        await compileSingle(getScript('single'))
  }, [isDual, scripts, compileWedding, compileSingle])

  /* ── re-render on theme change ── */
  useEffect(() => {
    const rerender = async () => {
      try {
        if (isDual) {
          if (mermaids.groom) { const svg = await renderMermaid(mermaids.groom); setSvgs(p => ({ ...p, groom: svg })) }
          if (mermaids.bride) { const svg = await renderMermaid(mermaids.bride); setSvgs(p => ({ ...p, bride: svg })) }
        } else {
          if (mermaids.single) { const svg = await renderMermaid(mermaids.single); setSvgs(p => ({ ...p, single: svg })) }
        }
      } catch {}
    }
    rerender()
  }, [currentTheme]) // eslint-disable-line

  /* ── switch event ── */
  const switchEvent = (key) => {
    setCurrentEventRaw(key)
    const ev = EVENTS[key]
    if (ev.dual) { setActiveSide('groom') }
    setSvgs({ single: null, groom: null, bride: null })
    setConsoleLogs([])
    setStatus('idle')
  }

  /* ── switch editor tab (wedding) ── */
  const switchSide = (side) => { setActiveSide(side) }

  /* ── update script for current active editor ── */
  const updateScript = (text) => {
    if (isDual) setScripts(p => ({ ...p, [activeSide]: text }))
    else        setScripts(p => ({ ...p, single: text }))
  }

  /* ── get current editor value ── */
  const currentScript = isDual ? (scripts[activeSide] || '') : (scripts.single || '')

  /* ── load sample ── */
  const loadSample = () => {
    if (isDual) {
      setScripts(p => ({ ...p, groom: SAMPLES.groom, bride: SAMPLES.bride }))
      setStatus('compiling')
      compileWedding(SAMPLES.groom, SAMPLES.bride)
    } else {
      const key = SAMPLES[currentEvent] ? currentEvent : 'single'
      const sample = SAMPLES[key]
      setScripts(p => ({ ...p, single: sample }))
      setStatus('compiling')
      compileSingle(sample)
    }
  }

  /* ── clear ── */
  const clearAll = () => {
    if (!confirm('Clear editor content?')) return
    if (isDual) setScripts(p => ({ ...p, groom: '', bride: '' }))
    else        setScripts(p => ({ ...p, single: '' }))
    setSvgs({ single: null, groom: null, bride: null })
    setConsoleLogs([])
    setStatus('idle')
  }

  /* ── Ctrl+Enter global ── */
  useEffect(() => {
    const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); compile() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [compile])

  /* ── boot: compile samples on first load ── */
  useEffect(() => {
    const hasContent = isDual ? (scripts.groom || scripts.bride) : scripts.single
    if (!hasContent) {
      if (isDual) {
        setScripts(p => ({ ...p, groom: SAMPLES.groom, bride: SAMPLES.bride }))
        setTimeout(() => compileWedding(SAMPLES.groom, SAMPLES.bride), 100)
      } else {
        const key = SAMPLES[currentEvent] ? currentEvent : 'single'
        setScripts(p => ({ ...p, single: SAMPLES[key] }))
        setTimeout(() => compileSingle(SAMPLES[key]), 100)
      }
    } else {
      setTimeout(() => {
        if (isDual) compileWedding(scripts.groom || '', scripts.bride || '').catch(() => {})
        else        compileSingle(scripts.single || '').catch(() => {})
      }, 100)
    }
  }, []) // eslint-disable-line

  /* ── file import ── */
  const triggerImport = (mode) => { importModeRef.current = mode; fileInputRef.current?.click() }

  const handleFileImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const text = await file.text()
    try {
      let res
      if (importModeRef.current === 'json') res = await api.importJson(text)
      else                                   res = await api.importMermaid(text)

      setModels(p   => ({ ...p,   [isDual ? activeSide : 'single']: res }))
      setMermaids(p => ({ ...p,   [isDual ? activeSide : 'single']: res.mermaidCode }))
      const svg = await renderMermaid(res.mermaidCode)
      setSvgs(p => ({ ...p, [isDual ? activeSide : 'single']: svg }))
      setConsoleLogs([{ type: 'success', message: `Imported "${file.name}" · ${res.nodes.length} nodes · ${res.relations.length} relations` }])
      setStatus('ok')
    } catch (err) {
      setConsoleLogs([{ type: 'error', message: 'Import error: ' + err.message }])
      setStatus('error')
    }
    e.target.value = ''
  }

  /* ── mermaid modal code ── */
  const mermaidModalCode = isDual
    ? `// GROOM'S SIDE\n${mermaids.groom || '// not compiled'}\n\n// BRIDE'S SIDE\n${mermaids.bride || '// not compiled'}`
    : (mermaids.single || '')

  const pn = projectName

  /* ── shared canvas header ── */
  const CanvasHeader = ({ color, label }) => (
    <div className="flex items-center gap-2 px-3 py-2 border-b flex-shrink-0"
      style={{ borderColor: '#222238', background: '#0e0e1a' }}>
      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
      <span className="text-xs font-semibold" style={{ color }}>{label}</span>
      <span className="ml-auto text-[10px] text-muted hidden sm:block">Scroll · Drag · Pinch</span>
    </div>
  )

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: '#08080E', color: '#eaeaf5' }}>

      <Header
        currentEvent={currentEvent}  projectName={projectName}  currentTheme={currentTheme}  status={status}
        onEventChange={switchEvent}  onProjectNameChange={setProjectName}  onThemeChange={setCurrentTheme}
        onHelp={() => setShowHelp(true)}  onCompile={compile}  onMenuToggle={() => setSidebarOpen(v => !v)}
      />

      {/* Event bar */}
      <div className="flex items-center gap-2 px-3 border-b flex-shrink-0 text-xs"
        style={{ background: 'var(--ec-light)', borderColor: 'rgba(200,255,62,0.12)', minHeight: 36, paddingTop: 4, paddingBottom: 4 }}>
        {/* Mobile: compact inline event selector */}
        <select
          className="sm:hidden select-dark py-0.5 flex-1 min-w-0 text-[11px]"
          value={currentEvent}
          onChange={e => switchEvent(e.target.value)}>
          <option value="wedding">Wedding (Vivah)</option>
          <option value="sagai">Engagement (Sagai)</option>
          <option value="mundan">Mundan</option>
          <option value="namkaran">Namkaran</option>
          <option value="annaprashan">Annaprashan</option>
          <option value="vastu">Vastu Puja</option>
          <option value="upanayana">Upanayana</option>
          <option value="godhbharai">Godh Bharai</option>
          <option value="birthday">Birthday</option>
          <option value="custom">Custom Event</option>
        </select>
        {/* Desktop: event badge + description */}
        <span className="hidden sm:inline font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider flex-shrink-0"
          style={{ background: 'var(--ec)', color: '#08080E' }}>{EVENTS[currentEvent]?.name}</span>
        <span className="hidden sm:inline text-muted truncate">{EVENTS[currentEvent]?.desc}</span>
        {isDual && (
          <span className="ml-auto text-[10px] font-semibold px-2 py-0.5 rounded border flex-shrink-0"
            style={{ color: 'var(--ec)', borderColor: 'var(--ec)' }}>Dual Canvas</span>
        )}
      </div>

      {/* Main area */}
      <main className="flex flex-1 overflow-hidden min-h-0">

        {/* Mobile sidebar overlay backdrop */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden"
            style={{ background: 'rgba(8,8,14,0.7)' }}
            onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar — fixed overlay on < lg, static on lg+ */}
        <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:relative z-40 lg:z-auto h-full transition-transform duration-200`}>
          <Sidebar
            isDual={isDual}
            hasSingleSvg={!!svgs.single}    hasGroomSvg={!!svgs.groom}      hasBrideSvg={!!svgs.bride}
            hasSingleMmd={!!mermaids.single} hasGroomMmd={!!mermaids.groom}  hasBrideMmd={!!mermaids.bride}
            hasSingleScript={!!(scripts.single?.trim())} hasGroomScript={!!(scripts.groom?.trim())} hasBrideScript={!!(scripts.bride?.trim())}
            onLoadSample={loadSample}  onClear={clearAll}
            onImportJson={() => { triggerImport('json'); setSidebarOpen(false) }}
            onImportMermaid={() => { triggerImport('mermaid'); setSidebarOpen(false) }}
            onExportSvg={()  => svgs.single   && exportSVG(svgs.single,   `${pn}.svg`)}
            onExportPng={()  => svgs.single   && exportPNG(svgs.single,   `${pn}.png`)}
            onExportJpg={()  => svgs.single   && exportJPG(svgs.single,   `${pn}.jpg`)}
            onExportMd={()   => mermaids.single && exportMarkdown(mermaids.single, pn)}
            onExportFam={()  => scripts.single?.trim() && exportGENEOScript(scripts.single, pn)}
            onExportGroomSvg={()  => svgs.groom     && exportSVG(svgs.groom,   `${pn}-groom.svg`)}
            onExportGroomPng={()  => svgs.groom     && exportPNG(svgs.groom,   `${pn}-groom.png`)}
            onExportGroomMd={()   => mermaids.groom && exportMarkdown(mermaids.groom, pn, 'groom')}
            onExportGroomFam={()  => scripts.groom?.trim() && exportGENEOScript(scripts.groom, pn, 'groom')}
            onExportBrideSvg={()  => svgs.bride     && exportSVG(svgs.bride,   `${pn}-bride.svg`)}
            onExportBridePng={()  => svgs.bride     && exportPNG(svgs.bride,   `${pn}-bride.png`)}
            onExportBrideMd={()   => mermaids.bride && exportMarkdown(mermaids.bride, pn, 'bride')}
            onExportBrideFam={()  => scripts.bride?.trim() && exportGENEOScript(scripts.bride, pn, 'bride')}
            onExportJson={() => {
              const payload = isDual
                ? { projectName: pn, event: currentEvent, version: '1.0', groom: models.groom, bride: models.bride, settings: { theme: currentTheme } }
                : { projectName: pn, event: currentEvent, version: '1.0', nodes: models.single?.nodes || [], relations: models.single?.relations || [], settings: { theme: currentTheme } }
              exportJSON(payload)
            }}
            onViewMermaid={() => { if (!mermaidModalCode.trim()) return alert('Compile a tree first.'); setShowMermaid(true); setSidebarOpen(false) }}
            onConverter={() => { setShowConverter(true); setSidebarOpen(false) }}
            onMermaidEditor={() => { setShowMmdEditor(true); setSidebarOpen(false) }}
          />
        </div>

        {/* Work area */}
        <div className="flex flex-1 overflow-hidden min-h-0">

          {/* Editor panel — full-width on mobile (toggled), 42% on md+ */}
          <div
            className={`flex-col border-r flex-shrink-0 overflow-hidden w-full md:w-[42%] ${mobileView === 'editor' ? 'flex' : 'hidden'} md:flex`}
            style={{ borderColor: '#222238' }}>
            <Editor
              isDual={isDual}  activeSide={activeSide}  script={currentScript}
              onScriptChange={updateScript}  onSideChange={switchSide}  onCompile={compile}
            />
          </div>

          {/* Preview panel — full-width on mobile (toggled), flex-1 on md+ */}
          <div className={`flex-col flex-1 overflow-hidden min-h-0 ${mobileView === 'preview' ? 'flex' : 'hidden'} md:flex`}>
            {!isDual ? (
              <>
                <CanvasHeader color="var(--ec)" label="Tree Preview" />
                <CanvasViewport
                  svgHtml={svgs.single}
                  emptyMessage={'Write GENEOScript and press <strong>▶ Compile</strong>,<br>or tap <strong>Compile</strong> below to get started.'}
                />
              </>
            ) : (
              /* Dual canvas: side-by-side on md+, stacked on mobile */
              <div className="flex flex-col md:flex-row flex-1 overflow-hidden min-h-0">
                <div className="flex flex-col flex-1 border-b md:border-b-0 md:border-r overflow-hidden min-h-0"
                  style={{ borderColor: '#222238', minHeight: 180 }}>
                  <CanvasHeader color="#3b82f6" label="Groom's Family Tree" />
                  <CanvasViewport svgHtml={svgs.groom} emptyMessage="Groom's family tree will appear here" />
                </div>
                <div className="flex flex-col flex-1 overflow-hidden min-h-0" style={{ minHeight: 180 }}>
                  <CanvasHeader color="#ec4899" label="Bride's Family Tree" />
                  <CanvasViewport svgHtml={svgs.bride} emptyMessage="Bride's family tree will appear here" />
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* Mobile bottom tab bar — hidden on md+ */}
      <div className="flex md:hidden border-t flex-shrink-0" style={{ background: '#0e0e1a', borderColor: '#222238' }}>
        <button
          onClick={() => setMobileView('editor')}
          className="flex-1 py-2.5 flex flex-col items-center gap-0.5 transition-colors"
          style={{ color: mobileView === 'editor' ? 'var(--ec)' : '#686890' }}>
          <span style={{ fontSize: 15, lineHeight: 1 }}>✏</span>
          <span style={{ fontSize: 10, fontWeight: 700 }}>Editor</span>
        </button>
        <button
          onClick={() => setSidebarOpen(v => !v)}
          className="flex-1 py-2.5 flex flex-col items-center gap-0.5 text-muted transition-colors">
          <span style={{ fontSize: 15, lineHeight: 1 }}>☰</span>
          <span style={{ fontSize: 10, fontWeight: 700 }}>Menu</span>
        </button>
        <button
          onClick={compile}
          className="flex-1 py-2.5 flex flex-col items-center gap-0.5 transition-colors"
          style={{ color: 'var(--ec)' }}>
          <span style={{ fontSize: 15, lineHeight: 1 }}>▶</span>
          <span style={{ fontSize: 10, fontWeight: 700 }}>Compile</span>
        </button>
        <button
          onClick={() => setMobileView('preview')}
          className="flex-1 py-2.5 flex flex-col items-center gap-0.5 transition-colors"
          style={{ color: mobileView === 'preview' ? 'var(--ec)' : '#686890' }}>
          <span style={{ fontSize: 15, lineHeight: 1 }}>◉</span>
          <span style={{ fontSize: 10, fontWeight: 700 }}>Preview</span>
        </button>
      </div>

      <Console logs={consoleLogs} />

      {/* Hidden file input */}
      <input ref={fileInputRef} type="file" hidden accept=".json,.md,.mmd,.txt,.gen" onChange={handleFileImport} />

      {/* Modals */}
      {showMermaid    && <MermaidModal     code={mermaidModalCode} onClose={() => setShowMermaid(false)} />}
      {showHelp       && <HelpModal                                onClose={() => setShowHelp(false)} />}
      {showConverter  && <ConverterModal
        editorContent={currentScript}
        onLoadIntoEditor={(text) => { if (isDual) setScripts(p => ({ ...p, [activeSide]: text })); else setScripts(p => ({ ...p, single: text })) }}
        onClose={() => setShowConverter(false)} />}
      {showMmdEditor  && <MermaidEditorModal
        editorContent={currentScript} currentTheme={currentTheme}
        onLoadIntoEditor={(text) => { if (isDual) setScripts(p => ({ ...p, [activeSide]: text })); else setScripts(p => ({ ...p, single: text })) }}
        onClose={() => setShowMmdEditor(false)} />}
    </div>
  )
}
