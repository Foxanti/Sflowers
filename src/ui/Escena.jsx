import { useEffect, useRef, useState } from 'react'
import { pintarRamo, pintarFondo, tocar, bajada, FONDOS, ANCHO, ALTO } from '../arte/ramo.js'
import { sprite } from '../arte/flores.js'

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function useMedida(ref) {
  const [m, setM] = useState(null)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setM({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(ref.current); return () => ro.disconnect()
  }, [])
  return m
}

export function Fondo({ bg }) {
  const caja = useRef(), cv = useRef(), m = useMedida(caja)
  const ya = useRef({})
  useEffect(() => {
    if (!m?.w || !m.h) return
    // En el teléfono la barra del navegador cambia un poco el alto: no hace falta repintar.
    const y = ya.current; if (y.bg === bg && y.w === m.w && Math.abs(y.h - m.h) < 130) return
    ya.current = { bg, w: m.w, h: m.h }
    const d = Math.min(2, devicePixelRatio || 1), c = cv.current, x = c.getContext('2d'); c.width = Math.round(m.w * d); c.height = Math.round(m.h * d)
    x.setTransform(d, 0, 0, d, 0, 0); pintarFondo(x, bg, m.w, m.h)
  }, [bg, m])
  useEffect(() => { document.body.style.background = FONDOS[bg][1] }, [bg])
  return <div ref={caja} className="fondo" aria-hidden="true"><canvas ref={cv} /></div>
}

// El ramo en pantalla. Si recibe onMover se puede editar; con `brota` las flores crecen al aparecer.
export function Escena({ ramo, carta, elegida = -1, onElegir, onMover, onTecla, brota, etiqueta, children }) {
  const caja = useRef(), cv = useRef(), m = useMedida(caja), arr = useRef(null), t0 = useRef(null)
  const [letra, setLetra] = useState(0)
  const k = m ? Math.min(m.w / ANCHO, m.h / ALTO) : 0, ox = m ? (m.w - ANCHO * k) / 2 : 0, oy = m ? (m.h - ALTO * k) / 2 : 0
  const fuente = carta?.fuente
  useEffect(() => { if (fuente) document.fonts.load(`30px "${fuente}"`).then(() => setLetra(n => n + 1)).catch(() => {}) }, [fuente])

  useEffect(() => {
    if (!k) return
    const dpr = Math.min(2, devicePixelRatio || 1), c = cv.current, x = c.getContext('2d')
    const W = Math.round(m.w * dpr), H = Math.round(m.h * dpr)
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H }
    let id
    const pinta = ahora => {
      if (brota && t0.current === null) t0.current = ahora
      const t = brota && !quieto() ? (ahora - t0.current) / 1000 : 99
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(k * dpr, 0, 0, k * dpr, ox * dpr, oy * dpr)
      pintarRamo(x, ramo, { elegida, carta, k: k * dpr, crece: i => (t - 0.5 - i * 0.085) / 0.9 })
      if (t < ramo.items.length * 0.085 + 1.5) id = requestAnimationFrame(pinta)
    }
    id = requestAnimationFrame(pinta)
    return () => cancelAnimationFrame(id)
  }, [ramo, elegida, carta?.text, fuente, letra, m, brota])

  const punto = e => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left - ox) / k, (e.clientY - r.top - oy) / k] }
  const baja = e => {
    const [x, y] = punto(e), i = tocar(ramo, x, y)
    onElegir?.(i, i < 0 ? null : { x: ox + ramo.items[i].x * k, y: oy + (ramo.items[i].y + bajada(ramo.w.t)) * k })
    if (i >= 0 && onMover) { arr.current = { i, dx: ramo.items[i].x - x, dy: ramo.items[i].y - y }; cv.current.setPointerCapture(e.pointerId) }
  }
  const mueve = e => { const a = arr.current; if (!a) return; const [x, y] = punto(e); onMover(a.i, Math.min(940, Math.max(60, x + a.dx)), Math.min(780, Math.max(90, y + a.dy))) }
  const suelta = () => { arr.current = null }
  return (
    <div ref={caja} className={'escena' + (onMover ? ' editable' : '')}>
      <canvas ref={cv} role="img" aria-label={etiqueta} tabIndex={onTecla ? 0 : undefined} onKeyDown={onTecla} onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta} />
      {children}
    </div>
  )
}

// Las miniaturas se pintan de una en una para no trabar la pantalla.
const cola = []; let activa = false
const sigue = () => { const f = cola.shift(); if (!f) { activa = false; return } f(); requestAnimationFrame(sigue) }
const encola = f => { cola.push(f); if (!activa) { activa = true; requestAnimationFrame(sigue) } return () => { const i = cola.indexOf(f); if (i >= 0) cola.splice(i, 1) } }

export function Flor({ id, col, v = 0, px = 72, ...r }) {
  const cv = useRef()
  useEffect(() => encola(() => { const c = cv.current; if (!c) return; const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(sprite(id, col, v), 0, 0, c.width, c.height) }), [id, col, v])
  return <canvas ref={cv} width={px * 2} height={px * 2} style={{ width: px, height: px }} aria-hidden="true" {...r} />
}

// Miniatura de cada fondo, pintada una sola vez.
const minis = new Map()
function miniFondo(bg) {
  let s = minis.get(bg)
  if (!s) { s = document.createElement('canvas'); s.width = 240; s.height = 300; const x = s.getContext('2d'); x.scale(0.24, 0.24); pintarFondo(x, bg, ANCHO, ALTO); minis.set(bg, s) }
  return s
}
export function MiniFondo({ bg, px = 116 }) {
  const cv = useRef()
  useEffect(() => encola(() => { const c = cv.current; if (c) c.getContext('2d').drawImage(miniFondo(bg), 0, 30, 240, 180, 0, 0, c.width, c.height) }), [bg])
  return <canvas ref={cv} width={px * 2} height={px * 1.5} aria-hidden="true" />
}

export function MiniRamo({ ramo, carta, px = 96, fondo = true }) {
  const cv = useRef(), clave = JSON.stringify(ramo) + (ramo.w.t === 'carta' ? carta?.fuente : '')
  useEffect(() => encola(() => {
    const c = cv.current; if (!c) return; const x = c.getContext('2d'), s = c.width / ANCHO
    x.setTransform(s, 0, 0, s, 0, 0); x.clearRect(0, 0, ANCHO, ALTO)
    if (fondo) x.drawImage(miniFondo(ramo.bg), 0, 0, ANCHO, ALTO)
    pintarRamo(x, ramo, { carta })
  }), [clave])
  return <canvas ref={cv} width={px * 2} height={px * 2.5} style={{ width: px, height: px * 1.25 }} aria-hidden="true" />
}

export function fotoRamo(ramo, carta) {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 2000
  const x = c.getContext('2d'); pintarFondo(x, ramo.bg, 1600, 2000); x.scale(1.6, 1.6); pintarRamo(x, ramo, { carta })
  return new Promise(ok => c.toBlob(ok, 'image/png'))
}
export function bajar(blob, nombre) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
