import { useState } from 'react'

const TABS = [
  { id: 'intro',      label: 'Overview'     },
  { id: 'syntax',     label: 'Syntax'       },
  { id: 'relations',  label: 'Relations'    },
  { id: 'validation', label: 'Validation'   },
  { id: 'events',     label: 'Events'       },
  { id: 'canvas',     label: 'Canvas'       },
  { id: 'io',         label: 'Import/Export'},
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
  events: () => (
    <div className="space-y-4">
      <p className="text-sm text-muted">Select a ceremony from the dropdown — accent colour and layout adapt instantly.</p>
      <Table headers={['Event','Canvas','Description']} rows={[['Wedding (Vivah)','Dual','Groom + Bride side-by-side'],['Engagement (Sagai)','Single','Engagement ceremony'],['Mundan','Single',"Child's first haircut"],['Namkaran','Single','Baby naming ceremony'],['Annaprashan','Single','First rice-feeding'],['Vastu Puja','Single','House-warming'],['Upanayana','Single','Sacred thread ceremony'],['Godh Bharai','Single','Baby shower'],['Birthday','Single','Birthday celebration'],['Custom Event','Single','Any occasion']]} />
      <Tip>Wedding is the only event with two independent canvases side-by-side. Switch tabs freely — scripts are saved automatically.</Tip>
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
  example: () => (
    <div className="space-y-4">
      <p className="text-sm text-muted">A complete 3-generation wedding script. Paste into the editor to see it immediately.</p>
      <div className="text-xs font-bold uppercase tracking-widest text-muted">Groom's Family</div>
      <Code>{`PERSON GROOM_GDF_P2_001\nNAME Mohan Kumar\nAGE 78\nGENDER M\nGEN G+2\n\nPERSON GROOM_DAD_P1_001\nNAME Rajesh Kumar\nAGE 55\nGENDER M\nGEN G+1\n\nPERSON GROOM_G0_001\nNAME Arjun Kumar\nAGE 28\nGENDER M\nGEN G0\n\nRELATION GROOM_GDF_P2_001 MARRIED_TO GROOM_GDM_P2_001\nRELATION GROOM_GDF_P2_001 FATHER_OF  GROOM_DAD_P1_001\nRELATION GROOM_DAD_P1_001 FATHER_OF  GROOM_G0_001`}</Code>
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
