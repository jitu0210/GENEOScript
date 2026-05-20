import { EVENTS } from '../constants/events.js'

const STATUS_LABELS = { idle: 'Ready', compiling: 'Compiling…', ok: 'OK', warning: 'Warnings', error: 'Error' }

export default function Header({ currentEvent, projectName, currentTheme, status, onEventChange, onProjectNameChange, onThemeChange, onHelp, onCompile, onMenuToggle }) {
  return (
    <header className="flex items-center justify-between px-4 gap-3 flex-shrink-0 border-b z-30"
      style={{ height: 56, background: '#0e0e1a', borderColor: '#222238' }}>

      {/* Left */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button onClick={onMenuToggle} className="btn-ghost px-2 py-1 lg:hidden">☰</button>

        {/* Logo */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black"
            style={{ background: 'var(--ec)', color: '#08080E' }}>GS</div>
          <span className="text-sm font-bold tracking-tight text-fs-text hidden sm:block">
            GENEO<span style={{ color: 'var(--ec)' }}>Script</span>
          </span>
        </div>

        {/* Event select */}
        <select value={currentEvent} onChange={e => onEventChange(e.target.value)} className="select-dark hidden sm:block">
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

        <input
          type="text"
          value={projectName}
          onChange={e => onProjectNameChange(e.target.value)}
          className="input-dark hidden md:block"
          style={{ width: 160 }}
          placeholder="Project name"
        />
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full status-${status}`}>
          {STATUS_LABELS[status] || status}
        </span>
        <select value={currentTheme} onChange={e => onThemeChange(e.target.value)} className="select-dark hidden sm:block">
          <option value="dark">Dark</option>
          <option value="default">Default</option>
          <option value="forest">Forest</option>
          <option value="neutral">Neutral</option>
          <option value="base">Base</option>
        </select>
        <button onClick={onHelp} className="btn-ghost text-xs">? Help</button>
        <button onClick={onCompile} className="btn-primary">▶ Compile</button>
      </div>
    </header>
  )
}
