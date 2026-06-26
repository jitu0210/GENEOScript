import {
  useEffect,
  useRef,
  useCallback,
  useState,
  forwardRef,
  useImperativeHandle,
} from "react";

const CanvasViewport = forwardRef(function CanvasViewport(
  { svgHtml, emptyMessage, onZoomChange, highlightIds },
  ref,
) {
  const vpRef = useRef(null);
  const innerRef = useRef(null);
  const stRef = useRef({ s: 1, tx: 0, ty: 0, dragging: false, lx: 0, ly: 0 });
  const [zoom, setZoom] = useState(100);

  const apply = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    const { s, tx, ty } = stRef.current;
    el.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
    const z = Math.round(s * 100);
    setZoom(z);
    onZoomChange?.(z);
  }, []);

  const zoomAt = useCallback(
    (factor, cx, cy) => {
      const st = stRef.current;
      const newS = Math.min(10, Math.max(0.05, st.s * factor));
      const r = newS / st.s;
      st.tx = cx - r * (cx - st.tx);
      st.ty = cy - r * (cy - st.ty);
      st.s = newS;
      apply();
    },
    [apply],
  );

  const zoomCenter = useCallback(
    (factor) => {
      const vp = vpRef.current;
      if (!vp) return;
      const r = vp.getBoundingClientRect();
      zoomAt(factor, r.width / 2, r.height / 2);
    },
    [zoomAt],
  );

  const reset = useCallback(() => {
    Object.assign(stRef.current, { s: 1, tx: 0, ty: 0 });
    apply();
  }, [apply]);

  const fit = useCallback(() => {
    const vp = vpRef.current,
      inner = innerRef.current;
    if (!vp || !inner) return;
    const svg = inner.querySelector("svg");
    if (!svg) return;
    const vr = vp.getBoundingClientRect();
    const vb = svg.viewBox?.baseVal;
    const natW =
      vb && vb.width > 0
        ? vb.width
        : svg.getBoundingClientRect().width / stRef.current.s || 800;
    const natH =
      vb && vb.height > 0
        ? vb.height
        : svg.getBoundingClientRect().height / stRef.current.s || 600;
    if (!natW || !natH) return;
    const pad = 40,
      st = stRef.current;
    st.s = Math.max(
      0.05,
      Math.min(2, (vr.width - pad) / natW, (vr.height - pad) / natH),
    );
    st.tx = (vr.width - natW * st.s) / 2;
    st.ty = (vr.height - natH * st.s) / 2;
    apply();
  }, [apply]);

  const toggleFullscreen = useCallback(() => {
    const vp = vpRef.current;
    if (!vp) return;
    if (!document.fullscreenElement) {
      vp.requestFullscreen().catch(() => {});
      document.addEventListener(
        "fullscreenchange",
        () => setTimeout(fit, 150),
        { once: true },
      );
    } else document.exitFullscreen();
  }, [fit]);

  /* inject SVG and fit when svgHtml changes */
  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    if (!svgHtml) {
      inner.innerHTML = "";
      return;
    }

    inner.innerHTML = svgHtml;
    const svg = inner.querySelector("svg");
    if (svg) {
      const vb = svg.viewBox?.baseVal;
      if (vb && vb.width > 0) {
        svg.style.width = vb.width + "px";
        svg.style.height = vb.height + "px";
      } else {
        const w = parseFloat(svg.getAttribute("width")),
          h = parseFloat(svg.getAttribute("height"));
        if (w && h) {
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          svg.style.width = w + "px";
          svg.style.height = h + "px";
        }
      }
      svg.style.maxWidth = "none";
    }
    Object.assign(stRef.current, { s: 1, tx: 0, ty: 0 });
    apply();
    setTimeout(fit, 120);
  }, [svgHtml, apply, fit]);

  /* wheel zoom (needs passive:false) */
  useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return;
    const onWheel = (e) => {
      e.preventDefault();
      if (!innerRef.current) return;
      const r = vp.getBoundingClientRect();
      zoomAt(
        e.deltaY < 0 ? 1.12 : 1 / 1.12,
        e.clientX - r.left,
        e.clientY - r.top,
      );
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => vp.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  /* mouse drag */
  useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return;
    const onDown = (e) => {
      if (e.button !== 0 || !innerRef.current) return;
      const st = stRef.current;
      st.dragging = true;
      st.lx = e.clientX;
      st.ly = e.clientY;
      vp.style.cursor = "grabbing";
      e.preventDefault();
    };
    const onMove = (e) => {
      const st = stRef.current;
      if (!st.dragging) return;
      st.tx += e.clientX - st.lx;
      st.ty += e.clientY - st.ly;
      st.lx = e.clientX;
      st.ly = e.clientY;
      apply();
    };
    const onUp = () => {
      stRef.current.dragging = false;
      vp.style.cursor = "grab";
    };
    vp.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      vp.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [apply]);

  /* touch pinch/pan */
  useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return;
    let lastDist = 0,
      lastTx = 0,
      lastTy = 0;
    const onStart = (e) => {
      if (e.touches.length === 2)
        lastDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
      else if (e.touches.length === 1) {
        lastTx = e.touches[0].clientX;
        lastTy = e.touches[0].clientY;
      }
    };
    const onMove = (e) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        const r = vp.getBoundingClientRect();
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top;
        if (lastDist > 0) zoomAt(d / lastDist, cx, cy);
        lastDist = d;
      } else if (e.touches.length === 1) {
        const st = stRef.current;
        st.tx += e.touches[0].clientX - lastTx;
        st.ty += e.touches[0].clientY - lastTy;
        lastTx = e.touches[0].clientX;
        lastTy = e.touches[0].clientY;
        apply();
      }
    };
    vp.addEventListener("touchstart", onStart, { passive: true });
    vp.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      vp.removeEventListener("touchstart", onStart);
      vp.removeEventListener("touchmove", onMove);
    };
  }, [zoomAt, apply]);

  /* highlight matched nodes in SVG DOM */
  useEffect(() => {
    const container = innerRef.current
    if (!container) return
    container.querySelectorAll('g[id^="flowchart-"]').forEach(el => {
      const rect = el.querySelector('rect')
      if (!rect) return
      rect.style.stroke = ''
      rect.style.strokeWidth = ''
      rect.style.filter = ''
    })
    if (!highlightIds || highlightIds.length === 0) return
    const idSet = new Set(highlightIds)
    container.querySelectorAll('g[id^="flowchart-"]').forEach(el => {
      const m = el.id.match(/^flowchart-(.+)-\d+$/)
      if (!m || !idSet.has(m[1])) return
      const rect = el.querySelector('rect')
      if (!rect) return
      rect.style.stroke = '#C8FF3E'
      rect.style.strokeWidth = '2.5px'
      rect.style.filter = 'drop-shadow(0 0 8px rgba(200,255,62,0.6))'
    })
  }, [highlightIds, svgHtml])

  /* pan canvas to center a specific node */
  const panToNode = useCallback((safeNodeId) => {
    const container = innerRef.current
    const vp = vpRef.current
    if (!container || !vp) return
    let targetEl = null
    container.querySelectorAll('g[id^="flowchart-"]').forEach(el => {
      if (targetEl) return
      const m = el.id.match(/^flowchart-(.+)-\d+$/)
      if (m && m[1] === safeNodeId) targetEl = el
    })
    if (!targetEl) return
    const vpRect = vp.getBoundingClientRect()
    const elRect = targetEl.getBoundingClientRect()
    const elCx = elRect.left + elRect.width / 2 - vpRect.left
    const elCy = elRect.top + elRect.height / 2 - vpRect.top
    stRef.current.tx += vpRect.width / 2 - elCx
    stRef.current.ty += vpRect.height / 2 - elCy
    apply()
  }, [apply])

  useImperativeHandle(ref, () => ({ fit, reset, panToNode }));

  return (
    <div
      ref={vpRef}
      className="relative flex-1 overflow-hidden bg-bg cursor-grab select-none"
      style={{ minHeight: 0 }}
    >
      {!svgHtml && (
        <div
          className="absolute inset-0 flex items-center justify-center text-muted text-sm text-center px-4"
          dangerouslySetInnerHTML={{ __html: emptyMessage }}
        />
      )}
      <div ref={innerRef} className="canvas-inner" />

      {/* Controls overlay */}
      <div className="absolute bottom-3 right-3 flex items-center gap-0.5 bg-surface border border-border rounded-lg px-2 py-1 z-10 shadow-lg">
        <button onClick={() => zoomCenter(1 / 1.3)} className="ctrl-btn">
          −
        </button>
        <span className="text-[10px] text-muted w-11 text-center tabular-nums">
          {zoom}%
        </span>
        <button onClick={() => zoomCenter(1.3)} className="ctrl-btn">
          +
        </button>
        <div className="w-px h-3.5 bg-border mx-1" />
        <button onClick={fit} className="ctrl-btn">
          Fit
        </button>
        <button onClick={reset} className="ctrl-btn">
          1:1
        </button>
        <div className="w-px h-3.5 bg-border mx-1" />
        <button onClick={toggleFullscreen} className="ctrl-btn text-[10px]">
          [ ]
        </button>
      </div>
    </div>
  );
});

export default CanvasViewport;
