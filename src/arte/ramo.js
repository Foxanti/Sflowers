import { azar, tono, mezcla, rgba, trazo, TAU } from './pincel.js'
import { FLORES, FLOR, sprite, ESCALA } from './flores.js'

export const ANCHO = 1000, ALTO = 1250, MAX = 45
const CX = 500, CY = 430

export const PAPELES = {
  liso: 'Papel liso', kraft: 'Kraft', seda: 'Papel seda', carta: 'Tu carta impresa', lunares: 'Lunares', rayas: 'Rayas',
  vichy: 'Cuadritos', flores: 'Florecitas', celofan: 'Celofán', cinta: 'Solo cinta', florero: 'Florero de vidrio', jarra: 'Jarra de cerámica', canasta: 'Canasta', caja: 'Caja sombrerera'
}
export const TINTES = {
  blanco: ['Blanco', '#f8f4ea'], rosa: ['Rosa', '#f2a9b8'], rojo: ['Rojo', '#c2273a'], durazno: ['Durazno', '#f6bd97'], amarillo: ['Mantequilla', '#f6d772'],
  salvia: ['Salvia', '#a9bf9a'], bosque: ['Verde bosque', '#23503c'], celeste: ['Celeste', '#a8cbe8'], lila: ['Lila', '#c3a9de'], noche: ['Azul noche', '#24304f'], kraft: ['Kraft', '#c99a68']
}
export const CINTAS = { saten: 'Satén', organza: 'Organza', yute: 'Yute' }
export const FONDOS = {
  rosa: ['Rosa', '#f6bcc6'], sol: ['Mantequilla', '#fadd86'], cielo: ['Cielo', '#a9d1ea'], lila: ['Lila', '#cfbbea'], jardin: ['Jardín', '#1f4d3a'], noche: ['Noche', '#1f2a4d'], blanco: ['Blanco', '#fbf8f1']
}
const VASIJA = { florero: 790, jarra: 800, canasta: 1000, caja: 1000 }
export const esVasija = t => t in VASIJA
const nudo = t => VASIJA[t] || 905
const BAJA = { canasta: 95, caja: 95, florero: 35, jarra: 40 }
const GRANDE = 1.08
export const bajada = t => BAJA[t] || 0

const CAPA = { follaje: 0, espiga: 1, relleno: 2, flor: 3 }
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

// Busca el hueco más bonito para una flor nueva según su clase.
export function lugar(id, items, semilla = Math.random() * 1e6) {
  const r = azar(Math.floor(semilla)), k = FLOR[id].clase, mio = FLOR[id].r
  const iguales = items.filter(i => FLOR[i.id].clase === k)
  let mejor, puntos = -1e9
  for (let i = 0; i < 260; i++) {
    const a = r() * TAU, d = Math.sqrt(r())
    let x, y
    if (k === 'flor') { x = CX + Math.cos(a) * d * 268; y = CY + 20 + Math.sin(a) * d * 205 }
    else if (k === 'relleno') { x = CX + Math.cos(a) * (0.5 + d * 0.5) * 325; y = CY - 10 + Math.sin(a) * (0.5 + d * 0.5) * 230 }
    else { const b = -Math.PI / 2 + (r() - 0.5) * (k === 'follaje' ? 3.5 : 2.3), D = k === 'follaje' ? 0.86 + r() * 0.2 : 0.62 + r() * 0.38; x = CX + Math.cos(b) * D * 325; y = CY + 50 + Math.sin(b) * D * 275 }
    let s = 0, cerca = 400
    for (const o of iguales) cerca = Math.min(cerca, dist({ x, y }, o) / ((mio * 0.8 + FLOR[o.id].r * 0.8 * o.s) / 170))
    s += cerca - (k === 'flor' ? Math.hypot(x - CX, (y - CY) * 1.2) * 0.34 : 0) - Math.abs(x - CX) * 0.02
    if (s > puntos) { puntos = s; mejor = { x: Math.round(x), y: Math.round(y) } }
  }
  return mejor
}

export function agregar(items, id, col, extra = {}) {
  const n = { id, col, s: 1, rot: 0, v: Math.floor(Math.random() * 4), ...lugar(id, items), ...extra }
  const capa = CAPA[FLOR[id].clase]
  let i = items.length
  while (i > 0 && CAPA[FLOR[items[i - 1].id].clase] > capa) i--
  return [...items.slice(0, i), n, ...items.slice(i)]
}

