import { azar, tono, mezcla, rgba, TAU } from './pincel.js'
import { sprite, FLOR, COLORES } from './flores.js'

// Papeles de carta: textura, bordes, sombra y adornos con las flores del ramo.
export const AIRE = 44 // espacio alrededor de la hoja para la sombra y las flores que se asoman

const ORO = ['#8f6420', '#e9c46f', '#fff0bd', '#c08d35', '#f3d78e', '#9a6c24']
const dorado = (c, W, H) => { const g = c.createLinearGradient(0, 0, W, H); for (let i = 0; i <= 15; i++) g.addColorStop(i / 15, ORO[i % ORO.length]); return g }
const elipse = (c, x, y, a, b, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fill() }
const mancha = (c, x, y, R, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.55, rgba(col, a * 0.4)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2) }

// Contorno de papel hecho a mano: casi recto, con pequeñas irregularidades.
function contorno(r, W, H, a) {
  const P = new Path2D(), paso = 6, lados = [[0, 0, 1, 0, W], [W, 0, 0, 1, H], [W, H, -1, 0, W], [0, H, 0, -1, H]]
  let q = 0, primero = true
  for (const [x, y, dx, dy, L] of lados) for (let t = 0; t < L; t += paso) { q = q * 0.6 + (r() - 0.5) * a; const X = x + dx * t - dy * q, Y = y + dy * t + dx * q; if (primero) P.moveTo(X, Y); else P.lineTo(X, Y); primero = false }
  P.closePath(); return P
}
// Hoja con cuerpo: sombra, otra hoja debajo, fibras y bordes tostados.
function base(c, r, W, H, { claro, oscuro, fibra = '#a8875a', nudo = 0.16, irregular = 1.6 }) {
  const P = contorno(r, W, H, irregular)
  c.save(); c.translate(W / 2, H / 2); c.rotate(0.011); c.translate(-W / 2 + 3, -H / 2 + 4)
  c.shadowColor = 'rgba(24,14,40,.42)'; c.shadowBlur = 30; c.shadowOffsetY = 14; c.fillStyle = tono(oscuro, -0.05); c.fill(P); c.restore()
  c.save(); c.shadowColor = 'rgba(24,14,40,.4)'; c.shadowBlur = 9; c.shadowOffsetY = 3
  const g = c.createLinearGradient(0, 0, W * 0.7, H); g.addColorStop(0, tono(claro, 0.015)); g.addColorStop(0.5, claro); g.addColorStop(1, mezcla(claro, oscuro, 0.55)); c.fillStyle = g; c.fill(P); c.restore()
  c.save(); c.clip(P)
  for (let i = 0; i < 26; i++) mancha(c, r() * W, r() * H, 50 + r() * 130, i % 2 ? oscuro : '#ffffff', 0.16)
  c.lineCap = 'round'
  for (let i = 0; i < (W * H) / 190; i++) { const x = r() * W, y = r() * H, a = r() * TAU, L = 2 + r() * 9; c.strokeStyle = rgba(r() < 0.6 ? fibra : '#ffffff', nudo * r()); c.lineWidth = 0.4 + r() * 0.7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + r() * 2, y + Math.sin(a) * L * 0.5, x + Math.cos(a + 0.4) * L, y + Math.sin(a + 0.4) * L); c.stroke() }
  for (const [x0, y0, x1, y1] of [[0, 0, 26, 0], [W, 0, W - 34, 0], [0, 0, 0, 22], [0, H, 0, H - 40]]) { const b = c.createLinearGradient(x0, y0, x1, y1); b.addColorStop(0, rgba(tono(oscuro, -0.12), 0.34)); b.addColorStop(0.3, rgba(tono(oscuro, -0.08), 0.12)); b.addColorStop(1, rgba(oscuro, 0)); c.fillStyle = b; c.fillRect(0, 0, W, H) }
  // Luz que resbala: la hoja se ve ligeramente curvada.
  const l = c.createLinearGradient(0, H * 0.1, W, H * 0.9); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.3, 'rgba(255,255,255,.24)'); l.addColorStop(0.55, 'rgba(255,255,255,0)'); l.addColorStop(1, rgba(tono(oscuro, -0.16), 0.13)); c.fillStyle = l; c.fillRect(0, 0, W, H)
  c.restore()
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 0.9; c.stroke(P)
  return P
}

