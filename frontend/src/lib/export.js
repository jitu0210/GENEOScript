function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function getSvgDims(svgHtml) {
  const parser = new DOMParser()
  const doc = parser.parseFromString(svgHtml, 'image/svg+xml')
  const svg = doc.documentElement
  const vb  = svg.viewBox?.baseVal
  if (vb && vb.width > 0) return { w: vb.width, h: vb.height }
  return { w: parseFloat(svg.getAttribute('width')) || 1400, h: parseFloat(svg.getAttribute('height')) || 900 }
}

export function exportSVG(svgHtml, filename = 'family-tree.svg') {
  downloadBlob(new Blob([svgHtml], { type: 'image/svg+xml;charset=utf-8' }), filename)
}

export function exportPNG(svgHtml, filename = 'family-tree.png') {
  _raster(svgHtml, 'image/png', filename)
}

export function exportJPG(svgHtml, filename = 'family-tree.jpg') {
  _raster(svgHtml, 'image/jpeg', filename)
}

function _raster(svgHtml, mime, filename) {
  const { w, h } = getSvgDims(svgHtml)
  const blob = new Blob([svgHtml], { type: 'image/svg+xml;charset=utf-8' })
  const reader = new FileReader()
  reader.onload = (e) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = w * 2; canvas.height = h * 2
      const ctx = canvas.getContext('2d')
      ctx.scale(2, 2)
      if (mime === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h) }
      ctx.drawImage(img, 0, 0, w, h)
      _watermark(ctx, w, h)
      canvas.toBlob(b => { if (b) downloadBlob(b, filename) }, mime, 0.95)
    }
    img.src = e.target.result
  }
  reader.readAsDataURL(blob)
}

function _watermark(ctx, w, h) {
  const label  = 'GENEOScript'
  const fsz    = Math.max(11, Math.round(Math.min(w, h) * 0.022))
  const logoSz = fsz + 4, gap = 5, padX = 9, padY = 6, margin = 14
  ctx.save()
  ctx.font = `700 ${fsz}px -apple-system, sans-serif`
  const textW = ctx.measureText(label).width
  const boxW  = padX + logoSz + gap + textW + padX, boxH = logoSz + padY * 2
  const bx = w - boxW - margin, by = h - boxH - margin
  ctx.fillStyle = 'rgba(8,8,14,0.82)'
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(bx, by, boxW, boxH, 5) : ctx.rect(bx, by, boxW, boxH)
  ctx.fill()
  ctx.fillStyle = '#C8FF3E'
  const lx = bx + padX, ly = by + padY
  ctx.beginPath()
  ctx.roundRect ? ctx.roundRect(lx, ly, logoSz, logoSz, 3) : ctx.rect(lx, ly, logoSz, logoSz)
  ctx.fill()
  ctx.fillStyle = '#08080E'; ctx.font = `800 ${Math.round(logoSz * 0.54)}px sans-serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('GS', lx + logoSz / 2, ly + logoSz / 2)
  ctx.fillStyle = '#eaeaf5'; ctx.font = `700 ${fsz}px sans-serif`
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
  ctx.fillText(label, lx + logoSz + gap, by + boxH / 2)
  ctx.restore()
}

export function exportMarkdown(mermaidCode, projectName, suffix = '') {
  const base     = (projectName || 'family-tree').replace(/\s+/g, '-').toLowerCase()
  const filename = suffix ? `${base}-${suffix}-mermaid.md` : `${base}-mermaid.md`
  const title    = projectName || 'Family Tree'
  const md = `# ${title}${suffix ? ` — ${suffix.charAt(0).toUpperCase() + suffix.slice(1)}'s Side` : ''}\n\n\`\`\`mermaid\n${mermaidCode}\n\`\`\`\n`
  downloadBlob(new Blob([md], { type: 'text/markdown;charset=utf-8' }), filename)
}

export function exportGENEOScript(text, projectName, suffix = '') {
  const base     = (projectName || 'family-tree').replace(/\s+/g, '-').toLowerCase()
  const filename = suffix ? `${base}-${suffix}.gen` : `${base}.gen`
  downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), filename)
}

export function exportJSON(payload, filename = 'family-tree.json') {
  downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }), filename)
}
