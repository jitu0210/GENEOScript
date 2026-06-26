import { useState } from 'react'

const TABS = [
  { id: 'intro',      label: 'Overview'     },
  { id: 'syntax',     label: 'Syntax'       },
  { id: 'relations',  label: 'Relations'    },
  { id: 'validation', label: 'Validation'   },
  { id: 'samples',    label: 'Samples'      },
  { id: 'canvas',     label: 'Canvas'       },
  { id: 'io',         label: 'Import/Export'},
  { id: 'shortcuts',  label: 'Shortcuts'    },
  { id: 'example',    label: 'Full Example' },
]

function Code({ children }) {
  return <div className="help-code"><pre>{children}</pre></div>
}

function Tip({ children }) {
  return <div className="help-tip">{children}</div>
}

function Table({ headers, rows }) {
  return (
    <table className="help-table">
      <thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} dangerouslySetInnerHTML={{ __html: cell }} />)}</tr>)}</tbody>
    </table>
  )
}

const TAB_CONTENT = {
  intro: () => (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed" style={{ color: '#c4c4e0' }}><strong style={{ color: '#eaeaf5' }}>GENEOScript</strong> is a code-first family tree language. Write structured text describing people and their relationships — the tool compiles it instantly into a colour-coded, zoomable diagram.</p>
      <div className="text-xs font-bold uppercase tracking-widest text-muted mb-2">How It Works</div>
      <div className="flex flex-wrap gap-2">
        {[['1','Write GENEOScript','PERSON blocks + RELATION statements'],['2','Compile','Click Compile or Ctrl+Enter'],['3','Visual Tree','Rendered with zoom & pan'],['4','Export','SVG, PNG, JPG, MD, JSON']].map(([n,l,d]) => (
          <div key={n} className="flex-1 min-w-[120px] border rounded-lg p-3 text-center" style={{ background: '#161625', borderColor: '#222238' }}>
            <div className="w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center mx-auto mb-1" style={{ background: 'var(--ec)', color: '#08080E' }}>{n}</div>
            <div className="text-xs font-semibold text-fs-text">{l}</div>
            <div className="text-[10px] text-muted mt-0.5">{d}</div>
          </div>
        ))}
      </div>
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Keyboard Shortcuts</div>
      <Table headers={['Shortcut','Action']} rows={[['<kbd class="bg-surface2 px-1 rounded text-[10px]">Ctrl+Enter</kbd>','Compile / re-render the tree'],['<kbd class="bg-surface2 px-1 rounded text-[10px]">Tab</kbd>','Indent in editor (2 spaces)'],['Scroll on canvas','Zoom toward cursor'],['Click + drag','Pan the tree']]} />
    </div>
  ),
  syntax: () => (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-widest text-muted">PERSON Block</div>
      <Code>{`PERSON <UNIQUE_ID>\nNAME   <Full Name>\nAGE    <integer>\nGENDER <M | F>\nGEN    <generation code>\nSTATUS <optional free text>`}</Code>
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Generation Codes (GEN)</div>
      <Table headers={['Code','Label','Typical Members']} rows={[['G+4','Great-Great Grandparents','Oldest ancestors'],['G+3','Great Grandparents','Pardada, Pardadi'],['G+2','Grandparents','Dada, Dadi, Nana, Nani'],['G+1','Parents','Father, Mother, Chacha, Mama'],['G0','Self / Ego','Person the tree centres on'],['G-1','Children','Sons, daughters'],['G-2','Grandchildren','Grandsons, granddaughters'],['G-3','Great Grandchildren','Great-grandchildren']]} />
      <div className="text-xs font-bold uppercase tracking-widest text-muted">RELATION Statement</div>
      <Code>{`RELATION <FROM_ID> <TYPE> <TO_ID>\n\n// Examples:\nRELATION DAD FATHER_OF SON\nRELATION SON CHILD_OF  DAD\nRELATION DAD MARRIED_TO MOM`}</Code>
    </div>
  ),
  relations: () => (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Parent – Child (solid arrow →)</div>
      <Table headers={['Type','Edge','Notes']} rows={[['PARENT_OF','→','Generic parent'],['FATHER_OF','→','Requires GENDER M'],['MOTHER_OF','→','Requires GENDER F'],['CHILD_OF','←','Reverse of PARENT_OF'],['SON_OF','←','Reverse of FATHER_OF'],['DAUGHTER_OF','←','Reverse of MOTHER_OF']]} />
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Marriage (solid line)</div>
      <Table headers={['Type','Edge']} rows={[['MARRIED_TO','——'],['CORE_COUPLE','⇒ bold']]} />
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Extended / Dashed</div>
      <Table headers={['Type','Use Case']} rows={[['SIBLING_OF','Generic sibling'],['BROTHER_OF / SISTER_OF','Explicit sibling'],['COUSIN_OF','Cousin'],['HALF_SIBLING','Half-sibling'],['STEP_PARENT / STEP_CHILD','Step relations'],['ADOPTIVE_PARENT / ADOPTED_BY','Adoptive'],['GODPARENT_OF / GODCHILD_OF','Spiritual']]} />
      <Tip>Dashed edges visually distinguish non-biological relationships from solid blood/marriage lines.</Tip>
    </div>
  ),
  validation: () => (
    <div className="space-y-4">
      <p className="text-sm text-muted">The validator runs after every compile. Errors stop rendering; warnings render but are flagged.</p>
      <Table headers={['#','Rule','Type','Description']} rows={[['1','Duplicate ID','Error','No two PERSON blocks may share an ID'],['2','Required Fields','Warning','NAME, GENDER, GEN recommended'],['3','Age Rule','Error','Parent age must be ≥ child age + 15'],['4','Gender Rule','Error','FATHER_OF requires M; MOTHER_OF requires F'],['5','Generation Rule','Warning','Parent GEN must be exactly 1 higher'],['6','Marriage Rule','Warning','Both spouses must share the same GEN'],['7','Circular Ancestry','Error','No ancestor chain may loop back to itself']]} />
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Console Icons</div>
      <Table headers={['Icon','Meaning']} rows={[['✓ green','Compiled cleanly'],['⚠ yellow','Warnings — review advised'],['✗ red','Error — fix before rendering'],['ℹ blue','General message']]} />
    </div>
  ),
  samples: () => (
    <div className="space-y-4">
      <p className="text-sm text-muted">Pick a pre-built family type from the sidebar dropdown and click <strong style={{ color: '#eaeaf5' }}>◆ Load Sample</strong> to populate the editor instantly.</p>
      <Table headers={['Sample','Description']} rows={[['Small Family','2 parents, 2 children + paternal grandparents (3 gen)'],['Nuclear Family','Grandparents, parents + 3 children'],['Joint Family','Grandparents with 2 married sons and their children'],['Extended Family','Grandparents, parents, uncle/aunt, cousins'],['Single Parent Family','Mother with 2 children and maternal grandparents'],['Blended Family','Remarried couple with step-children + shared child'],['Multi-Generational','4 full generations (great-grandparents to grandchildren)'],['Large Family','Grandparents, 3 married children, 6 grandchildren']]} />
      <Tip>Each sample uses realistic Indian names and correct GEN codes. Edit any loaded sample freely — all changes are auto-saved.</Tip>
    </div>
  ),
  canvas: () => (
    <div className="space-y-4">
      <Table headers={['Control','Action']} rows={[['− button','Zoom out (77% per click)'],['+ button','Zoom in (130% per click)'],['Fit','Auto-scale to fill canvas'],['1:1','Reset to 100% zoom'],['[ ]','Toggle fullscreen (Esc to exit)'],['Scroll wheel','Zoom toward cursor'],['Click + drag','Pan freely'],['Two-finger pinch','Pinch-to-zoom on touch']]} />
      <Tip>Every compile auto-fits the tree to the viewport so you always start with a full overview.</Tip>
    </div>
  ),
  io: () => (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Import</div>
      <Table headers={['Format','What it restores']} rows={[['JSON Project (.json)','Full project: nodes, relations, name, settings'],['Mermaid Diagram (.mmd/.md)','Extracts nodes and edges from graph TB syntax']]} />
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Export</div>
      <Table headers={['Format','Best For']} rows={[['SVG','Presentations, print, web embedding'],['PNG','WhatsApp, email (2× retina quality)'],['JPG','Smaller files with white background'],['Markdown','GitHub README, Notion, Obsidian'],['JSON Project','Save/share progress, re-importable']]} />
    </div>
  ),
  shortcuts: () => (
    <div className="space-y-4">
      <p className="text-sm text-muted">All keyboard shortcuts available in GENEOScript. These work globally unless the canvas or a modal has focus.</p>
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Editor</div>
      <Table
        headers={['Shortcut', 'Action']}
        rows={[
          ['<kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Ctrl + Enter</kbd>', 'Compile / re-render the tree'],
          ['<kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Ctrl + Z</kbd>', 'Undo last edit'],
          ['<kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Ctrl + Shift + Z</kbd> &nbsp;/&nbsp; <kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Ctrl + Y</kbd>', 'Redo'],
          ['<kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Tab</kbd>', 'Indent 2 spaces at cursor'],
        ]}
      />
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Canvas</div>
      <Table
        headers={['Control', 'Action']}
        rows={[
          ['<kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Scroll wheel</kbd>', 'Zoom toward cursor'],
          ['<kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Click + drag</kbd>', 'Pan the tree'],
          ['<kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Pinch</kbd> (touch)', 'Pinch-to-zoom'],
          ['<span style="font-family:monospace">+</span> button', 'Zoom in (×1.3 per click)'],
          ['<span style="font-family:monospace">−</span> button', 'Zoom out (×0.77 per click)'],
          ['<span style="font-family:monospace">Fit</span> button', 'Auto-scale tree to viewport'],
          ['<span style="font-family:monospace">1:1</span> button', 'Reset zoom to 100%'],
          ['<span style="font-family:monospace">[ ]</span> button', 'Toggle fullscreen'],
        ]}
      />
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Modals &amp; UI</div>
      <Table
        headers={['Control', 'Action']}
        rows={[
          ['<kbd class="bg-surface2 px-1.5 py-0.5 rounded text-[10px] font-mono">Esc</kbd>', 'Close any open modal or exit fullscreen'],
          ['Click outside modal', 'Dismiss modal'],
        ]}
      />
      <Tip>Undo history is kept in memory for the current session (up to 100 snapshots, grouped by ~600 ms of inactivity).</Tip>
    </div>
  ),

  example: () => (
    <div className="space-y-4">
      <p className="text-sm text-muted">A complete 3-generation nuclear family. Paste into the editor and hit Compile to see it rendered.</p>
      <Code>{`PERSON GDF_P2_001\nNAME Ramesh Gupta\nAGE 70\nGENDER M\nGEN G+2\n\nPERSON GDM_P2_001\nNAME Sarla Gupta\nAGE 66\nGENDER F\nGEN G+2\n\nPERSON DAD_P1_001\nNAME Manoj Gupta\nAGE 44\nGENDER M\nGEN G+1\n\nPERSON MOM_P1_001\nNAME Lata Gupta\nAGE 41\nGENDER F\nGEN G+1\n\nPERSON SON_G0_001\nNAME Rahul Gupta\nAGE 18\nGENDER M\nGEN G0\n\nPERSON DAU_G0_001\nNAME Priya Gupta\nAGE 15\nGENDER F\nGEN G0\n\nRELATION GDF_P2_001 MARRIED_TO GDM_P2_001\nRELATION GDF_P2_001 FATHER_OF  DAD_P1_001\nRELATION GDM_P2_001 MOTHER_OF  DAD_P1_001\nRELATION DAD_P1_001 MARRIED_TO MOM_P1_001\nRELATION DAD_P1_001 FATHER_OF  SON_G0_001\nRELATION MOM_P1_001 MOTHER_OF  SON_G0_001\nRELATION DAD_P1_001 FATHER_OF  DAU_G0_001\nRELATION MOM_P1_001 MOTHER_OF  DAU_G0_001`}</Code>
    </div>
  ),
}

export default function HelpModal({ onClose }) {
  const [activeTab, setActiveTab] = useState('intro')
  const Content = TAB_CONTENT[activeTab] || (() => null)

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width: 'min(75vw, 900px)', height: '85vh' }}>
        <div className="modal-header">
          <h3 className="text-sm font-bold text-fs-text">GENEOScript Reference Guide</h3>
          <button onClick={onClose} className="btn-sm">Close</button>
        </div>

        {/* Tab nav */}
        <div className="flex border-b overflow-x-auto flex-shrink-0" style={{ borderColor: '#222238' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`help-nav-btn ${activeTab === t.id ? 'active' : ''}`}>{t.label}</button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <Content />
        </div>
      </div>
    </div>
  )
}