function marco(c, W, H, m, q) {
  c.beginPath(); c.moveTo(m + q, m); c.lineTo(W - m - q, m); c.arc(W - m, m, q, Math.PI, Math.PI / 2, true); c.lineTo(W - m, H - m - q); c.arc(W - m, H - m, q, -Math.PI / 2, -Math.PI, true); c.lineTo(m + q, H - m); c.arc(m, H - m, q, 0, -Math.PI / 2, true); c.lineTo(m, m + q); c.arc(m, m, q, Math.PI / 2, 0, true); c.closePath(); c.stroke()
}
// Voluta de esquina, con hojitas.
function voluta(c, x, y, sx, sy, s) {
  c.save(); c.translate(x, y); c.scale(sx * s, sy * s); c.lineCap = 'round'
  for (const eje of [0, 1]) {
    c.save(); if (eje) c.transform(0, 1, 1, 0, 0, 0)
    c.lineWidth = 0.022; c.beginPath(); c.moveTo(0.1, 0.1); c.bezierCurveTo(0.3, 0.02, 0.42, 0.34, 0.62, 0.2); c.bezierCurveTo(0.76, 0.1, 0.66, -0.02, 0.57, 0.05); c.bezierCurveTo(0.52, 0.1, 0.58, 0.15, 0.62, 0.11); c.stroke()
    c.lineWidth = 0.015; c.beginPath(); c.moveTo(0.6, 0.21); c.bezierCurveTo(0.8, 0.26, 0.9, 0.06, 1.15, 0.07); c.stroke()
    for (const [a, b, g, t] of [[0.3, 0.09, 0.9, 0.07], [0.4, 0.27, -0.5, 0.075], [0.8, 0.2, 0.5, 0.06], [0.93, 0.06, -0.7, 0.055]]) elipse(c, a, b, t, t * 0.38, g)
    c.restore()
  }
  elipse(c, 0.09, 0.09, 0.04, 0.04); c.restore()
}
const pon = (c, id, col, v, x, y, s, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(sprite(id, col, v), -s / 2, -s / 2, s, s); c.restore() }

// Ramillete en una esquina. sx, sy dicen hacia dónde crece.
function ramillete(c, r, F, x, y, sx, sy, s) {
  const rama = (g, L, [id, col], v = 0) => { const a = (g * Math.PI) / 180, dx = Math.cos(a) * sx, dy = Math.sin(a) * sy; pon(c, id, col, v, x + sx * s * 0.14 + dx * L * s * 0.5, y + sy * s * 0.14 + dy * L * s * 0.5, L * s * 1.12, Math.atan2(dy, dx) + Math.PI / 2) }
  rama(2, 1.12, F.hojas[0]); rama(88, 1.12, F.hojas[0], 1); rama(22, 0.86, F.hojas[1], 1); rama(68, 0.86, F.hojas[1], 2); rama(45, 0.74, F.hojas[0], 2)
  rama(12, 0.98, F.leve); rama(78, 0.98, F.leve, 1); rama(45, 0.8, F.leve, 2)
  for (const [u, v, g] of [[0.46, 0.38, 130], [0.36, 0.5, 145], [0.8, 0.2, 100]]) pon(c, '_hoja', '', 1, x + sx * u * s, y + sy * v * s, s * 0.3, Math.atan2(sy * Math.sin((g * Math.PI) / 180 - 1.2), sx * Math.cos((g * Math.PI) / 180 - 1.2)) + Math.PI / 2)
  const [a, b, d] = F.flores
  pon(c, d[0], d[1], 1, x + sx * s * 0.88, y + sy * s * 0.1, s * 0.24, 0.6); pon(c, b[0], b[1], 2, x + sx * s * 0.1, y + sy * s * 0.86, s * 0.25, -0.5)
  pon(c, b[0], b[1], 0, x + sx * s * 0.6, y + sy * s * 0.17, s * 0.4, 0.3); pon(c, d[0], d[1], 0, x + sx * s * 0.17, y + sy * s * 0.58, s * 0.38, -0.4); pon(c, a[0], a[1], 0, x + sx * s * 0.25, y + sy * s * 0.25, s * 0.58, 0.1)
}
// Reparte las flores del ramo; si faltan, completa con algunas que combinan.
function reparto(lista) {
  const de = k => lista.filter(e => FLOR[e.id].clase === k).map(e => [e.id, e.col]), f = de('flor'), h = de('follaje'), l = de('relleno')
  const flores = f.length ? [f[0], f[1] || f[0], f[2] || f[1] || f[0]] : [['peonia', 'palo'], ['ranunculo', 'durazno'], ['cosmos', 'palo']]
  return { flores, hojas: [h[0] || ['eucalipto', 'plata'], h[1] || ['olivo', 'verde']], leve: l[0] || ['paniculata', 'blanco'] }
}
const tinte = ([, col]) => COLORES[col]?.[1] || '#f2a9b8'
const estrella = (c, x, y, R) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = i % 2 ? R * 0.26 : R; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q) } c.fill() }

