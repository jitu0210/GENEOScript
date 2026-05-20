import { useState, useRef, useCallback } from 'react'
import { api } from '../../lib/api.js'

let mmdCounter = 0

export default function MermaidEditorModal({ editorContent, currentTheme, onLoadIntoEditor, onClose }) {
  const [code, setCode]     = useState('')
  const [status, setStatus] = useState({ type: '', msg: '' })
  const [loading, setLoading] = useState(false)
  const [copied, setCopied]   = useState(false)
  const previewRef = useRef(null)

  const setMsg = (type, msg) => setStatus({ type, msg })

  const loadFromFam = async () => {
    if (!editorContent?.trim()) { setMsg('error', 'GENEOScript editor is empty — load or write a script first.'); return }
    try {
      const res = await api.compile(editorContent)
      if (!res.success) { setMsg('error', 'Parse error: ' + (res.parseErrors[0] || 'unknown')); return }
      setCode(res.mermaidCode)
      await renderCode(res.mermaidCode)
    } catch (e) { setMsg('error', e.message) }
  }

  const renderCode = useCallback(async (raw) => {
    const trimmed = raw?.trim() || code?.trim()
    if (!trimmed) { setMsg('warn', 'Nothing to render.'); return }
    setLoading(true); setMsg('info', 'Rendering…')
    try {
      const mermaid = window.mermaid
      mermaid.initialize({ startOnLoad: false, theme: currentTheme, securityLevel: 'loose' })
      const uid = `mmd_ed_${++mmdCounter}_${Date.now()}`
      const { svg } = await mermaid.render(uid, trimmed)
      if (previewRef.current) {
        previewRef.current.innerHTML = svg
        const svgEl = previewRef.current.querySelector('svg')
        if (svgEl) { svgEl.style.maxWidth = '100%'; svgEl.style.height = 'auto' }
      }
      const tmp = document.getElementById('d' + uid)
      if (tmp) tmp.remove()
      setMsg('ok', 'Rendered successfully')
    } catch (e) {
      if (previewRef.current) previewRef.current.innerHTML = `<div style="color:#f87171;padding:12px;font-size:12px"><strong>Render error:</strong><br>${e.message}</div>`
      setMsg('error', 'Render error: ' + e.message)
    } finally { setLoading(false) }
  }, [code, currentTheme])

  const loadIntoEditor = async () => {
    if (!code.trim()) { setMsg('error', 'Mermaid editor is empty.'); return }
    try {
      const res = await api.convert('mermaid2geneo', code)
      onLoadIntoEditor(res.output)
      onClose()
    } catch (e) { setMsg('error', e.message) }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const s = e.target.selectionStart
      const next = code.slice(0, s) + '  ' + code.slice(e.target.selectionEnd)
      setCode(next)
      requestAnimationFrame(() => { e.target.selectionStart = e.target.selectionEnd = s + 2 })
    }
  }

  const copyCode = () => {
    if (!code) return
    navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  const statusColor = { ok: '#4ade80', error: '#f87171', info: '#60a5fa', warn: '#fbbf24', '': '#686890' }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width: 'min(85vw, 1100px)', height: '82vh' }}>
        <div className="modal-header">
          <h3 className="text-sm font-bold text-fs-text">Mermaid Code Editor</h3>
          <div className="flex gap-2 flex-wrap">
            <button onClick={loadFromFam}    className="btn-sm">Load from GENEOScript</button>
            <button onClick={loadIntoEditor} className="btn-sm btn-sm-accent">→ Load into GENEOScript Editor</button>
            <button onClick={copyCode}       className="btn-sm">{copied ? 'Copied!' : 'Copy Code'}</button>
            <button onClick={onClose}        className="btn-sm">Close</button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden min-h-0">
          {/* Left: code */}
          <div className="flex flex-col flex-1 border-r min-w-0" style={{ borderColor: '#222238' }}>
            <div className="px-3 py-1.5 border-b text-[10px] font-bold uppercase tracking-wider text-muted flex-shrink-0" style={{ borderColor: '#222238' }}>Mermaid Code</div>
            <textarea value={code} onChange={e => setCode(e.target.value)} onKeyDown={handleKeyDown}
              className="flex-1 p-3 editor-textarea resize-none text-xs"
              placeholder={'graph TB\n  A["Person A"] -->|"parent"| B["Person B"]\n\nPaste or type Mermaid code here,\nthen click Render to preview.'} />
          </div>

          {/* Right: preview */}
          <div className="flex flex-col flex-1 min-w-0">
            <div className="flex items-center justify-between px-3 py-1.5 border-b flex-shrink-0" style={{ borderColor: '#222238' }}>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Live Preview</span>
              <button onClick={() => renderCode()} disabled={loading} className="btn-sm btn-sm-accent text-[10px] py-0.5">
                {loading ? 'Rendering…' : '▶ Render'}
              </button>
            </div>
            <div ref={previewRef} className="flex-1 overflow-auto p-4 flex items-center justify-center">
              <p className="text-muted text-sm text-center">Write Mermaid code and click <strong>Render</strong>,<br />or use <strong>Load from GENEOScript</strong> to start.</p>
            </div>
          </div>
        </div>

        <div className="px-4 py-2 border-t flex-shrink-0" style={{ borderColor: '#222238', background: '#0a0a14' }}>
          <span className="text-xs" style={{ color: statusColor[status.type] }}>{status.msg}</span>
        </div>
      </div>
    </div>
  )
}
