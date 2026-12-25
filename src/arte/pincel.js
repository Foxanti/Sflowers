// Herramientas de dibujo: azar repetible, color y pétalos.

export function azar(seed) {
  let a = (seed * 2654435761) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const memo = new Map()
const rgb = h => {
  let v = memo.get(h)
  if (!v) { const n = parseInt(h.slice(1), 16); v = [n >> 16, (n >> 8) & 255, n & 255]; memo.set(h, v) }
  return v
}
const hex = a => '#' + a.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')
export const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})` }
export const mezcla = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((x, i) => x + (B[i] - x) * t)) }

// Aclara u oscurece moviendo también la saturación, para que las sombras no se vean grises.
export function tono(h, d) {
  let [r, g, b] = rgb(h).map(x => x / 255)
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
  let l = (mx + mn) / 2, s = 0, H = 0
  const D = mx - mn
  if (D) {
    s = D / (1 - Math.abs(2 * l - 1))
    H = mx === r ? ((g - b) / D + 6) % 6 : mx === g ? (b - r) / D + 2 : (r - g) / D + 4
  }
  l = Math.max(0, Math.min(1, l + d))
  if (d < 0 && s > 0.12) s = Math.min(1, s + 0.06)
  const C = (1 - Math.abs(2 * l - 1)) * s, X = C * (1 - Math.abs((H % 2) - 1)), m = l - C / 2
  const q = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][Math.floor(H) % 6]
  return hex(q.map(x => (x + m) * 255))
}

export const TAU = Math.PI * 2
export const AUREO = 2.39996

export function suave(pts) {
  const P = new Path2D(), n = pts.length
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  let s = m(pts[n - 1], pts[0])
  P.moveTo(s[0], s[1])
  for (let i = 0; i < n; i++) { const e = m(pts[i], pts[(i + 1) % n]); P.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]) }
  P.closePath()
  return P
}

// Contorno de un pétalo con la base en (0,0) y la punta hacia arriba.
// p: dónde está lo más ancho; q: punta roma (<.6) o aguda (>.8).
function contorno(L, W, r, { p = 1.6, q = 0.55, cuello = 0.12, muesca = 0, olas = 0, freq = 7, curva = 0 }) {
  const N = olas && freq > 12 ? 40 : 18, f1 = r() * 6, f2 = r() * 6, pts = []
  const punto = (t, lado, u) => {
    const w = (W / 2) * Math.max(cuello * (1 - t), Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, p))), q))
    const o = olas * t * t * (Math.sin(u * freq + f1) + 0.6 * Math.sin(u * freq * 1.9 + f2))
    let x = lado * w * (1 + o * 0.7) + curva * L * t * t
    let y = -L * t * (1 + o * 0.6)
    if (muesca && t > 0.6) y += muesca * L * Math.exp(-Math.pow(x / (W * 0.17), 2))
    return [x, y]
  }
  for (let i = 0; i <= N; i++) pts.push(punto((1 - Math.cos((Math.PI * i) / N)) / 2, -1, (i / N) * 3))
  for (let i = N - 1; i >= 0; i--) pts.push(punto((1 - Math.cos((Math.PI * i) / N)) / 2, 1, 6 - (i / N) * 3))
  return suave(pts)
}

// Pinta un pétalo: degradado, vetas finas, luz lateral y borde iluminado.
export function petalo(c, r, a, L, W, col, o = {}) {
  const [base, medio, punta] = col
  const oscuro = o.oscuro || tono(base, -0.16), claro = tono(punta, 0.12)
  c.save()
  c.rotate(a)
  if (o.d) c.translate(0, -o.d)
  const P = contorno(L, W, r, o)
  const g = c.createLinearGradient(0, 0, (o.curva || 0) * L, -L)
  g.addColorStop(0, base); g.addColorStop(o.corte || 0.45, medio); g.addColorStop(1, punta)
  c.save()
  c.shadowColor = rgba(oscuro, o.sombra ?? 0.55); c.shadowBlur = o.difuso ?? 9; c.shadowOffsetX = 2; c.shadowOffsetY = 3
  c.fillStyle = g; c.fill(P)
  c.restore()
  c.save()
  c.clip(P)
  const n = o.vetas ?? Math.min(26, 6 + W * 0.3)
  c.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const s = r() - 0.5, x1 = s * W * 1.05, al = L * (0.55 + r() * 0.45)
    c.strokeStyle = rgba(r() < 0.5 ? claro : oscuro, 0.06 + r() * 0.13)
    c.lineWidth = 0.6 + r() * Math.max(1, W * 0.035)
    c.beginPath(); c.moveTo(s * W * 0.18, -L * 0.04)
    c.quadraticCurveTo(x1 * 0.75, -al * 0.5, x1 + (o.curva || 0) * al, -al); c.stroke()
  }
  if (o.nervio) {
    c.strokeStyle = rgba(o.nervio, o.nervioA ?? 0.5); c.lineWidth = o.nervioW ?? 1.6
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -L * 0.5, (o.curva || 0) * L * 0.85, -L * 0.92); c.stroke()
  }
  const luz = -0.6 * Math.cos(a) - 0.8 * Math.sin(a) > 0 ? 1 : -1
  const h = c.createLinearGradient((luz * W) / 2, 0, (-luz * W) / 2, 0)
  h.addColorStop(0, rgba(claro, 0.3)); h.addColorStop(0.5, rgba(claro, 0)); h.addColorStop(1, rgba(oscuro, 0.26))
  c.fillStyle = h; c.fillRect(-W * 2, -L * 1.4, W * 4, L * 1.6)
  o.dentro?.(c)
  c.strokeStyle = rgba(claro, 0.6); c.lineWidth = o.borde ?? 2.4; c.stroke(P)
  c.restore()
  c.strokeStyle = rgba(oscuro, 0.32); c.lineWidth = 0.6; c.stroke(P)
  c.restore()
}

export function corona(c, r, n, L, W, col, o = {}) {
  const giro = o.giro ?? r() * TAU, orden = [...Array(n).keys()]
  for (const i of orden) petalo(c, r, giro + (i * TAU) / n + (r() - 0.5) * (o.vaiven ?? 0.12), L * (1 + (r() - 0.5) * (o.var ?? 0.1)), W, col, { ...o, curva: (o.curva || 0) + (r() - 0.5) * (o.curvas ?? 0.1) })
}

// Pétalo visto desde dentro: un cuenco que envuelve el centro (rosas, ranúnculos).
export function cuenco(c, r, x, y, R, a, col, o = {}) {
  const [base, medio, punta] = col, f = r() * 6, pts = [], ap = o.punta ?? 0.1
  for (let i = 0; i < 26; i++) {
    const t = (i / 26) * TAU
    const R1 = R * (1 + 0.035 * Math.sin(3 * t + f) + ap * Math.pow(Math.max(0, Math.cos(t - a)), 5) + (o.olas || 0) * Math.sin(11 * t + f))
    pts.push([x + Math.cos(t) * R1, y + Math.sin(t) * R1])
  }
  const P = suave(pts), os = tono(base, -0.12), cl = tono(punta, 0.1)
  c.save()
  c.shadowColor = rgba(os, 0.75); c.shadowBlur = o.difuso ?? 9; c.shadowOffsetY = 2; c.shadowOffsetX = 1
  const g = c.createRadialGradient(x - Math.cos(a) * R * 0.35, y - Math.sin(a) * R * 0.35, R * 0.1, x, y, R * 1.08)
  g.addColorStop(0, os); g.addColorStop(0.55, base); g.addColorStop(0.82, medio); g.addColorStop(1, punta)
  c.fillStyle = g; c.fill(P)
  c.restore()
  c.save(); c.clip(P)
  for (let i = 0; i < 16; i++) {
    const t = r() * TAU
    c.strokeStyle = rgba(r() < 0.5 ? cl : os, 0.08 + r() * 0.1); c.lineWidth = 0.6 + r() * 1.4
    c.beginPath(); c.moveTo(x + Math.cos(t) * R * 0.45, y + Math.sin(t) * R * 0.45); c.lineTo(x + Math.cos(t + 0.1) * R, y + Math.sin(t + 0.1) * R); c.stroke()
  }
  c.strokeStyle = rgba(cl, 0.75); c.lineWidth = o.borde ?? Math.max(1.4, R * 0.06); c.stroke(P)
  c.restore()
  c.strokeStyle = rgba(os, 0.4); c.lineWidth = 0.6; c.stroke(P)
}

export function bola(c, x, y, R, col, s = 0.4) {
  c.save()
  if (s) { c.shadowColor = rgba(tono(col, -0.3), s); c.shadowBlur = 4; c.shadowOffsetY = 1.5 }
  const g = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.08, x, y, R)
  g.addColorStop(0, tono(col, 0.2)); g.addColorStop(0.5, col); g.addColorStop(1, tono(col, -0.16))
  c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill()
  c.restore()
}

// Disco de semillas en espiral áurea (girasol, margarita).
export function disco(c, r, R, n, c1, c2, tam, fondo) {
  bola(c, 0, 0, R * 1.04, fondo || tono(c1, -0.12), 0.7)
  for (let i = n; i > 0; i--) {
    const d = R * Math.sqrt(i / n), a = i * AUREO
    bola(c, Math.cos(a) * d, Math.sin(a) * d, tam * (0.75 + r() * 0.4), mezcla(c1, c2, Math.min(1, (d / R) * (0.8 + r() * 0.4))), 0.25)
  }
}

export function estambres(c, r, n, d0, d1, hilo, antera, tam = 2.4) {
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = d0 + r() * (d1 - d0), x = Math.cos(a) * d, y = Math.sin(a) * d
    c.strokeStyle = rgba(hilo, 0.8); c.lineWidth = 0.9
    c.beginPath(); c.moveTo(x * 0.3, y * 0.3); c.lineTo(x, y); c.stroke()
    bola(c, x, y, tam * (0.8 + r() * 0.4), antera, 0.3)
  }
}

export function trazo(c, pts, col, w) {
  const via = () => {
    c.beginPath(); c.moveTo(pts[0], pts[1])
    if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else c.lineTo(pts[2], pts[3])
  }
  c.save(); c.lineCap = 'round'
  c.strokeStyle = tono(col, -0.12); c.lineWidth = w; via(); c.stroke()
  c.translate(-w * 0.16, 0); c.strokeStyle = tono(col, 0.08); c.lineWidth = w * 0.45; via(); c.stroke()
  c.restore()
}

export const enCurva = (p, t) => {
  const u = 1 - t
  return {
    x: u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], y: u * u * p[1] + 2 * u * t * p[3] + t * t * p[5],
    a: Math.atan2(2 * u * (p[2] - p[0]) + 2 * t * (p[4] - p[2]), -(2 * u * (p[3] - p[1]) + 2 * t * (p[5] - p[3])))
  }
}

export const en = (c, x, y, a, f, s = 1) => { c.save(); c.translate(x, y); c.rotate(a); if (s !== 1) c.scale(s, s); f(); c.restore() }