const HOJA = {
  crema(c, r, W, H, F, { s }) {
    const P = base(c, r, W, H, { claro: '#fffaf0', oscuro: '#efdcb8' })
    c.save(); c.clip(P); mancha(c, W, H, s * 1.9, tinte(F.flores[0]), 0.3); mancha(c, 0, 0, s * 1.4, tinte(F.flores[1]), 0.26); c.restore()
    c.strokeStyle = c.fillStyle = dorado(c, W, H); c.lineWidth = 1.7; marco(c, W, H, s * 0.1, s * 0.1); c.lineWidth = 0.8; marco(c, W, H, s * 0.135, s * 0.1)
    voluta(c, W - s * 0.15, s * 0.15, -1, 1, s * 0.32); voluta(c, s * 0.15, H - s * 0.15, 1, -1, s * 0.36)
    ramillete(c, r, F, 0, 0, 1, 1, s * 0.6); ramillete(c, r, F, W, H, -1, -1, s)
  },
  rayada(c, r, W, H, F, { s, ren, y0, x0 }) {
    const P = base(c, r, W, H, { claro: '#fffcf4', oscuro: '#eadfc8', irregular: 2.4 })
    c.save(); c.clip(P); mancha(c, W, H, s * 1.8, '#b9d3ea', 0.42); mancha(c, W, 0, s * 1.6, '#f6c6cf', 0.3)
    c.strokeStyle = 'rgba(112,152,190,.55)'; c.lineWidth = 1; for (let y = y0 + ren - 1; y < H - s * 0.16; y += ren) { c.beginPath(); c.moveTo(x0 - 10, y); c.lineTo(W - x0 + 10, y); c.stroke() }
    c.restore()
    // Costura de hilo en el lomo, como un cuaderno hecho a mano.
    const x = s * 0.13; c.lineCap = 'round'
    for (let y = 16; y < H - 14; y += 19) { c.strokeStyle = 'rgba(60,20,40,.22)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 1, y + 1.6); c.lineTo(x + 1, y + 12.6); c.stroke(); c.strokeStyle = '#d6667f'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 11); c.stroke(); c.strokeStyle = 'rgba(255,225,230,.7)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - 0.6, y + 1); c.lineTo(x - 0.6, y + 10); c.stroke(); c.fillStyle = 'rgba(80,50,40,.4)'; elipse(c, x, y - 2.6, 1.2, 1.2); elipse(c, x, y + 13.4, 1.2, 1.2) }
    ramillete(c, r, F, W, H, -1, -1, s)
  },
  cuadros(c, r, W, H, F, { s }) {
    const P = base(c, r, W, H, { claro: '#fff6f6', oscuro: '#f3d3d8', nudo: 0.1, irregular: 1 }), m = s * 0.15, q = m / 2
    c.save(); c.clip(P); c.fillStyle = 'rgba(224,104,130,.4)'; for (let x = 0; x < W; x += q * 2) c.fillRect(x, 0, q, H); for (let y = 0; y < H; y += q * 2) c.fillRect(0, y, W, q); c.restore()
    c.save(); c.shadowColor = 'rgba(90,20,50,.35)'; c.shadowBlur = 7; c.shadowOffsetY = 2; c.fillStyle = '#fffdf9'; const R = new Path2D(); R.roundRect(m, m, W - m * 2, H - m * 2, m * 0.7); c.fill(R); c.restore()
    c.save(); c.clip(R); c.strokeStyle = 'rgba(120,160,196,.26)'; c.lineWidth = 1; c.beginPath(); for (let x = m; x < W; x += 20) { c.moveTo(x, 0); c.lineTo(x, H) } for (let y = m; y < H; y += 20) { c.moveTo(0, y); c.lineTo(W, y) } c.stroke(); mancha(c, W - m, H - m, s * 1.5, tinte(F.flores[0]), 0.24); c.restore()
    c.strokeStyle = '#e58ba0'; c.lineWidth = 1.2; c.setLineDash([5, 4]); c.beginPath(); c.roundRect(m + 5, m + 5, W - m * 2 - 10, H - m * 2 - 10, m * 0.5); c.stroke(); c.setLineDash([])
    ramillete(c, r, F, 0, 0, 1, 1, s * 0.55); ramillete(c, r, F, W, H, -1, -1, s * 0.96)
  },
  kraft(c, r, W, H, F, { s }) {
    base(c, r, W, H, { claro: '#dcb98c', oscuro: '#b98c58', fibra: '#7a5228', nudo: 0.42, irregular: 3 })
    for (let i = 0; i < (W * H) / 1500; i++) { c.fillStyle = rgba(r() < 0.6 ? '#6f4a24' : '#fff0d4', 0.3); elipse(c, r() * W, r() * H, 0.6 + r() * 0.8, 0.5) }
    // Guirnalda con tinta blanca.
    const m = s * 0.13; c.strokeStyle = c.fillStyle = 'rgba(255,250,238,.88)'; c.lineCap = 'round'; c.lineWidth = 1.3; c.strokeRect(m, m, W - m * 2, H - m * 2)
    const guia = (x, y, dx, dy, L) => { for (let t = 12; t < L - 8; t += 13) for (const l of [-1, 1]) { const a = Math.atan2(dy, dx) + l * 0.75; elipse(c, x + dx * t + Math.cos(a) * 5.5, y + dy * t + Math.sin(a) * 5.5, 5, 1.9, a) } }
    guia(W - m, m, -1, 0, W * 0.5); guia(W - m, m, 0, 1, H * 0.3); guia(m, H - m, 1, 0, W * 0.44); guia(m, H - m, 0, -1, H * 0.3)
    for (const [x, y] of [[W - m, m], [m, H - m]]) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; elipse(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 3.2, a) } c.save(); c.fillStyle = '#c9974f'; elipse(c, x, y, 2.6, 2.6); c.restore() }
    ramillete(c, r, F, 0, 0, 1, 1, s * 0.58); ramillete(c, r, F, W, H, -1, -1, s)
  },
  aereo(c, r, W, H, F, { s }) {
    const P = base(c, r, W, H, { claro: '#fffdf6', oscuro: '#e6e0cc', irregular: 1 }), m = s * 0.095, w = 15
    c.save(); c.clip(P); const B = new Path2D(); B.rect(-5, -5, W + 10, H + 10); B.roundRect(m, m, W - m * 2, H - m * 2, 3); c.clip(B, 'evenodd')
    let i = 0; for (let x = -H; x < W + H; x += w * 1.5, i++) { c.fillStyle = i % 2 ? 'rgba(44,78,146,.9)' : 'rgba(204,48,66,.9)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w - H, H); c.lineTo(x - H, H); c.fill() }
    c.restore(); c.strokeStyle = 'rgba(40,50,90,.3)'; c.lineWidth = 0.8; c.beginPath(); c.roundRect(m, m, W - m * 2, H - m * 2, 3); c.stroke()
    // Sello de tinta con avión y ruta punteada.
    const a = s * 0.0052, X = s * 0.6, Y = s * 0.42; c.save(); c.globalAlpha = 0.62; c.strokeStyle = c.fillStyle = '#2c4e92'; c.lineWidth = 1.3; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(s * 0.2, s * 0.62); c.bezierCurveTo(s * 0.3, s * 0.25, s * 0.42, s * 0.56, X - 14 * a, Y + 4 * a); c.stroke(); c.setLineDash([])
    c.translate(X, Y); c.rotate(-0.35); c.scale(a, a); c.beginPath(); c.moveTo(34, 0); c.quadraticCurveTo(30, -5, 20, -5); c.lineTo(8, -5); c.lineTo(-6, -27); c.lineTo(-13, -27); c.lineTo(-6, -5); c.lineTo(-19, -5); c.lineTo(-26, -13); c.lineTo(-31, -13); c.lineTo(-27, 0); c.lineTo(-31, 13); c.lineTo(-26, 13); c.lineTo(-19, 5); c.lineTo(-6, 5); c.lineTo(-13, 27); c.lineTo(-6, 27); c.lineTo(8, 5); c.lineTo(20, 5); c.quadraticCurveTo(30, 5, 34, 0); c.fill(); c.restore()
    c.save(); c.translate(s * 0.62, H - s * 0.33); c.rotate(-0.06); c.globalAlpha = 0.72; c.strokeStyle = c.fillStyle = '#2c4e92'; c.lineWidth = s * 0.014; c.strokeRect(-s * 0.38, -s * 0.13, s * 0.76, s * 0.26); c.lineWidth = s * 0.005; c.strokeRect(-s * 0.355, -s * 0.105, s * 0.71, s * 0.21); c.font = `${s * 0.115}px "Yeseva One", serif`; c.textAlign = 'center'; c.fillText('POR AVIÓN', 0, s * 0.042, s * 0.64); c.restore()
    ramillete(c, r, F, W, H, -1, -1, s * 0.92)
  },
  noche(c, r, W, H, F, { s }) {
    const P = base(c, r, W, H, { claro: '#25336a', oscuro: '#141b44', fibra: '#8fa4e6', nudo: 0.1, irregular: 1 })
    c.save(); c.clip(P); const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1a2458'); g.addColorStop(0.55, 'rgba(38,46,110,.7)'); g.addColorStop(1, '#3a2a6c'); c.fillStyle = g; c.fillRect(0, 0, W, H)
    for (let i = 0; i < 14; i++) { const t = i / 13; mancha(c, W * (1 - t) + (r() - 0.5) * 60, H * t + (r() - 0.5) * 60, 60 + r() * 90, i % 2 ? '#8f7fe0' : '#6fa4e8', 0.13) }
    for (let i = 0; i < (W * H) / 1500; i++) { const R = 0.35 + Math.pow(r(), 6) * 1.5; c.fillStyle = `rgba(255,244,214,${0.2 + r() * 0.55})`; elipse(c, r() * W, r() * H, R, R) } c.restore()
    c.strokeStyle = c.fillStyle = dorado(c, W, H); c.lineWidth = 1.7; marco(c, W, H, s * 0.1, s * 0.1); c.lineWidth = 0.8; marco(c, W, H, s * 0.135, s * 0.1); voluta(c, W - s * 0.15, s * 0.15, -1, 1, s * 0.32)
    const X = s * 0.42, Y = s * 0.42, R = s * 0.17; mancha(c, X, Y, R * 3.4, '#ffe9ae', 0.4); c.fillStyle = dorado(c, s * 0.6, s * 0.6); c.beginPath(); c.arc(X, Y, R, 0.5, 5.2); c.arc(X + R * 0.46, Y - R * 0.18, R * 0.8, 4.75, 0.72, true); c.closePath(); c.fill()
    for (const [a, b, q] of [[0.7, 0.3, 0.05], [0.76, 0.52, 0.03]]) { mancha(c, s * a, s * b, s * q * 3, '#ffe9ae', 0.4); c.fillStyle = '#ffeec0'; estrella(c, s * a, s * b, s * q) }
    const K = [[0.26, 0.3], [0.44, 0.52], [0.66, 0.46], [0.84, 0.64], [1.06, 0.5], [1.0, 0.27]].map(([a, b]) => [s * a, H - s * b]); c.strokeStyle = 'rgba(255,233,174,.45)'; c.lineWidth = 0.9; c.beginPath(); K.forEach(p => c.lineTo(...p)); c.stroke(); for (const [x, y] of K) { mancha(c, x, y, s * 0.09, '#ffe9ae', 0.35); c.fillStyle = '#ffeec0'; estrella(c, x, y, s * 0.034) }
    mancha(c, W - s * 0.35, H - s * 0.35, s * 0.8, '#a88cff', 0.36); ramillete(c, r, F, W, H, -1, -1, s)
  }
}

// W, H: tamaño de la hoja. ren, x0, y0: renglón y lugar donde empieza el texto.
export function pintarHoja(c, tipo, W, H, lista, m = {}) {
  const s = Math.min(W * 0.37, 200)
  c.save(); HOJA[tipo](c, azar(tipo.length * 13 + 5), W, H, reparto(lista), { s, ren: 30, y0: s * 0.3, x0: s * 0.32, ...m }); c.restore()
}
