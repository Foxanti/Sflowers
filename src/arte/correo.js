import { azar, tono, rgba, petalo, suave, bola, TAU } from './pincel.js'
import { cartaPapel } from '../datos.js'
import { sprite } from './flores.js'
import { pintarRamo, especies, miniFondo, ANCHO } from './ramo.js'

/* ---------- estampillas (200 × 240) ---------- */

export const SELLO_W = 200, SELLO_H = 240
const L = 15, A = SELLO_W - L * 2, B = SELLO_H - L * 2 // margen y tamaño de la viñeta

const pon = (c, id, col, x, y, s, a = 0, v = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(sprite(id, col, v), -s / 2, -s / 2, s, s); c.restore() }
const rayos = (c, x, y, n, c1, c2) => { for (let i = 0; i < n * 2; i++) { c.fillStyle = i % 2 ? c1 : c2; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 320, (i / n) * Math.PI, ((i + 1) / n) * Math.PI); c.fill() } }
const degradado = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, SELLO_H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, SELLO_W, SELLO_H) }
const estrellaDe = (c, n, R, r2, giro = -Math.PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = giro + (i * Math.PI) / n, q = i % 2 ? r2 : R; c.lineTo(Math.cos(a) * q, Math.sin(a) * q) } c.closePath() }
// Estrella facetada, con una cara clara y otra oscura en cada punta.
function facetas(c, n, R, r2, claro, oscuro) {
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = -Math.PI / 2 + (i * TAU) / n, b = a + (s * Math.PI) / n; c.fillStyle = s < 0 ? claro : oscuro; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos(b) * r2, Math.sin(b) * r2); c.closePath(); c.fill() }
}
const corazon = (c, k) => { c.beginPath(); c.moveTo(0, 30 * k); c.bezierCurveTo(-12 * k, 18 * k, -40 * k, 2 * k, -36 * k, -18 * k); c.bezierCurveTo(-32 * k, -36 * k, -8 * k, -36 * k, 0, -18 * k); c.bezierCurveTo(8 * k, -36 * k, 32 * k, -36 * k, 36 * k, -18 * k); c.bezierCurveTo(40 * k, 2 * k, 12 * k, 18 * k, 0, 30 * k); c.closePath() }

function mariposa(c, r, t, borde) {
  const ala = (a, l, w, o) => petalo(c, r, a, l, w, t, { p: 1.75, q: 0.42, vetas: 16, borde: 1, sombra: 0.35, ...o, dentro: x => {
    x.strokeStyle = rgba(borde, 0.8); x.lineWidth = 1.3; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(i * w * 0.08, -l * 0.5, i * w * 0.19, -l); x.stroke() }
    const g = x.createRadialGradient(0, 0, l * 0.66, 0, 0, l * 0.95); g.addColorStop(0, rgba(borde, 0)); g.addColorStop(0.35, rgba(borde, 0.95)); g.addColorStop(1, borde); x.fillStyle = g; x.fillRect(-l, -l * 1.2, l * 2, l * 1.4)
    x.fillStyle = '#fff8e6'; for (let i = -3; i <= 3; i++) { const q = i * 0.17; x.beginPath(); x.arc(Math.sin(q) * l * 0.88, -Math.cos(q) * l * 0.88, 2, 0, TAU); x.fill() }
  } })
  for (const s of [-1, 1]) { ala(s * 2.25, 58, 56, {}); ala(s * 1.02, 82, 70, {}) }
  const g = c.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#6b4a3a'); g.addColorStop(1, '#2a1b22'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 6, 4.6, 27, 0, 0, TAU); c.fill(); bola(c, 0, -23, 5.4, '#3d2a2c')
  c.strokeStyle = '#3d2a2c'; c.lineWidth = 1.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -27); c.quadraticCurveTo(s * 6, -46, s * 20, -52); c.stroke(); bola(c, s * 20, -52, 2.3, '#3d2a2c', 0) }
}