export function ordenar(items) {
  const cola = [...items].sort((a, b) => CAPA[FLOR[a.id].clase] - CAPA[FLOR[b.id].clase] || FLOR[b.id].r - FLOR[a.id].r)
  let out = []
  for (const i of cola) out.push({ ...i, rot: 0, ...lugar(i.id, out) })
  return porCapas(out)
}
const porCapas = L => [...L].sort((a, b) => CAPA[FLOR[a.id].clase] - CAPA[FLOR[b.id].clase] || (FLOR[a.id].clase === 'flor' ? a.y - b.y : 0))

export const RECETAS = [
  { n: 'Jardín de domingo', l: 'eucalipto:plata*4 paniculata:blanco*3 delfinio:celeste*2 peonia:rosa*3 rosa:palo*4 ranunculo:durazno*3 margarita:blanco*3', w: ['kraft', 'kraft', 'saten', 'rosa'], bg: 'cielo' },
  { n: 'Tarde de verano', l: 'ruscus:verde*4 trigo:trigo*3 craspedia:amarillo*2 girasol:amarillo*3 gerbera:naranja*3 dalia:coral*3 ranunculo:amarillo*2', w: ['liso', 'blanco', 'yute', 'kraft'], bg: 'rosa' },
  { n: 'Tulipanes y ya', l: 'ruscus:lima*3 tulipan:rosa*4 tulipan:durazno*4 tulipan:blanco*4', w: ['florero', 'celeste', 'saten', 'blanco'], bg: 'sol' },
  { n: 'Azul de medianoche', l: 'eucalipto:plata*4 delfinio:azul*3 nomeolvides:celeste*2 hortensia:celeste*2 anemona:blanco*4 iris:morado*2 rosa:blanco*3', w: ['seda', 'noche', 'organza', 'celeste'], bg: 'lila' },
  { n: 'Rojo te quiero', l: 'helecho:verde*4 paniculata:blanco*4 hiperico:rojo*2 rosa:rojo*9', w: ['carta', 'blanco', 'saten', 'rojo'], bg: 'rosa' },
  { n: 'Trópico', l: 'monstera:verde*4 ave:naranja*3 hibisco:coral*3 orquidea:fucsia*3 protea:rosa*1 lirio:rosa*2', w: ['canasta', 'kraft', 'yute', 'kraft'], bg: 'jardin' },
  { n: 'Campo silvestre', l: 'helecho:lima*3 lavanda:morado*3 estatice:lila*2 amapola:rojo*3 margarita:blanco*4 cosmos:rosa*3 pensamiento:morado*2 nomeolvides:azul*2', w: ['jarra', 'blanco', 'yute', 'kraft'], bg: 'sol' },
  { n: 'Primavera en Kioto', l: 'olivo:plata*3 cerezo:palo*5 magnolia:palo*3 camelia:blanco*3 ranunculo:palo*2', w: ['caja', 'rosa', 'saten', 'blanco'], bg: 'blanco' }
]
export function receta(R) {
  let items = []
  for (const p of R.l.split(' ')) { const [, id, col, n] = p.match(/(\w+):(\w+)\*(\d+)/); for (let i = 0; i < +n; i++) items = agregar(items, id, col, { rot: (Math.random() - 0.5) * 0.24 }) }
  const [t, c, r, rc] = R.w
  return { items: porCapas(items), w: { t, c, r, rc }, bg: R.bg }
}

const ARMONIAS = [['rosa', 'palo', 'blanco', 'fucsia'], ['durazno', 'coral', 'crema', 'amarillo', 'naranja'], ['azul', 'celeste', 'blanco', 'lila'], ['morado', 'lila', 'rosa', 'blanco'], ['vino', 'palo', 'durazno', 'crema'], ['rojo', 'coral', 'palo', 'blanco'], ['amarillo', 'blanco', 'celeste', 'crema']]
export function sorpresa() {
  const uno = L => L[Math.floor(Math.random() * L.length)], pal = uno(ARMONIAS)
  const de = (k, n) => {
    const op = FLORES.filter(f => f.clase === k && (k === 'follaje' || f.col.some(c => pal.includes(c)))), out = []
    while (out.length < n && op.length) out.push(...op.splice(Math.floor(Math.random() * op.length), 1))
    return out.map(f => [f, k === 'follaje' ? f.col[0] : uno(f.col.filter(c => pal.includes(c)))])
  }
  let items = []
  const pon = (L, n) => L.forEach(([f, c]) => { for (let i = 0; i < n(); i++) items = agregar(items, f.id, c, { rot: (Math.random() - 0.5) * 0.24 }) })
  pon(de('follaje', 1), () => 4); pon(de('espiga', 1), () => 3); pon(de('relleno', 1), () => 3); pon(de('flor', 4), () => 3)
  return { items: porCapas(items), w: { t: uno(Object.keys(PAPELES).filter(p => p !== 'cinta')), c: uno(Object.keys(TINTES)), r: uno(Object.keys(CINTAS)), rc: uno(Object.keys(TINTES)) }, bg: uno(Object.keys(FONDOS)) }
}

