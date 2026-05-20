import { useState } from 'react'

export default function MermaidModal({ code, onClose }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width: 'min(60vw, 860px)', maxHeight: '80vh' }}>
        <div className="modal-header">
          <h3 className="text-sm font-bold text-fs-text">Generated Mermaid Code</h3>
          <div className="flex gap-2">
            <button onClick={copy} className="btn-sm">{copied ? 'Copied!' : 'Copy'}</button>
            <button onClick={onClose} className="btn-sm">Close</button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-4">
          <pre className="text-xs font-mono text-muted whitespace-pre-wrap leading-relaxed" style={{ color: '#c4c4e0' }}>{code || '// Compile a tree first'}</pre>
        </div>
      </div>
    </div>
  )
}