const ARTE = {
  ramo: { tinta: '#1f5a40', valor: '45', f(c, r, g) {
    degradado(c, '#eaf4dc', '#bcd9b4'); rayos(c, 100, 104, 18, 'rgba(255,255,255,.42)', 'rgba(255,255,255,0)')
    if (!g.b.items.length) return pon(c, 'rosa', 'rosa', 100, 108, 140)
    c.save(); c.translate(100 - ANCHO * 0.078, 17); c.scale(0.156, 0.156); pintarRamo(c, g.b, { carta: cartaPapel(g.l) }); c.restore()
  } },
  paisaje: { tinta: '#ffffff', valor: '12', f(c, r, g) { c.drawImage(miniFondo(g.b.bg), 40, 0, 400, 480, 0, 0, SELLO_W, SELLO_H); const e = especies(g.b)[0]; pon(c, e?.id || 'margarita', e?.col || 'blanco', 100, 142, 84) } },
  corazón: { tinta: '#a8182c', valor: '14', f(c, r) {
    degradado(c, '#fdeceb', '#f6c3c6'); c.fillStyle = 'rgba(200,40,70,.13)'; for (let y = 0; y < 13; y++) for (let x = 0; x < 11; x++) { c.save(); c.translate(x * 20 + (y % 2 ? 10 : 0), y * 20); corazon(c, 0.1); c.fill(); c.restore() }
    const P = []; c.save(); c.setTransform(1, 0, 0, 1, 0, 0)
    const borde = (t, k) => [16 * Math.sin(t) ** 3 * k, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k]
    c.beginPath(); for (let i = 0; i < 60; i++) c.lineTo(...borde((i / 60) * TAU, 4.05)); c.closePath()
    for (let i = 0; i < 2600 && P.length < 90; i++) { const x = (r() - 0.5) * 136, y = (r() - 0.5) * 136; if (c.isPointInPath(x, y) && P.every(q => Math.hypot(q[0] - x, q[1] - y) > 10.6)) P.push([x, y]) }
    c.restore(); P.sort((a, b) => a[1] - b[1])
    for (let i = 0; i < 26; i++) { const t = (i / 26) * TAU, [x, y] = borde(t, 4.35); pon(c, '_hoja', '', 100 + x, 110 + y, 22, Math.atan2(x, -y) + (r() - 0.5)) }
    for (const [x, y] of P) { const q = r(); pon(c, q < 0.75 ? 'rosa' : 'ranunculo', q < 0.4 ? 'rojo' : q < 0.62 ? 'rosa' : 'palo', 100 + x, 110 + y, 21 + r() * 5, r() * 6, Math.floor(r() * 2)) }
  } },
  inicial: { tinta: '#7d1834', valor: '1', f(c, r, g, inicial) {
    degradado(c, '#fff8e6', '#f7e3b5'); c.strokeStyle = 'rgba(192,138,43,.2)'; c.lineWidth = 0.8; for (let i = 0; i < 40; i++) { c.save(); c.translate(100, 110); c.rotate((i / 40) * Math.PI); c.beginPath(); c.ellipse(0, 0, 130, 52, 0, 0, TAU); c.stroke(); c.restore() }
    c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(100, 110, 50, 0, TAU); c.fill()
    for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, k = i % 2 ? 66 : 56; pon(c, '_hoja', '', 100 + Math.cos(a) * k, 110 + Math.sin(a) * k, 30, a + Math.PI / 2 + (i % 2 ? 0.7 : 2.4)) }
    const F = [['rosa', 'rosa', 40], ['margarita', 'blanco', 27], ['ranunculo', 'durazno', 32], ['nomeolvides', 'celeste', 31], ['camelia', 'palo', 34], ['cosmos', 'fucsia', 28]]
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU - Math.PI / 2, [id, col, s] = F[i % 6]; pon(c, id, col, 100 + Math.cos(a) * 60, 110 + Math.sin(a) * 60, s, r() * 6) }
    if (!inicial) return pon(c, 'peonia', 'rosa', 100, 110, 78)
    c.font = '66px "Yeseva One", serif'; c.textAlign = 'center'; const m = c.measureText(inicial), y = 110 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
    c.fillStyle = '#e3b04b'; c.fillText(inicial, 101.6, y + 1.8); const q = c.createLinearGradient(0, 80, 0, 140); q.addColorStop(0, '#c9304a'); q.addColorStop(1, '#7d1834'); c.fillStyle = q; c.fillText(inicial, 100, y)
  } },
  sol: { tinta: '#a8451c', valor: '8', f(c, r) {
    degradado(c, '#fbd77c', '#f59a56'); rayos(c, 100, 92, 16, 'rgba(255,240,190,.6)', 'rgba(255,255,255,0)')
    c.save(); c.translate(100, 92)
    for (let i = 0; i < 16; i++) { c.save(); c.rotate((i * TAU) / 16); const l = i % 2 ? 57 : 68; for (const s of [-1, 1]) { c.fillStyle = s < 0 ? '#ffdf6e' : '#e4772a'; c.beginPath(); if (i % 2) { c.moveTo(0, -34); c.lineTo(s * 8, -36); c.lineTo(0, -l) } else { c.moveTo(0, -34); c.bezierCurveTo(s * 10, -42, s * -3 + s * 7, -54, 0, -l) } c.fill() } c.restore() }
    const g = c.createRadialGradient(-12, -14, 4, 0, 0, 40); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.6, '#fbc93d'); g.addColorStop(1, '#ee9a2a'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill(); c.strokeStyle = '#b8541d'; c.lineWidth = 1.8; c.stroke()
    c.lineCap = 'round'; c.lineWidth = 2.2; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 14, -6, 7, 0.25, Math.PI - 0.25); c.stroke(); for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(s * 14 + Math.sin(k) * 7, -6 + Math.cos(k) * 7); c.lineTo(s * 14 + Math.sin(k) * 10.5, -6 + Math.cos(k) * 10.5); c.stroke() } c.fillStyle = 'rgba(236,98,62,.42)'; c.beginPath(); c.arc(s * 21, 10, 6.5, 0, TAU); c.fill(); c.beginPath(); c.moveTo(s * 7, -17); c.quadraticCurveTo(s * 14, -22, s * 21, -17); c.stroke() }
    c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(-5, 6, 1, 7); c.stroke(); c.beginPath(); c.arc(0, 9, 12, 0.45, Math.PI - 0.45); c.stroke(); c.restore()
    c.fillStyle = '#8fae4a'; c.beginPath(); c.moveTo(0, 196); c.quadraticCurveTo(60, 168, 120, 188); c.quadraticCurveTo(160, 200, 200, 180); c.lineTo(200, 240); c.lineTo(0, 240); c.fill()
    for (const [x, y, s] of [[34, 186, 40], [168, 184, 42], [70, 194, 34], [134, 195, 36], [102, 198, 40]]) pon(c, 'girasol', 'amarillo', x, y, s, r())
  } },
  estrella: { tinta: '#f7e6b8', valor: '7', f(c, r) {
    degradado(c, '#131f49', '#6a5a9e'); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,248,224,${0.3 + r() * 0.7})`; c.beginPath(); c.arc(r() * 200, r() * 190, 0.4 + r() ** 4 * 1.7, 0, TAU); c.fill() }
    for (let i = 0; i < 7; i++) { c.strokeStyle = `rgba(255,232,168,${0.5 - i * 0.05})`; c.lineWidth = 5 - i * 0.5; c.beginPath(); c.moveTo(100 + i * 2 - 6, 92 + i * 4); c.quadraticCurveTo(52, 130 + i * 6, 8 - i * 3, 214 + i * 4); c.stroke() }
    const g = c.createRadialGradient(110, 86, 4, 110, 86, 84); g.addColorStop(0, 'rgba(255,238,180,.75)'); g.addColorStop(1, 'rgba(255,238,180,0)'); c.fillStyle = g; c.fillRect(0, 0, 200, 200)
    c.save(); c.translate(110, 86); c.rotate(0.2); c.save(); c.rotate(Math.PI / 5); facetas(c, 5, 34, 13, '#e8b64c', '#b57a24'); c.restore(); facetas(c, 5, 56, 22, '#fff0b4', '#e0a53a'); c.restore()
    for (const [y, q] of [[182, '#2b3a6e'], [196, '#1c2a55']]) { c.fillStyle = q; c.beginPath(); c.moveTo(0, y + 8); c.quadraticCurveTo(50, y - 14, 105, y + 4); c.quadraticCurveTo(150, y + 16, 200, y - 6); c.lineTo(200, 240); c.lineTo(0, 240); c.fill() }
  } },
  mariposa: { tinta: '#4f3389', valor: '21', f(c, r) {
    degradado(c, '#e6dcf7', '#b9d9ec'); rayos(c, 100, 98, 14, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)')
    pon(c, 'helecho', 'lima', 46, 176, 96, -0.7); pon(c, 'helecho', 'lima', 154, 176, 96, 0.7); for (const [id, col, x, y, s] of [['peonia', 'rosa', 50, 178, 66], ['ranunculo', 'durazno', 146, 180, 56], ['rosa', 'palo', 100, 186, 62], ['margarita', 'blanco', 76, 194, 32], ['margarita', 'blanco', 126, 196, 30]]) pon(c, id, col, x, y, s)
    c.save(); c.translate(100, 96); c.rotate(0.16); mariposa(c, r, ['#e8741e', '#f59a2c', '#fbc04e'], '#3a2030'); c.restore()
  } },
  colibri: { tinta: '#12594f', valor: '33', f(c, r) {
    degradado(c, '#fdf0d6', '#c5e6d8'); pon(c, 'hibisco', 'coral', 46, 72, 88, -0.3); pon(c, '_hoja', '', 26, 122, 58, 2.7); pon(c, '_hoja', '', 84, 38, 46, 0.8)
    const t = ['#0d6b5e', '#1c9a80', '#59cba0'], q = ['#1f4f7a', '#2f7fae', '#7cc3dc']
    c.save(); c.translate(124, 116); c.scale(1.02, 1.02)
    for (const [a, l] of [[2.5, 62], [2.68, 70], [2.86, 74], [3.04, 68]]) { c.save(); c.translate(17, 30); petalo(c, r, a, l, 15, q, { p: 1.2, q: 0.6, cuello: 0.4, vetas: 8 }); c.restore() }
    c.save(); c.translate(12, -2); for (let i = 0; i < 9; i++) petalo(c, r, 0.12 + i * 0.13, 92 - i * 6, 17, i % 2 ? q : ['#17607e', '#3795b4', '#93d3df'], { p: 1.2, q: 0.65, cuello: 0.5, vetas: 7, sombra: 0.3 }); c.restore()
    const cuerpo = new Path2D('M-30-30C-24-46-4-48 4-34C20-24 32 4 28 34C26 46 16 48 10 40C-6 30-16 10-17-6C-24-10-32-18-30-30Z'), g = c.createLinearGradient(-20, 0, 28, 0); g.addColorStop(0, '#f6f0df'); g.addColorStop(0.4, '#8fd3ae'); g.addColorStop(1, '#0d6b5e'); c.fillStyle = g; c.fill(cuerpo)
    c.save(); c.clip(cuerpo); for (let i = 0; i < 150; i++) { const x = -30 + r() * 62, y = -44 + r() * 90; c.fillStyle = rgba(x > -4 ? t[Math.floor(r() * 3)] : r() < 0.5 ? '#ffffff' : '#cfe8d0', 0.55); c.beginPath(); c.ellipse(x, y, 4.6, 2.5, 1, 0, TAU); c.fill() }
    c.fillStyle = '#1c9a80'; c.beginPath(); c.ellipse(-14, -38, 20, 9, 0.1, 0, TAU); c.fill(); for (let i = 0; i < 46; i++) { c.fillStyle = ['#d8264a', '#f0567a', '#a8182c'][i % 3]; c.beginPath(); c.arc(-24 + r() * 22, -22 + r() * 17, 2.7, 0, TAU); c.fill() } c.restore()
    c.save(); c.translate(6, -8); for (let i = 0; i < 7; i++) petalo(c, r, 0.72 + i * 0.16, 74 - i * 6, 16, t, { p: 1.2, q: 0.65, cuello: 0.5, vetas: 7 }); c.restore()
    c.strokeStyle = '#2a2326'; c.lineCap = 'round'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-29, -30); c.quadraticCurveTo(-48, -36, -66, -39); c.stroke(); bola(c, -18, -32, 4, '#1c1618', 0); c.fillStyle = '#fff'; c.beginPath(); c.arc(-19.4, -33.4, 1.2, 0, TAU); c.fill(); c.restore()
    pon(c, 'cosmos', 'rosa', 36, 190, 44); pon(c, 'nomeolvides', 'azul', 166, 192, 44)
  } }
}

export function pintarEstampilla(c, tipo, g, inicial) {
  const E = ARTE[tipo] || ARTE.ramo, r = azar(tipo.length * 53 + 11)
  c.fillStyle = '#fffdf6'; c.fillRect(0, 0, SELLO_W, SELLO_H)
  c.save(); c.beginPath(); c.rect(L, L, A, B); c.clip()
  // La viñeta se pinta aparte para que las sombras no se salgan del marco.
  E.f(c, r, g, inicial)
  const v = tipo === 'paisaje' || tipo === 'estrella', banda = v ? 'rgba(18,28,62,.62)' : 'rgba(255,253,246,.9)'
  c.fillStyle = banda; c.fillRect(L, SELLO_H - L - 25, A, 25)
  c.textAlign = 'center'; c.fillStyle = E.tinta; c.font = '14.5px "Yeseva One", serif'; c.fillText('Correo en flor', 88, SELLO_H - L - 8)
  c.font = '19px "Yeseva One", serif'; c.textAlign = 'right'; c.fillText(E.valor, SELLO_W - L - 8, SELLO_H - L - 6.5)
  c.strokeStyle = v ? rgba('#ffffff', 0.35) : rgba(E.tinta, 0.4); c.lineWidth = 0.8; c.beginPath(); c.moveTo(L, SELLO_H - L - 25); c.lineTo(SELLO_W - L, SELLO_H - L - 25); c.stroke()
  c.strokeStyle = 'rgba(40,24,50,.045)'; c.lineWidth = 0.7; for (let y = L; y < SELLO_H - L; y += 2.6) { c.beginPath(); c.moveTo(L, y); c.lineTo(SELLO_W - L, y); c.stroke() }
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.strokeRect(L + 4, L + 4, A - 8, B - 8); c.restore()
  const marco = tipo === 'paisaje' ? '#1f5a40' : tipo === 'estrella' ? '#26356f' : E.tinta
  c.strokeStyle = marco; c.lineWidth = 1.8; c.strokeRect(L, L, A, B)
  c.save(); c.globalCompositeOperation = 'destination-out'
  const nx = 13, ny = 16; for (let i = 0; i <= nx; i++) for (const y of [0, SELLO_H]) { c.beginPath(); c.arc((i / nx) * SELLO_W, y, 4.7, 0, TAU); c.fill() }
  for (let i = 0; i <= ny; i++) for (const x of [0, SELLO_W]) { c.beginPath(); c.arc(x, (i / ny) * SELLO_H, 4.7, 0, TAU); c.fill() }
  c.restore()
}

/* ---------- sellos de lacre (240 × 240, centro en 0,0) ---------- */

const mancha = r => { const f = [r() * 6, r() * 6, r() * 6], g = [r() * TAU, r() * TAU]; const pts = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * TAU, gota = g.reduce((s, q) => s + 9 * Math.exp(-Math.pow(Math.atan2(Math.sin(a - q), Math.cos(a - q)) / 0.26, 2)), 0), R = 96 + 3.4 * Math.sin(3 * a + f[0]) + 2.6 * Math.sin(5 * a + f[1]) + 1.4 * Math.sin(9 * a + f[2]) + gota; pts.push([Math.cos(a) * R, Math.sin(a) * R]) } return pts }
const luzEn = (c, m, R, a, b = -a) => { const g = c.createLinearGradient(-R * 0.62, -R * 0.78, R * 0.62, R * 0.78); g.addColorStop(0, tono(m, a)); g.addColorStop(0.5, tono(m, (a + b) / 2)); g.addColorStop(1, tono(m, b)); return g }

// Figura en relieve: filo iluminado arriba a la izquierda, sombra abajo a la derecha.
function relieve(c, m, forma, { linea = 0, alto = 2.2 } = {}) {
  const dib = (dx, dy, st) => { c.save(); c.translate(dx, dy); if (linea) { c.strokeStyle = st; c.lineWidth = linea; c.lineCap = 'round'; c.lineJoin = 'round'; forma(c, 1); c.stroke() } else { c.fillStyle = st; forma(c, 0); c.fill() } c.restore() }
  dib(alto * 1.5, alto * 1.9, rgba(tono(m, -0.2), 0.45)); dib(alto * 0.8, alto, tono(m, -0.15)); dib(-alto * 0.55, -alto * 0.7, tono(m, 0.24)); dib(0, 0, luzEn(c, m, 60, 0.13, 0.01))
}

function relieveP(c, m, d, alto = 2.2, linea = 0) {
  const P = new Path2D(d), dib = (dx, dy, st) => { c.save(); c.translate(dx, dy); if (linea) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = linea; c.strokeStyle = st; c.stroke(P) } else { c.fillStyle = st; c.fill(P) } c.restore() }
  dib(alto * 1.5, alto * 1.9, rgba(tono(m, -0.2), 0.45)); dib(alto * 0.8, alto, tono(m, -0.15)); dib(-alto * 0.55, -alto * 0.7, tono(m, 0.24)); dib(0, 0, luzEn(c, m, 60, 0.13, 0.01))
}
const girado = (c, a, f) => { c.save(); c.rotate(a); f(); c.restore() }
const hojita = 'M0 0C-6-5-6-13 0-19C6-13 6-5 0 0Z'
function laurel(c, m, R = 50, hueco = 0.42) {
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 - s * (0.16 + (i / 8) * (Math.PI - 0.16 - hueco)), x = Math.cos(a) * R, y = Math.sin(a) * R; for (const k of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(a + (s > 0 ? 0 : Math.PI) + k * 0.62); c.scale(0.74, 0.74); relieveP(c, m, hojita, 1.6); c.restore() } }
}
const cuentas = (c, m, R, n, q) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; relieve(c, m, x => { x.beginPath(); x.arc(Math.cos(a) * R, Math.sin(a) * R, q, 0, TAU) }, { alto: 0.9 }) } }

const FIGURAS = {
  clásico(c, m, inicial) {
    laurel(c, m)
    if (!inicial) return FIGURAS.floral(c, m, '', 0.66)
    c.font = '58px "Yeseva One", serif'; c.textAlign = 'center'; const q = c.measureText(inicial), y = (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2
    for (const [dx, dy, st] of [[3.2, 4, rgba(tono(m, -0.2), 0.45)], [1.8, 2.2, tono(m, -0.15)], [-1.2, -1.5, tono(m, 0.24)], [0, 0, luzEn(c, m, 40, 0.14, 0.02)]]) { c.fillStyle = st; c.fillText(inicial, dx, y + dy) }
  },
  corazón(c, m) {
    for (let i = 0; i < 28; i++) girado(c, (i / 28) * TAU, () => relieveP(c, m, i % 2 ? 'M0-51L0-59' : 'M0-47L0-59', 0.9, 2.2))
    c.save(); c.translate(0, 5); relieve(c, m, x => corazon(x, 1.08), { alto: 2.8 }); c.save(); corazon(c, 0.8); c.strokeStyle = tono(m, -0.1); c.lineWidth = 1.6; c.stroke(); c.restore()
    c.save(); c.translate(0, -4); c.scale(0.36, 0.36); FIGURAS.floral(c, m, '', 1); c.restore(); c.restore()
  },
  estrella(c, m) {
    for (let i = 0; i < 24; i++) girado(c, (i / 24) * TAU, () => relieveP(c, m, 'M0-54L0-59', 0.9, 2.2))
    c.save(); c.translate(2.4, 3); c.fillStyle = rgba(tono(m, -0.2), 0.5); estrellaDe(c, 8, 52, 17); c.fill(); c.restore()
    girado(c, Math.PI / 4, () => facetas(c, 4, 36, 13, tono(m, 0.1), tono(m, -0.1))); facetas(c, 4, 53, 13, tono(m, 0.24), tono(m, -0.13)); relieve(c, m, x => { x.beginPath(); x.arc(0, 0, 6.5, 0, TAU) }, { alto: 1.2 })
  },
  floral(c, m, _, k = 1) {
    c.save(); c.scale(k, k)
    for (let i = 0; i < 5; i++) girado(c, (i / 5) * TAU + Math.PI / 5, () => { relieveP(c, m, 'M0-26C-15-36-13-52 0-60C13-52 15-36 0-26Z', 1.8); relieveP(c, m, 'M0-32L0-52', 0.7, 1.4) })
    for (const [n, R, q, g] of [[5, 27, 19, 0], [5, 17, 14, 0.63], [3, 8, 9.5, 0.2]]) for (let i = 0; i < n; i++) girado(c, (i / n) * TAU + g, () => relieve(c, m, x => { x.beginPath(); x.ellipse(0, -R, q, q * 0.86, 0, 0, TAU) }, { alto: 1.8 }))
    relieveP(c, m, 'M-5 1C-5-6 5-6 5 0C5 5-1 6-2 2C-2 0 1-1 1 1', 0.9, 2); c.restore()
  },
  real(c, m) {
    c.save(); c.translate(0, -7)
    relieveP(c, m, 'M-31 17C-36 4-40-8-43-17C-34-12-26-10-22-12C-20-20-20-26-21-31C-14-26-7-21-4-20C-2-26-1-32 0-39C1-32 2-26 4-20C7-21 14-26 21-31C20-26 20-20 22-12C26-10 34-12 43-17C40-8 36 4 31 17Z', 2.6)
    relieveP(c, m, 'M-32 22Q0 15 32 22L31 31Q0 24-31 31Z', 1.8); for (const [x, y, q] of [[-43, -20, 4.6], [-21, -35, 4.6], [0, -43, 5.6], [21, -35, 4.6], [43, -20, 4.6]]) relieve(c, m, o => { o.beginPath(); o.arc(x, y, q, 0, TAU) }, { alto: 1.4 })
    relieveP(c, m, 'M0-9L6-1L0 7L-6-1Z', 1.2); for (const s of [-1, 1]) relieve(c, m, o => { o.beginPath(); o.arc(s * 19, 3, 3.6, 0, TAU) }, { alto: 1 }); c.restore()
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { c.save(); c.translate(s * (5 + i * 9), 46 - i * i * 1.15); c.rotate(s * (1.45 - i * 0.16)); c.scale(0.68, 0.68); relieveP(c, m, hojita, 1.4); c.restore() }
  },
  mariposa(c, m) {
    cuentas(c, m, 57, 36, 1.8)
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); relieveP(c, m, 'M3 4C16 4 36 12 32 28C28 42 10 34 3 12Z', 2.2); relieveP(c, m, 'M3 0C8-26 30-46 45-38C54-28 42-2 3 6Z', 2.6); relieveP(c, m, 'M8-4C16-18 28-28 38-29M9 0C20-6 32-12 42-20M8 12C14 16 20 20 25 27', 0.8, 1.7); c.restore(); relieve(c, m, x => { x.beginPath(); x.arc(s * 35, -29, 3.4, 0, TAU) }, { alto: 1 }) }
    relieveP(c, m, 'M0-20C5-14 5 18 0 32C-5 18-5-14 0-20Z', 1.8); relieveP(c, m, 'M0-20C-3-30-8-36-14-38M0-20C3-30 8-36 14-38', 0.9, 2)
  },
  luna(c, m) {
    c.save(); c.translate(-5, 1); relieveP(c, m, 'M16-45A46 46 0 1 0 40 26A37 37 0 1 1 16-45Z', 2.8); c.restore()
    for (const [x, y, k] of [[17, -4, 1], [36, -22, 0.55], [38, 12, 0.45], [16, 27, 0.4]]) { c.save(); c.translate(x, y); c.scale(k, k); relieve(c, m, o => estrellaDe(o, 5, 17, 7.4), { alto: 1.9 }); c.restore() }
    c.save(); c.translate(-31, 8); c.scale(0.26, 0.26); FIGURAS.floral(c, m, '', 1); c.restore()
  }
}

export function pintarLacre(c, estilo, m, inicial) {
  const r = azar(23), M = mancha(r), forma = k => suave(M.map(([x, y]) => [x * k, y * k]))
  c.save(); c.shadowColor = 'rgba(24,10,30,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 7; c.fillStyle = tono(m, -0.16); c.fill(forma(1)); c.restore()
  // Borde redondeado de la cera, capa por capa.
  for (let i = 0; i <= 26; i++) { const t = i / 26, a = 0.2 * Math.cos(t * Math.PI * 0.52); c.fillStyle = luzEn(c, m, 100, a * 1.05 + 0.02, -a * 0.95); c.fill(forma(1 - t * 0.17)) }
  for (let i = 0; i <= 14; i++) { const t = i / 14, a = 0.17 * Math.sin(t * Math.PI); c.fillStyle = luzEn(c, m, 80, -a - 0.02, a * 0.9 + 0.01); c.beginPath(); c.arc(0, 0, 77 - t * 10, 0, TAU); c.fill() }
  const g = c.createRadialGradient(-22, -28, 6, 0, 0, 70); g.addColorStop(0, tono(m, 0.035)); g.addColorStop(1, tono(m, -0.055)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 67.5, 0, TAU); c.fill()
  for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 66; c.fillStyle = r() < 0.5 ? rgba(tono(m, 0.15), 0.1) : rgba(tono(m, -0.2), 0.12); c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 0.6 + r() * 1.8, 0, TAU); c.fill() }
  ;(FIGURAS[estilo] || FIGURAS.clásico)(c, m, inicial)
  // Brillos de la cera.
  c.lineCap = 'round'
  for (const [R, a, b, w, o] of [[87, 3.5, 4.35, 5, 0.34], [88, 3.62, 4.1, 2.2, 0.65], [87, 4.5, 4.62, 3.6, 0.42], [86, 0.5, 1.2, 2.4, 0.16]]) { c.strokeStyle = `rgba(255,255,255,${o})`; c.lineWidth = w; c.beginPath(); c.arc(0, 0, R, a, b); c.stroke() }
}