/* ---------- papeles ---------- */

const poli = p => {
  const P = new Path2D(); P.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 4) P.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3])
  P.closePath(); return P
}

function estampado(c, w, giro, carta) {
  const m = TINTES[w.c][1], claro = ['noche', 'bosque', 'rojo'].includes(w.c), otro = claro ? '#fdf6e6' : w.c === 'blanco' ? '#e0566e' : '#ffffff', r = azar(9)
  c.save(); c.translate(CX, 700); c.rotate(giro)
  if (w.t === 'lunares') { c.fillStyle = otro; for (let y = -20; y < 20; y++) for (let x = -14; x < 14; x++) { c.beginPath(); c.arc(x * 46 + (y % 2 ? 23 : 0), y * 40, 8, 0, TAU); c.fill() } }
  if (w.t === 'rayas') { c.fillStyle = rgba(otro, 0.85); for (let x = -24; x < 24; x++) c.fillRect(x * 40, -900, 14, 1800) }
  if (w.t === 'vichy') { c.fillStyle = rgba(w.c === 'blanco' ? otro : '#ffffff', w.c === 'blanco' ? 0.45 : 0.42); for (let x = -18; x < 18; x++) { c.fillRect(x * 52, -900, 26, 1800); c.fillRect(-900, x * 52, 1800, 26) } }
  if (w.t === 'kraft') for (let i = 0; i < 900; i++) { c.strokeStyle = rgba(r() < 0.5 ? tono(m, -0.2) : tono(m, 0.18), 0.25); c.lineWidth = 1; const x = (r() - 0.5) * 1100, y = (r() - 0.5) * 1200, a = r() * 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); c.stroke() }
  if (w.t === 'flores') for (let y = -13; y < 13; y++) for (let x = -10; x < 10; x++) {
    c.save(); c.translate(x * 72 + (y % 2 ? 36 : 0), y * 56); c.rotate((x * 3 + y) % 6)
    c.fillStyle = tono(m, claro ? 0.22 : -0.28); c.beginPath(); c.ellipse(15, 10, 9, 4, 0.7, 0, TAU); c.fill()
    c.fillStyle = otro; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(Math.cos((i * TAU) / 5) * 7, Math.sin((i * TAU) / 5) * 7, 5.4, 0, TAU); c.fill() }
    c.fillStyle = '#f2b632'; c.beginPath(); c.arc(0, 0, 3.6, 0, TAU); c.fill(); c.restore()
  }
  if (w.t === 'carta') {
    const txt = ((carta?.text || '').replace(/\s+/g, ' ').trim() || 'Aquí se imprimirá lo que escribas en tu carta') + '   ·   '
    c.fillStyle = rgba(claro ? '#fdf6e6' : '#2c2a4a', 0.78); c.font = `30px "${carta?.fuente || 'La Belle Aurore'}", cursive`
    const largo = txt.repeat(Math.ceil(140 / txt.length) + 1)
    for (let y = -22, i = 0; y < 22; y++, i += 37) { const d = i % txt.length; c.fillText((largo.slice(d) + largo).slice(0, 120), -760, y * 40) }
  }
  c.restore()
}

