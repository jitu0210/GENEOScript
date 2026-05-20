import { useState } from 'react'
import { api } from '../../lib/api.js'

const MODES = [
  { id: 'geneo2json',    label: 'GENEOScript → JSON',    inputLabel: 'Input — GENEOScript' },
  { id: 'geneo2mermaid', label: 'GENEOScript → Mermaid', inputLabel: 'Input — GENEOScript' },
  { id: 'mermaid2geneo', label: 'Mermaid → GENEOScript', inputLabel: 'Input — Mermaid Code' },
  { id: 'json2mermaid',  label: 'JSON → Mermaid',        inputLabel: 'Input — JSON Project' },
  { id: 'json2geneo',    label: 'JSON → GENEOScript',    inputLabel: 'Input — JSON Project' },
]

export default function ConverterModal({ editorContent, onLoadIntoEditor, onClose }) {
  const [mode, setMode]     = useState('geneo2json')
  const [input, setInput]   = useState('')
  const [output, setOutput] = useState('')
  const [status, setStatus] = useState({ type: '', msg: '' })
  const [loading, setLoading] = useState(false)

  const currentMode = MODES.find(m => m.id === mode)
  const isFamInput  = mode === 'geneo2json' || mode === 'geneo2mermaid'
  const canLoad     = (mode === 'mermaid2geneo' || mode === 'json2geneo') && !!output

  const switchMode = (id) => { setMode(id); setInput(''); setOutput(''); setStatus({ type: '', msg: '' }) }

  const useEditorContent = () => {
    if (!editorContent?.trim()) { setStatus({ type: 'error', msg: 'Editor is empty — load a sample first.' }); return }
    setInput(editorContent)
  }

  const run = async () => {
    if (!input.trim()) { setStatus({ type: 'error', msg: 'Input is empty.' }); return }
    setLoading(true)
    try {
      const res = await api.convert(mode, input)
      setOutput(res.output)
      setStatus({ type: 'ok', msg: `Converted — ${res.stats}` })
    } catch (e) {
      setStatus({ type: 'error', msg: e.message })
      setOutput('')
    } finally { setLoading(false) }
  }

  const copyOutput = () => {
    if (!output) return
    navigator.clipboard.writeText(output)
  }

  const loadIntoEditor = () => {
    if (!output) return
    onLoadIntoEditor(output)
    onClose()
  }

  const statusColor = { ok: '#4ade80', error: '#f87171', '': '#686890' }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width: 'min(80vw, 1000px)', height: '80vh' }}>
        <div className="modal-header">
          <h3 className="text-sm font-bold text-fs-text">Syntax Converter</h3>
          <div className="flex gap-2">
            <button onClick={copyOutput} disabled={!output} className="btn-sm disabled:opacity-40">Copy Output</button>
            <button onClick={onClose} className="btn-sm">Close</button>
          </div>
        </div>

        {/* Mode tabs */}
        <div className="flex border-b overflow-x-auto flex-shrink-0" style={{ borderColor: '#222238' }}>
          {MODES.map(m => (
            <button key={m.id} onClick={() => switchMode(m.id)}
              className={`px-4 py-2 text-xs font-semibold border-b-2 whitespace-nowrap flex-shrink-0 transition-colors ${mode === m.id ? 'border-[var(--ec)] text-[color:var(--ec)]' : 'border-transparent text-muted hover:text-fs-text'}`}>
              {m.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex flex-1 gap-0 overflow-hidden min-h-0">
          <div className="flex flex-col flex-1 border-r min-w-0" style={{ borderColor: '#222238' }}>
            <div className="flex items-center justify-between px-3 py-1.5 border-b flex-shrink-0" style={{ borderColor: '#222238' }}>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted">{currentMode.inputLabel}</span>
              {isFamInput && <button onClick={useEditorContent} className="btn-sm text-[10px] py-0.5">Use Editor Content</button>}
            </div>
            <textarea value={input} onChange={e => setInput(e.target.value)}
              className="flex-1 p-3 editor-textarea resize-none text-xs"
              placeholder="Paste your input here…" />
          </div>

          <div className="flex flex-col items-center justify-center flex-shrink-0 px-3 gap-2">
            <button onClick={run} disabled={loading} className="btn-primary text-xs py-2 px-4 disabled:opacity-60">
              {loading ? '…' : 'Convert'}
            </button>
          </div>

          <div className="flex flex-col flex-1 min-w-0">
            <div className="flex items-center px-3 py-1.5 border-b flex-shrink-0" style={{ borderColor: '#222238' }}>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted">Output</span>
            </div>
            <textarea value={output} readOnly
              className="flex-1 p-3 editor-textarea resize-none text-xs opacity-80"
              placeholder="Output will appear here…" />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2 border-t flex-shrink-0" style={{ borderColor: '#222238', background: '#0a0a14' }}>
          <span className="text-xs" style={{ color: statusColor[status.type] }}>{status.msg}</span>
          {canLoad && <button onClick={loadIntoEditor} className="btn-sm btn-sm-accent text-xs">Load into Editor</button>}
        </div>
      </div>
    </div>
  )
}