function hojaPapel(c, P, w, giro, luz, carta, filo) {
  const m = TINTES[w.c][1], trans = w.t === 'celofan' ? 0.2 : w.t === 'seda' ? 0.86 : 1
  c.save()
  if (w.t !== 'celofan') { c.shadowColor = 'rgba(30,18,44,.34)'; c.shadowBlur = 22; c.shadowOffsetY = 6 }
  const g = c.createLinearGradient(80, 200, 920, 1000)
  g.addColorStop(0, rgba(tono(m, 0.05 + luz), trans)); g.addColorStop(1, rgba(tono(m, -0.06 + luz), trans))
  c.fillStyle = g; c.fill(P); c.restore()
  c.save(); c.clip(P)
  estampado(c, w, giro, carta)
  const r = azar(Math.round(giro * 100) + 40), by = nudo(w.t)
  // pliegues que nacen del nudo
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI + (i / 21) * Math.PI + (r() - 0.5) * 0.1, d = 0.02 + r() * 0.035
    for (const s of [0, 1]) for (const k of [0, d]) {
      const A = (s ? -a : a) + k
      c.fillStyle = k ? 'rgba(255,255,255,.1)' : 'rgba(30,18,44,.075)'
      c.beginPath(); c.moveTo(CX, by); c.lineTo(CX + Math.cos(A) * 900, by + Math.sin(A) * 900); c.lineTo(CX + Math.cos(A + d) * 900, by + Math.sin(A + d) * 900); c.fill()
    }
  }
  if (w.t === 'seda') for (let i = 0; i < 70; i++) { c.strokeStyle = i % 2 ? 'rgba(255,255,255,.28)' : rgba(tono(m, -0.2), 0.2); c.lineWidth = 1.4; const x = r() * 1000, y = r() * 1200; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 170, y + (r() - 0.5) * 170); c.stroke() }
  if (w.t === 'celofan') for (let i = 0; i < 9; i++) { const x = r() * 1000, y = 250 + r() * 600; c.fillStyle = `rgba(255,255,255,${0.16 + r() * 0.24})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34, y - 8); c.lineTo(CX + (x - CX) * 0.4 + 6, y + 250); c.lineTo(CX + (x - CX) * 0.4, y + 250); c.fill() }
  c.strokeStyle = w.t === 'celofan' ? 'rgba(255,255,255,.8)' : rgba(tono(m, 0.12), 0.8); c.lineWidth = 5; c.stroke(P)
  if (filo) { c.fillStyle = rgba(tono(m, 0.09), w.t === 'celofan' ? 0.35 : 1); c.fill(filo); c.strokeStyle = rgba(tono(m, -0.2), 0.35); c.lineWidth = 1.4; c.stroke(filo) }
  c.restore()
  c.strokeStyle = rgba(tono(m, -0.25), 0.4); c.lineWidth = 1.2; c.stroke(P)
}

function mono(c, x, y, s, tipo, col) {
  const m = TINTES[col][1], os = tono(m, -0.15), cl = tono(m, 0.1), A = tipo === 'organza' ? 0.68 : 1
  c.save(); c.translate(x, y); c.scale(s, s)
  if (tipo === 'yute') {
    const h = (d, w = 7) => { c.lineCap = 'round'; for (const [q, W, dash] of [[os, w, []], [cl, w * 0.6, [4, 5]]]) { c.setLineDash(dash); c.strokeStyle = q; c.lineWidth = W; c.stroke(new Path2D(d)) } c.setLineDash([]) }
    h('M-50 -14 Q0 -4 50 -14'); h('M-51 -4 Q0 6 51 -4'); h('M-50 6 Q0 16 50 6'); h('M0 0 C-40 -60 -130 -40 -110 6 C-94 36 -30 20 0 0'); h('M0 0 C40 -60 130 -40 110 6 C94 36 30 20 0 0'); h('M0 0 C-14 50 -50 90 -46 160'); h('M0 0 C16 46 40 80 54 148'); h('M-12 -6 Q0 14 12 -4', 11)
    c.restore(); return
  }
  const pinta = (d, a, b, sombra = 1) => {
    const P = new Path2D(d); c.save(); if (sombra) { c.shadowColor = 'rgba(30,18,44,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4 }
    const g = c.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, rgba(os, A)); g.addColorStop(0.35, rgba(m, A)); g.addColorStop(0.6, rgba(cl, A)); g.addColorStop(1, rgba(m, A))
    c.fillStyle = g; c.fill(P); c.restore(); c.strokeStyle = rgba(os, 0.5); c.lineWidth = 1.2; c.stroke(P)
  }
  pinta('M-56 -20 Q0 -8 56 -20 L54 18 Q0 32 -54 18Z', [-56, 0], [56, 0])
  pinta('M-6 6 C-30 60 -76 100 -84 196 L-58 178 L-36 204 C-34 130 6 70 12 8Z', [-90, 0], [10, 0])
  pinta('M6 6 C24 60 60 96 66 180 L46 170 L22 192 C24 130 -4 70 -10 8Z', [70, 0], [-10, 0])
  pinta('M0 0 C-50 -84 -168 -84 -160 -14 C-154 48 -60 40 0 0Z', [0, 0], [-160, -10]); pinta('M0 0 C50 -84 168 -84 160 -14 C154 48 60 40 0 0Z', [0, 0], [160, -10])
  pinta('M-14 -6 C-60 -44 -126 -44 -132 -14 C-126 14 -60 16 -14 4Z', [-20, 0], [-190, 0], 0); pinta('M14 -6 C60 -44 126 -44 132 -14 C126 14 60 16 14 4Z', [20, 0], [190, 0], 0)
  c.strokeStyle = rgba(os, 0.5); c.lineWidth = 2; for (const k of [-1, 1]) for (const y of [-26, -8, 8]) { c.beginPath(); c.moveTo(k * 18, y * 0.2); c.quadraticCurveTo(k * 50, y * 0.8, k * 74, y * 1.2); c.stroke() }
  pinta('M-22 -22 Q0 -30 22 -22 Q30 0 20 22 Q0 30 -20 22 Q-30 0 -22 -22Z', [-22, -10], [30, 10])
  c.restore()
}

const piso = (c, y, rx) => { c.save(); c.translate(CX, y); c.scale(1, 0.13); const g = c.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx * 1.35); g.addColorStop(0, 'rgba(30,18,44,.42)'); g.addColorStop(1, 'rgba(30,18,44,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx * 1.35, 0, TAU); c.fill(); c.restore() }
const cilindro = (y0, y1, r0, r1, k = 0.15) => new Path2D(`M${CX - r0} ${y0} A${r0} ${r0 * k} 0 0 0 ${CX + r0} ${y0} L${CX + r1} ${y1} A${r1} ${r1 * k} 0 0 1 ${CX - r1} ${y1} Z`)
const JARRO = new Path2D('M392 730 Q500 762 608 730 C596 800 604 830 660 900 C716 990 690 1110 626 1160 Q500 1190 374 1160 C310 1110 284 990 340 900 C396 830 404 800 392 730Z')
const VIDRIO = new Path2D('M392 740 C398 820 404 850 372 920 C330 1010 340 1110 392 1168 Q500 1196 608 1168 C660 1110 670 1010 628 920 C596 850 602 820 608 740')

function detras(c, w, carta) {
  const m = TINTES[w.c][1]
  if (w.t === 'cinta') return
  if (!esVasija(w.t)) {
    if (w.t !== 'celofan') { c.save(); c.shadowColor = 'rgba(30,18,44,.4)'; c.shadowBlur = 46; c.shadowOffsetX = 12; c.shadowOffsetY = 26; c.fillStyle = m; c.fill(poli([460, 905, 200, 760, 92, 520, 300, 400, 500, 260, 700, 400, 908, 520, 800, 760, 540, 905])); c.restore() }
    hojaPapel(c, poli([470, 905, 300, 560, 300, 230, 380, 170, 505, 128, 640, 180, 706, 240, 700, 560, 530, 905]), w, 0.05, -0.07, carta)
    hojaPapel(c, poli([530, 905, 800, 700, 936, 540, 900, 380, 804, 214, 640, 270, 470, 380, 470, 700, 470, 905]), w, 0.42, -0.035, carta)
    hojaPapel(c, poli([470, 905, 200, 720, 64, 560, 104, 390, 200, 206, 370, 270, 540, 400, 530, 700, 530, 905]), w, -0.42, -0.015, carta)
    return
  }
  if (w.t === 'florero') { piso(c, 1170, 170); c.fillStyle = rgba(tono(m, -0.02), 0.28); c.fill(VIDRIO); c.beginPath(); c.ellipse(CX, 740, 108, 16, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill() }
  if (w.t === 'jarra') { piso(c, 1160, 200); c.fillStyle = tono(m, -0.24); c.beginPath(); c.ellipse(CX, 731, 108, 22, 0, 0, TAU); c.fill() }
  if (w.t === 'canasta') {
    piso(c, 1130, 260)
    for (const [d, q] of [[0, -0.2], [-7, 0.02]]) { c.strokeStyle = tono(m, q); c.lineWidth = 22; c.beginPath(); c.moveTo(226, 760); c.bezierCurveTo(190 + d, 40, 810 + d, 40, 774, 760); c.stroke() }
    c.strokeStyle = tono(m, -0.16); c.lineWidth = 3; for (let i = 0; i < 46; i++) { const t = i / 45, u = 1 - t, x = u ** 3 * 226 + 3 * u * u * t * 190 + 3 * u * t * t * 810 + t ** 3 * 774, y = u ** 3 * 760 + 3 * u * u * t * 40 + 3 * u * t * t * 40 + t ** 3 * 760; c.beginPath(); c.moveTo(x - 9, y - 9); c.lineTo(x + 7, y + 7); c.stroke() }
    c.fillStyle = tono(m, -0.3); c.beginPath(); c.ellipse(CX, 750, 276, 44, 0, 0, TAU); c.fill()
  }
  if (w.t === 'caja') { piso(c, 1140, 260); c.fillStyle = tono(m, -0.26); c.beginPath(); c.ellipse(CX, 736, 262, 40, 0, 0, TAU); c.fill() }
}

function delante(c, w, carta) {
  const m = TINTES[w.c][1], sombra = P => { const g = c.createLinearGradient(230, 0, 780, 0); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.25, 'rgba(255,255,255,.3)'); g.addColorStop(0.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,18,44,.32)'); c.fillStyle = g; c.fill(P) }
  if (w.t === 'cinta') return mono(c, CX, 905, 0.95, w.r, w.rc)
  if (!esVasija(w.t)) {
    hojaPapel(c, poli([452, 900, 400, 1000, 318, 1128, 380, 1112, 420, 1148, 470, 1118, 512, 1152, 560, 1116, 604, 1146, 640, 1112, 690, 1122, 604, 1000, 548, 900]), w, 0, -0.05, carta)
    hojaPapel(c, poli([452, 912, 210, 800, 66, 566, 170, 590, 300, 660, 470, 720, 640, 838, 580, 880, 548, 912]), w, -0.5, 0.0, carta, poli([66, 566, 170, 590, 300, 660, 470, 720, 640, 838, 440, 750, 286, 694, 170, 630, 66, 566]))
    hojaPapel(c, poli([548, 912, 790, 800, 934, 566, 830, 584, 700, 648, 520, 716, 372, 850, 420, 890, 452, 912]), w, 0.5, 0.025, carta, poli([934, 566, 830, 584, 700, 648, 520, 716, 372, 850, 548, 752, 716, 684, 830, 626, 934, 566]))
    return mono(c, CX, 900, 1, w.r, w.rc)
  }
  if (w.t === 'florero') {
    c.save(); c.clip(VIDRIO); c.fillStyle = rgba(mezcla(m, '#7fb4c8', 0.4), 0.3); c.fillRect(300, 880, 400, 330); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.ellipse(CX, 880, 108, 13, 0, 0, TAU); c.stroke()
    const g = c.createLinearGradient(330, 0, 670, 0); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(0.14, 'rgba(255,255,255,.08)'); g.addColorStop(0.8, 'rgba(20,40,60,.04)'); g.addColorStop(1, 'rgba(20,40,60,.32)'); c.fillStyle = g; c.fillRect(300, 700, 400, 520)
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(384, 960); c.quadraticCurveTo(364, 1040, 394, 1120); c.lineTo(408, 1118); c.quadraticCurveTo(384, 1040, 402, 958); c.fill(); c.restore()
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.stroke(VIDRIO); c.beginPath(); c.ellipse(CX, 740, 108, 16, 0, 0, TAU); c.stroke()
    return mono(c, CX, 826, 0.62, w.r, w.rc)
  }
  if (w.t === 'jarra') {
    c.strokeStyle = tono(m, -0.1); c.lineWidth = 30; c.beginPath(); c.moveTo(602, 770); c.bezierCurveTo(800, 740, 790, 960, 676, 980); c.stroke(); c.strokeStyle = tono(m, 0.05); c.lineWidth = 10; c.stroke()
    const g = c.createLinearGradient(300, 0, 700, 0); g.addColorStop(0, tono(m, 0.02)); g.addColorStop(1, tono(m, -0.1)); c.fillStyle = g; c.fill(JARRO); sombra(JARRO)
    c.save(); c.clip(JARRO); const p = ['noche', 'bosque', 'rojo'].includes(w.c) ? '#fdf6e6' : '#2f55a8'; c.strokeStyle = p; c.fillStyle = p; c.lineWidth = 4
    for (const y of [900, 1112]) { c.beginPath(); c.moveTo(290, y); c.quadraticCurveTo(500, y + 54, 710, y); c.stroke() }
    for (let i = -3; i <= 3; i++) { const x = CX + i * 62, y = 1026 - Math.abs(i) * 7; for (let j = 0; j < 6; j++) { c.beginPath(); c.ellipse(x + Math.cos((j * TAU) / 6) * 14, y + Math.sin((j * TAU) / 6) * 14, 9, 6, (j * TAU) / 6, 0, TAU); c.fill() } c.beginPath(); c.ellipse(x + 31, y + 16, 9, 4, -0.6, 0, TAU); c.fill() }
    c.restore(); return mono(c, CX, 812, 0.66, w.r, w.rc)
  }
  if (w.t === 'canasta') {
    const P = cilindro(750, 1110, 276, 214); c.fillStyle = tono(m, -0.16); c.fill(P); c.save(); c.clip(P)
    for (let y = 0; y < 17; y++) for (let x = 0; x < 19; x++) { const k = y / 17, R = 276 - 62 * k, a = Math.PI * ((x + (y % 2) / 2) / 18), X = CX - Math.cos(a) * R, Y = 760 + y * 23 + Math.sin(a) * 38, W = Math.max(5, Math.sin(a) * R * 0.17); const g = c.createLinearGradient(0, Y - 10, 0, Y + 10); g.addColorStop(0, tono(m, 0.08)); g.addColorStop(1, tono(m, -0.1)); c.fillStyle = g; c.beginPath(); c.ellipse(X, Y, W, 10, 0, 0, TAU); c.fill() }
    c.restore(); sombra(P); c.lineWidth = 26; c.strokeStyle = tono(m, -0.1); c.beginPath(); c.ellipse(CX, 750, 276, 44, 0, 0, Math.PI); c.stroke(); c.setLineDash([16, 7]); c.lineWidth = 17; c.strokeStyle = tono(m, 0.07); c.stroke(); c.setLineDash([])
    return mono(c, CX, 830, 1, w.r, w.rc)
  }
  const P = cilindro(736, 1120, 262, 262); c.fillStyle = m; c.fill(P); c.save(); c.clip(P); const q = tono(m, w.c === 'blanco' ? -0.08 : 0.07); c.fillStyle = q; for (let i = 0; i < 16; i += 2) { const a = (i / 16) * Math.PI, b = ((i + 1) / 16) * Math.PI; c.fillRect(CX - Math.cos(a) * 262, 700, (Math.cos(a) - Math.cos(b)) * 262, 500) } c.restore()
  sombra(P); const R = cilindro(728, 784, 270, 270); c.save(); c.shadowColor = 'rgba(30,18,44,.35)'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = tono(m, -0.03); c.fill(R); c.restore(); sombra(R)
  const z = TINTES[w.rc][1]; c.strokeStyle = z; c.lineWidth = 40; c.beginPath(); c.ellipse(CX, 916, 262, 40, 0, 0, Math.PI); c.save(); c.clip(P); c.stroke(); c.restore(); mono(c, CX, 950, 1, w.r, w.rc)
}

/* ---------- ramo completo ---------- */

// El envoltorio se guarda ya pintado: así arrastrar flores va fluido en el teléfono.
const capas = new Map()
function capa(c, cual, w, carta, k) {
  const key = [cual, w.t, w.c, w.r, w.rc, k.toFixed(3), w.t === 'carta' ? (carta?.fuente || '') + (carta?.text || '') : ''].join('|')
  let s = capas.get(key)
  if (!s) {
    s = document.createElement('canvas'); s.width = Math.ceil(ANCHO * k); s.height = Math.ceil(ALTO * k)
    const x = s.getContext('2d'); x.scale(k, k); (cual === 'a' ? detras : delante)(x, w, carta)
    capas.set(key, s); if (capas.size > 6) capas.delete(capas.keys().next().value)
  }
  c.drawImage(s, 0, 0, ANCHO, ALTO)
}

const rebote = t => (t >= 1 ? 1 : t <= 0 ? 0 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2))

// crece(i) va de 0 a 1 y permite animar el brote de cada flor.
export function pintarRamo(c, ramo, { crece = () => 1, elegida = -1, carta, k = 0 } = {}) {
  const frente = () => (k ? capa(c, 'b', w, carta, k) : delante(c, w, carta))
  const { items, w } = ramo, by = nudo(w.t), vas = esVasija(w.t)
  const baja = bajada(w.t)
  if (k) capa(c, 'a', w, carta, k); else detras(c, w, carta)
  const pos = items.map((it, i) => { const p = Math.min(1, Math.max(0, crece(i))), e = 1 - Math.pow(1 - p, 3); return { it, p, x: CX + (it.x - CX) * e, y: by - 60 + (it.y + baja - by + 60) * e } })
  c.save()
  if (w.t === 'canasta' || w.t === 'caja') { c.beginPath(); c.rect(0, 0, ANCHO, 772); c.clip() }
  const abajo = w.t === 'florero' ? 1140 : 1176, sep = vas ? 0.16 : 0.09
  for (const { it, x, y, p } of pos) {
    if (!p) continue
    const F = FLOR[it.id], bx = CX + (it.x - CX) * sep, rama = ['cerezo', 'eucalipto', 'olivo'].includes(it.id), v = rama ? '#7a6249' : mezcla('#5f8f47', '#86a860', (it.v % 4) / 4)
    trazo(c, [x, y, CX + (x - CX) * 0.42, y + (by - y) * 0.55, bx, by], v, F.clase === 'flor' ? 9 : 6)
    if (w.t === 'jarra' || w.t === 'canasta' || w.t === 'caja') continue
    const largo = abajo - ((it.v * 37 + Math.round(it.x)) % 46)
    trazo(c, [bx, by, CX - (it.x - CX) * (w.t === 'florero' ? 0.2 : 0.3), largo], v, F.clase === 'flor' ? 9 : 6)
  }
  for (const { it, x, y, p } of pos) if (FLOR[it.id].clase === 'flor' && p > 0.6 && it.y < by - 180) {
    const s = it.x + it.v > CX ? 1 : -1, X = x + (CX - x) * 0.32, Y = y + (by - y) * 0.36
    c.save(); c.translate(X, Y); c.rotate(s * 0.95); c.globalAlpha = Math.min(1, (p - 0.6) * 4); c.drawImage(sprite('_hoja', '', it.v), -66, -124, 132, 132); c.restore()
  }
  c.restore()
  if (vas) frente()
  for (let i = 0; i < pos.length; i++) {
    const { it, p, x, y } = pos[i]; if (!p) continue
    const F = FLOR[it.id], R = F.r * it.s * ESCALA * GRANDE * (0.15 + 0.85 * rebote(p)), a = Math.atan2(it.x - CX, by - it.y)
    c.save(); c.translate(x, y)
    if (!F.sigue) { const d = Math.atan2(it.y - CY, it.x - CX), k = Math.min(1, Math.hypot(it.x - CX, it.y - CY) / 340); c.rotate(d); c.scale(1 - 0.2 * k, 1); c.rotate(-d) }
    c.rotate(a * (F.sigue || 0) + it.rot)
    if (i === elegida) { c.shadowColor = '#ffffff'; c.shadowBlur = 26 }
    c.drawImage(sprite(it.id, it.col, it.v), -R, -R, R * 2, R * 2)
    c.restore()
  }
  if (!vas) frente()
}

export function tocar(ramo, x, y) {
  let mejor = -1, m = 1
  y -= bajada(ramo.w.t)
  ramo.items.forEach((it, i) => { const F = FLOR[it.id], d = Math.hypot(it.x - x, it.y - y) / (F.r * it.s * (F.clase === 'follaje' ? 0.6 : 0.82)); if (d < 1 && (d < m - 0.12 || (d < 1 && i > mejor && d < 0.75))) { m = d; mejor = i } })
  return mejor
}

// Fondo con la luz de una ventana.
export function pintarFondo(c, bg, W, H) {
  const m = FONDOS[bg][1], oscuro = bg === 'jardin' || bg === 'noche'
  const g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, tono(m, oscuro ? 0.05 : 0.02)); g.addColorStop(1, tono(m, -0.05))
  c.fillStyle = g; c.fillRect(0, 0, W, H)
  c.save(); c.translate(W / 2, H * 0.44); const u = Math.max(W, H * 0.8) / 10; c.transform(1, 0.16, -0.42, 1, 0, 0); c.fillStyle = oscuro ? 'rgba(255,244,214,.09)' : bg === 'blanco' ? 'rgba(250,221,134,.28)' : 'rgba(255,255,255,.27)'
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) c.fillRect((i - 1) * u * 3.3 + u * 0.12, (j - 1.5) * u * 2.7 + u * 0.12, u * 3.06, u * 2.46)
  c.restore()
}

// Significados sin repetir, en orden de aparición.
export const especies = ramo => { const m = new Map(); for (const it of [...ramo.items].reverse()) { const e = m.get(it.id); if (e) e.n++; else m.set(it.id, { id: it.id, col: it.col, v: it.v, n: 1 }) } return [...m.values()].sort((a, b) => CAPA[FLOR[b.id].clase] - CAPA[FLOR[a.id].clase] || b.n - a.n) }
export const oscuro = bg => bg === 'jardin' || bg === 'noche'

