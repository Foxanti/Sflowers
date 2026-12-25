import { azar, tono, mezcla, rgba, petalo, TAU } from './pincel.js'
import { sprite } from './flores.js'

// Paisajes de cuento: luz que brilla, neblina, agua con reflejos y flores encendidas por dentro.
// Nombre y color dominante (se usa mientras carga y en los bordes de la pantalla).
export const PAISAJES = {
  loto: ['Laguna de lotos', '#0b3a45'], campo: ['Campo verde', '#2f7a55'], cerezos: ['Cerezos en flor', '#8a4f8f'], lavanda: ['Campo de lavanda', '#5a3f94'], tulipanes: ['Campo de tulipanes', '#2a4f86'],
  girasoles: ['Girasoles al atardecer', '#a8503c'], lago: ['Lago y montañas', '#174a63'], mar: ['Junto al mar', '#14507a'], luciernagas: ['Noche de luciérnagas', '#12304a']
}

// ---------- Luz y atmósfera ----------
const lineal = (c, x0, y0, x1, y1, p) => { const g = c.createLinearGradient(x0, y0, x1, y1); p.forEach((q, i) => g.addColorStop(i / (p.length - 1), q)); return g }
const elipse = (c, x, y, a, b, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fill() }

function luz(c, x, y, R, col, a = 1, ay = 1, modo = 'screen') {
  c.save(); c.globalCompositeOperation = modo; c.translate(x, y); c.scale(1, ay)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.22, rgba(col, a * 0.55)); g.addColorStop(0.5, rgba(col, a * 0.2)); g.addColorStop(0.78, rgba(col, a * 0.05)); g.addColorStop(1, rgba(col, 0))
  c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); c.restore()
}
// Dibuja en pequeño y amplía: así lo lejano queda desenfocado en todos los navegadores.
function lejos(c, W, H, k, f) {
  const o = document.createElement('canvas'); o.width = Math.ceil(W * k); o.height = Math.ceil(H * k)
  const x = o.getContext('2d'); x.scale(k, k); f(x)
  c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(o, 0, 0, o.width / k, o.height / k); c.restore()
}
// Rayo de luz con bordes suaves, de (x0,y0) a (x1,y1).
function rayo(c, x0, y0, x1, y1, a0, a1, col, a) {
  c.save(); c.globalCompositeOperation = 'screen'
  const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.6, rgba(col, a * 0.55)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g
  for (let i = 0; i < 9; i++) { const k = 1 - i * 0.1; c.beginPath(); c.moveTo(x0 - a0 * k, y0); c.lineTo(x0 + a0 * k, y0); c.lineTo(x1 + a1 * k, y1); c.lineTo(x1 - a1 * k, y1); c.fill() }
  c.restore()
}
function neblina(c, r, W, H, y, alto, col, a, n = 9) {
  for (let i = 0; i < n; i++) luz(c, (i + r()) / n * W, y + (r() - 0.5) * alto, H * (0.2 + r() * 0.2), col, a * (0.6 + r() * 0.6), alto / (H * 0.3), 'source-over')
}
function estrellas(c, r, W, H, hasta, n = 200) {
  for (let i = 0; i < (W / H) * n; i++) {
    const x = r() * W, y = Math.pow(r(), 1.3) * hasta, R = H * (0.0006 + Math.pow(r(), 5) * 0.0024)
    c.fillStyle = `rgba(255,250,232,${0.3 + r() * 0.65})`; elipse(c, x, y, R, R); if (R > H * 0.0018) luz(c, x, y, R * 9, '#cfe2ff', 0.55)
  }
}
function luna(c, x, y, R, col = '#fff4d6') {
  luz(c, x, y, R * 9, col, 0.5); luz(c, x, y, R * 3, col, 0.7)
  c.fillStyle = lineal(c, x - R, y - R, x + R, y + R, ['#fffdf2', col, tono(col, -0.12)]); elipse(c, x, y, R, R)
  c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); for (const [a, b, q] of [[-0.35, -0.2, 0.26], [0.22, 0.3, 0.32], [0.35, -0.38, 0.16], [-0.2, 0.52, 0.18]]) luz(c, x + a * R, y + b * R, q * R * 2, '#b89a86', 0.4, 1, 'source-over'); c.restore()
}
function nubes(c, r, W, H, lista, claro, oscuro) {
  lejos(c, W, H, 0.22, x => {
    for (const [X, Y, s] of lista) {
      const n = 40, L = H * s * 1.1
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1) - 0.5, R = L * (0.09 + 0.27 * Math.cos(t * 2.9) * (0.5 + r() * 0.7)), a = W * X + t * L * 2, b = H * Y - R * r() * 0.8
        luz(x, a, b + R * 0.5, R * 1.8, oscuro, 0.42, 0.7, 'source-over'); luz(x, a, b - R * 0.25, R * 1.3, claro, 0.62, 0.75, 'source-over')
      }
    }
  })
}
function luciernagas(c, r, W, H, y0, y1, n, col = '#d8f56a', tam = 1) {
  for (let i = 0; i < Math.max(12, (W / H) * n); i++) {
    const x = r() * W, y = H * (y0 + r() * (y1 - y0)), R = H * (0.007 + Math.pow(r(), 2.5) * 0.02) * tam
    luz(c, x, y, R * 1.5, col, 0.85); c.fillStyle = '#fdffdf'; elipse(c, x, y, R * 0.13, R * 0.13)
  }
}
// Pinceladas que repiten el color de lo que hay debajo: dan el acabado de cuadro pintado.
function pinceladas(c, r, W, H, y1 = 0.5, a = 0.3, n = 2200, tam = 0.02, y0 = 0) {
  const w = 180, h = Math.max(2, Math.round((w * H) / W)), o = document.createElement('canvas'); o.width = w; o.height = h
  const x = o.getContext('2d', { willReadFrequently: true }), k = c.getTransform().a; x.drawImage(c.canvas, 0, 0, W * k, H * k, 0, 0, w, h)
  const d = x.getImageData(0, 0, w, h).data
  lejos(c, W, H, 0.4, c => {
    c.lineCap = 'round'
    for (let i = 0; i < (W / H) * n; i++) {
      const X = r(), Y = y0 + r() * (y1 - y0), p = (Math.min(h - 1, Math.floor(Y * h)) * w + Math.min(w - 1, Math.floor(X * w))) * 4, f = 0.9 + r() * 0.22, L = H * tam * (0.6 + r() * 1.6), g = Math.sin(X * 7) * 0.5 + Math.cos(Y * 9 + X * 3) * 0.6
      c.strokeStyle = `rgba(${Math.min(255, d[p] * f) | 0},${Math.min(255, d[p + 1] * f) | 0},${Math.min(255, d[p + 2] * f) | 0},${a})`; c.lineWidth = L * (0.14 + r() * 0.16)
      c.beginPath(); c.moveTo(X * W, Y * H); c.quadraticCurveTo(X * W + Math.cos(g) * L * 0.5, Y * H + Math.sin(g) * L * 0.5 - L * 0.12, X * W + Math.cos(g) * L, Y * H + Math.sin(g) * L); c.stroke()
    }
  })
}

// ---------- Tierra y plantas ----------
// En pantallas angostas lo que enmarca la escena se achica para no tapar el centro.
const angosto = (W, H) => Math.min(1, 0.25 + (W / H) * 0.95)
function loma(c, r, W, H, y, alto, onda, cols, abajo = 0.3) {
  const f = r() * 6, g2 = r() * 6, h = x => y + alto * (Math.sin((x / H) * onda + f) * 0.65 + Math.sin((x / H) * onda * 2.3 + g2) * 0.3)
  c.fillStyle = lineal(c, 0, y - alto, 0, y + H * abajo, cols); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, h(x)); c.lineTo(W + 8, H); c.fill()
  return h
}
// Copa de árbol a pinceladas; lx, ly dicen de dónde viene la luz.
function copa(c, r, x, y, R, col, borde, lx, ly, n = 170, hoja = 1) {
  c.fillStyle = tono(col, -0.06); elipse(c, x, y, R * 0.86, R * 0.74)
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()), X = Math.cos(a) * d, Y = Math.sin(a) * d, l = Math.max(0, X * lx + Y * ly) * (i / n), q = R * (0.07 + r() * 0.09) * hoja
    c.fillStyle = rgba(mezcla(tono(col, (r() - 0.5) * 0.08), borde, Math.min(0.9, l * 1.15)), 0.85); elipse(c, x + X * R, y + Y * R * 0.88, q, q * 0.6, r() * 3)
  }
}
function arbol(c, r, x, y, s, col, borde, lx = 0, ly = -1, madera = '#1c1a2c', fino = 0) {
  c.strokeStyle = madera; c.lineCap = 'round'
  for (const [dx, dy, w] of [[0, -0.75, 0.085], [-0.2, -0.72, 0.045], [0.22, -0.7, 0.045]]) { c.lineWidth = s * w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * s * 0.1, y - s * 0.4, x + dx * s, y + dy * s); c.stroke() }
  for (const [dx, dy, q] of [[-0.26, -0.66, 0.24], [0.27, -0.64, 0.25], [-0.12, -0.9, 0.27], [0.14, -0.88, 0.26], [0, -0.7, 0.27]]) copa(c, r, x + dx * s, y + dy * s, s * q, col, borde, lx, ly, fino ? 900 : 90, fino ? 0.36 : 1)
}
// Tronco viejo que sale por arriba de la pantalla.
function tronco(c, r, x, y, w, col, borde, lado, incl = 0) {
  const f = r() * 6, I = [], D = [], N = 22
  for (let i = 0; i <= N; i++) { const t = i / N, Y = y * (1 - t) - 10 * t, m = w * (0.42 + 1.25 * Math.pow(1 - t, 9) + 0.2 * t * t), cx = x + w * 0.35 * Math.sin(t * 4 + f) + incl * t; I.push([cx - m * (1 + 0.12 * Math.sin(i * 1.7 + f)), Y]); D.push([cx + m * (1 + 0.12 * Math.sin(i * 2.1 + f)), Y]) }
  c.save(); c.beginPath(); I.forEach(p => c.lineTo(...p)); D.reverse().forEach(p => c.lineTo(...p)); c.closePath()
  c.fillStyle = lado > 0 ? lineal(c, x - w, 0, x + w, 0, [tono(col, -0.05), col, borde]) : lineal(c, x - w, 0, x + w, 0, [borde, col, tono(col, -0.05)]); c.fill(); c.clip()
  for (let i = 0; i < 60; i++) { const X = x + (r() - 0.5) * w * 2 + incl * 0.5, Y = r() * y, L = y * (0.05 + r() * 0.14); c.strokeStyle = r() < 0.7 ? rgba(tono(col, -0.08), 0.5) : rgba(borde, 0.25); c.lineWidth = w * (0.02 + r() * 0.05); c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + w * 0.12 * (r() - 0.5), Y + L / 2, X, Y + L); c.stroke() }
  c.restore()
}
// Musgo que cuelga desde arriba.
function musgo(c, r, x, y, w, L, col, borde, n = 34) {
  c.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), X = x + (t - 0.5) * w, l = L * (0.3 + 0.7 * Math.sin(Math.PI * t)) * (0.45 + r() * 0.65), v = (r() - 0.5) * w * 0.12, q = mezcla(tono(col, (r() - 0.5) * 0.06), borde, r() < 0.2 ? 0.45 : r() * 0.14)
    c.strokeStyle = rgba(q, 0.8); c.lineWidth = w * (0.018 + r() * 0.03); c.beginPath(); c.moveTo(X, y); c.quadraticCurveTo(X + v, y + l * 0.5, X + v * 0.4, y + l * 0.8); c.stroke()
    c.lineWidth *= 0.45; c.beginPath(); c.moveTo(X + v * 0.4, y + l * 0.78); c.lineTo(X + v * 0.2, y + l); c.stroke()
    for (let j = 0; j < 5; j++) { const k = 0.2 + r() * 0.75; c.fillStyle = rgba(q, 0.7); elipse(c, X + v * k + (r() - 0.5) * w * 0.06, y + l * k, w * 0.012, w * 0.045, (r() - 0.5) * 0.9) }
  }
}
// Mata de hojas anchas que salen del suelo, con el borde iluminado.
function mata(c, r, x, y, s, n, col, borde) {
  c.fillStyle = tono(col, -0.09); elipse(c, x, y - s * 0.06, s * 0.72, s * 0.2)
  for (let i = 0; i < n; i++) {
    const f = i / n, a = ((i * 0.618) % 1 - 0.5) * 2.1, L = s * (0.5 + r() * 0.5) * (1.15 - f * 0.6), A = L * (0.27 + r() * 0.1), q = tono(col, f * 0.05 + (r() - 0.5) * 0.05), curva = a * A * 0.5
    c.save(); c.translate(x + a * s * 0.34, y); c.rotate(a * 0.72)
    const P = new Path2D(); P.moveTo(0, 0); P.bezierCurveTo(-A * 0.9, -L * 0.22, -A * 1.15 + curva, -L * 0.66, curva * 1.7, -L); P.bezierCurveTo(A * 1.15 + curva, -L * 0.66, A * 0.9, -L * 0.22, 0, 0)
    c.fillStyle = lineal(c, 0, 0, 0, -L, [tono(q, -0.09), q, mezcla(q, borde, 0.45)]); c.fill(P)
    c.save(); c.clip(P); c.strokeStyle = rgba(borde, 0.2); c.lineWidth = L * 0.008
    for (let j = 2; j < 8; j++) { const Y = -L * j * 0.11, X = curva * 1.7 * (j / 9) ** 2; for (const l of [-1, 1]) { c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + l * A * 0.5, Y - L * 0.05, X + l * A, Y - L * 0.17); c.stroke() } }
    c.fillStyle = 'rgba(0,10,20,.16)'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -L * 0.6, curva * 1.7, -L); c.lineTo(A * 2, -L); c.lineTo(A * 2, 0); c.fill(); c.restore()
    c.strokeStyle = rgba(borde, 0.45); c.lineWidth = L * 0.012; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -L * 0.6, curva * 1.7, -L); c.stroke(); c.lineWidth = L * 0.008; c.stroke(P); c.restore()
  }
}
const suelo = (H, hz, t) => hz + (H - hz) * Math.pow(t, 1.7)
function hierba(c, r, W, H, hz, cols, { n = 1, alto = 1, desde = 0.02, hasta = 1 } = {}) {
  const N = Math.min(5600, Math.round((W / H) * 3200 * n)); c.lineCap = 'round'
  for (let i = 0; i < N; i++) {
    const t = desde + (hasta - desde) * (i / N), y = suelo(H, hz, t) + H * 0.02 * t, x = r() * W, L = H * (0.006 + 0.09 * t * t) * alto * (0.6 + r() * 0.8), v = (r() - 0.45) * L * 0.9
    c.strokeStyle = rgba(tono(cols[Math.floor(r() * cols.length)], (r() - 0.5) * 0.08 - t * 0.04), 0.72); c.lineWidth = H * (0.0008 + 0.0036 * t * t)
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + v * 0.2, y - L * 0.6, x + v, y - L); c.stroke()
  }
}
// Florecitas lejanas que brillan entre la hierba.
function motas(c, r, W, H, hz, cols, n, desde = 0.05, hasta = 0.8) {
  const P = [...Array(Math.round((W / H) * n))].map(() => desde + (hasta - desde) * r()).sort((a, b) => a - b)
  for (const t of P) {
    const x = r() * W, y = suelo(H, hz, t), R = H * (0.0014 + 0.0075 * t * t), q = cols[Math.floor(r() * cols.length)]
    luz(c, x, y, R * 5, q, 0.42)
    if (t < 0.38) { c.fillStyle = q; elipse(c, x, y, R * 1.2, R); continue }
    c.fillStyle = q; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + x; elipse(c, x + Math.cos(a) * R, y + Math.sin(a) * R * 0.75, R * 0.8, R * 0.62, a) }
    c.fillStyle = '#fff3b0'; elipse(c, x, y, R * 0.55, R * 0.45)
  }
}

// Pinta luz o sombra encima de un dibujo sin salirse de su silueta.
function dentro(o, modo, f) {
  const m = document.createElement('canvas'); m.width = o.width; m.height = o.height; m.getContext('2d').drawImage(o, 0, 0)
  const x = o.getContext('2d'); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = modo; f(x); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0); x.restore()
}
// Las flores del catálogo, con sombra de noche en las puntas y el centro encendido.
const memo = new Map()
function encendida(id, col, v, sombra, brillo) {
  const k = [id, col, v, sombra, brillo].join(); let o = memo.get(k)
  if (!o) {
    const n = 260, q = mezcla('#ffffff', sombra, 0.4); o = document.createElement('canvas'); o.width = o.height = n; o.getContext('2d').drawImage(sprite(id, col, v), 0, 0, n, n)
    dentro(o, 'multiply', x => { const g = x.createRadialGradient(n / 2, n * 0.45, n * 0.1, n / 2, n / 2, n * 0.52); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, mezcla('#ffffff', q, 0.25)); g.addColorStop(1, q); x.fillStyle = g; x.fillRect(0, 0, n, n) })
    dentro(o, 'screen', x => luz(x, n / 2, n * 0.47, n * 0.42, brillo, 0.5))
    memo.set(k, o)
  }
  return o
}
// Primer plano: hierba alta y flores encendidas, más tupidas en las esquinas para dejar lucir el ramo.
function cerca(c, r, W, H, lista, { n = 9, tam = 1, tallo = '#123a30', borde = '#4fae7a', sombra = '#2a1650', brillo = '#ffe08a', aura = '#ff9ec2' } = {}) {
  for (let i = 0; i < 170; i++) {
    const lado = i % 2 ? 1 : -1, k = Math.pow(r(), 0.8), x = W / 2 + lado * W * (0.53 - k * 0.36), L = H * (0.06 + (1 - k) * 0.2 * r() + 0.03), v = (r() - 0.5) * L * 0.6
    c.strokeStyle = rgba(mezcla(tallo, borde, r() < 0.25 ? 0.55 : r() * 0.2), 0.9); c.lineWidth = H * (0.002 + r() * 0.004); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, H + 5); c.quadraticCurveTo(x, H - L * 0.6, x + v, H - L); c.stroke()
  }
  const P = []
  for (let i = 0; i < n * 2; i++) { const lado = i % 2 ? 1 : -1, k = Math.pow(r(), 1.3), x = W / 2 + lado * W * (0.51 - k * 0.3), h = H * (0.04 + (1 - k) * 0.18 * r() + 0.02); P.push([x, H - h, 0.7 + r() * 0.6]) }
  P.sort((a, b) => a[1] - b[1]); for (const [x, y, e] of P) luz(c, x, y, Math.min(H * 0.12, W * 0.22) * e * tam * 1.1, aura, 0.24)
  for (const [x, y, e] of P) {
    const [id, col] = lista[Math.floor(r() * lista.length)], s = Math.min(H * 0.12, W * 0.22) * e * tam, b = x + (r() - 0.5) * s * 0.6
    c.strokeStyle = tallo; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (b - x) * 0.2, (y + H) / 2, b, H + 9); c.stroke()
    c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.7); c.scale(1, 0.92); c.drawImage(encendida(id, col, Math.floor(r() * 2), sombra, brillo), -s / 2, -s / 2, s, s); c.restore()
  }
}

// ---------- Agua ----------
function agua(c, r, W, H, y0, y1, cols, lx, claro, n = 260) {
  const alto = Math.round(Math.min(y0, (y1 - y0) * 1.15)), o = document.createElement('canvas'), k = c.getTransform().a; y0 = Math.round(y0)
  o.width = Math.max(1, Math.round(W * 0.4)); o.height = Math.max(1, Math.round(alto * 0.4)); o.getContext('2d').drawImage(c.canvas, 0, (y0 - alto) * k, W * k, alto * k, 0, 0, o.width, o.height)
  c.fillStyle = cols[cols.length - 1]; c.fillRect(0, y0, W, H - y0)
  c.save(); c.translate(0, y0 * 2); c.scale(1, -1); c.drawImage(o, 0, y0 - alto, W, alto); c.restore()
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(cols[0], 0.3)); g.addColorStop(0.45, rgba(cols[1], 0.62)); g.addColorStop(1, rgba(cols[2], 0.96)); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0 + 1)
  for (let i = 0; i < (W / H) * n; i++) {
    const t = Math.pow(r(), 0.8), y = y0 + (y1 - y0) * t, enLuz = r() < 0.55, x = enLuz ? lx + (r() + r() - 1) * H * (0.06 + 0.26 * t) : r() * W, L = H * (0.006 + 0.05 * t) * (0.4 + r())
    c.strokeStyle = r() < (enLuz ? 0.85 : 0.5) ? rgba(claro, (enLuz ? 0.3 : 0.12) + r() * 0.28) : rgba(tono(cols[2], -0.05), 0.4); c.lineWidth = H * (0.0008 + 0.0022 * t); c.lineCap = 'round'
    c.beginPath(); c.moveTo(x - L, y); c.quadraticCurveTo(x, y + L * 0.12 * (r() - 0.3), x + L, y); c.stroke()
  }
}
function nenufar(c, r, x, y, R, col, borde) {
  const a0 = r() * TAU, k = 0.32
  c.save(); c.translate(x, y); c.scale(1, k)
  c.fillStyle = 'rgba(0,10,24,.35)'; elipse(c, R * 0.04, R * 0.2, R * 1.05, R)
  const P = new Path2D(); P.moveTo(0, 0); for (let i = 0; i <= 40; i++) { const a = a0 + 0.17 + (i / 40) * (TAU - 0.34), q = R * (1 + 0.025 * Math.sin(a * 5 + a0)); P.lineTo(Math.cos(a) * q, Math.sin(a) * q) } P.closePath()
  c.save(); c.translate(0, R * 0.1); c.fillStyle = tono(col, -0.1); c.fill(P); c.restore()
  const g = c.createLinearGradient(-R, -R, R * 0.6, R); g.addColorStop(0, mezcla(col, borde, 0.5)); g.addColorStop(0.45, col); g.addColorStop(1, tono(col, -0.08)); c.fillStyle = g; c.fill(P)
  c.save(); c.clip(P); for (let i = 0; i < 15; i++) { const a = a0 + (i / 15) * TAU; c.strokeStyle = rgba(borde, 0.28); c.lineWidth = R * 0.018; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a + 0.08) * R * 0.5, Math.sin(a + 0.08) * R * 0.5, Math.cos(a) * R, Math.sin(a) * R); c.stroke() }
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R; c.fillStyle = rgba(r() < 0.5 ? borde : tono(col, -0.1), 0.12); elipse(c, Math.cos(a) * d, Math.sin(a) * d, R * 0.2, R * 0.07, a) }
  c.restore(); c.strokeStyle = rgba(borde, 0.6); c.lineWidth = R * 0.022; c.stroke(P); c.restore()
}
// Loto visto de lado, con la luz adentro. v = 2 es un capullo.
const LOTO = { rosa: ['#fff0a0', '#ffa878', '#e2508f'], lila: ['#fff2b8', '#f7a6b8', '#a85cc8'], palo: ['#fff6c0', '#ffd0b0', '#f08aa8'] }
function loto(col, v) {
  const k = 'loto' + col + v; let o = memo.get(k)
  if (o) return o
  o = document.createElement('canvas'); o.width = 480; o.height = 400
  const c = o.getContext('2d'), r = azar(v * 17 + col.length * 5 + 3), q = LOTO[col], hondo = q.map(x => tono(x, -0.07)); c.translate(240, 330)
  const fila = (n, abre, L, A, cols, y = 0) => { const O = [...Array(n).keys()].sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2)); for (const i of O) { const t = n > 1 ? i / (n - 1) - 0.5 : 0; c.save(); c.translate(t * A * 0.8, y); petalo(c, r, t * 2 * abre + (r() - 0.5) * 0.07, L * (1 - Math.abs(t) * 0.16) * (0.96 + r() * 0.08), A, cols, { p: 1.2, q: 0.92, cuello: 0.42, sombra: 0.35, corte: 0.42, borde: 2, curva: t * 0.12 }); c.restore() } }
  if (v === 2) { fila(3, 0.32, 210, 92, hondo); fila(1, 0, 200, 96, q, 4) }
  else {
    fila(2, 1.4, 215, 66, hondo, 2); fila(6, 0.94, 262, 84, hondo); fila(5, 0.7, 262, 88, q)
    dentro(o, 'screen', x => luz(x, 240, 230, 190, '#ffd76a', 0.85))
    for (let i = 0; i < 30; i++) { const a = (r() - 0.5) * 1.3, L = 80 + r() * 55; c.strokeStyle = '#ffd34f'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -20); c.lineTo(Math.sin(a) * L, -20 - Math.cos(a) * L); c.stroke(); c.fillStyle = '#fffbd0'; elipse(c, Math.sin(a) * L, -20 - Math.cos(a) * L, 4.5, 4.5) }
    fila(2, 1.36, 190, 78, q, 8); fila(4, 1.02, 158, 84, q, 10); fila(3, 0.5, 118, 88, q, 14)
  }
  dentro(o, 'screen', x => luz(x, 240, 290, 170, '#ffc845', v === 2 ? 0.45 : 0.6, 0.85))
  memo.set(k, o); return o
}
function ponLoto(c, x, y, s, col = 'rosa', v = 0) {
  const o = loto(col, v)
  luz(c, x, y - s * 0.22, s * 0.85, '#ff8f9a', 0.42); luz(c, x, y + s * 0.03, s * 0.7, '#ffb45e', 0.4, 0.26)
  c.drawImage(o, x - s / 2, y - s * 0.69, s, s * 0.833); luz(c, x, y - s * 0.24, s * 0.3, '#fff0a0', 0.4)
}

const ESCENAS = {
  loto(c, r, W, H) {
    const hz = H * 0.46, lx = W * 0.46
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#0a4a58', '#16808a', '#2aa3a6']); c.fillRect(0, 0, W, H); luz(c, lx, H * 0.2, H * 0.62, '#6ff0ea', 0.75)
    lejos(c, W, H, 0.16, x => { for (let i = 0; i < (W / H) * 26; i++) { const X = r() * W; x.strokeStyle = rgba('#15707a', 0.5); x.lineWidth = H * (0.008 + r() * 0.02); x.beginPath(); x.moveTo(X, hz); x.quadraticCurveTo(X + H * 0.03 * (r() - 0.5), hz * 0.5, X + H * 0.08 * (r() - 0.5), 0); x.stroke() } for (let i = 0; i < 10; i++) copa(x, r, (i / 9) * W, hz - H * 0.01, H * 0.09, '#176f74', '#59cfc4', 0, -1, 40) })
    neblina(c, r, W, H, hz * 0.92, H * 0.14, '#8ff5e6', 0.32)
    lejos(c, W, H, 0.4, x => {
      for (const [q, w, i] of [[0.2, 0.026, 0.02], [0.31, 0.017, -0.01], [0.66, 0.018, 0.02], [0.8, 0.028, -0.03]]) tronco(x, r, W * q, hz + H * 0.01, H * w, '#0d4a54', '#2c98a0', q < 0.5 ? 1 : -1, H * i)
      for (let i = 0; i < (W / H) * 16; i++) musgo(x, r, r() * W, -8, H * (0.07 + r() * 0.07), H * (0.12 + r() * 0.2), '#0e4f55', '#3fb5ae', 18)
    })
    neblina(c, r, W, H, hz, H * 0.08, '#7fe8de', 0.3); pinceladas(c, r, W, H, 0.5)
    for (const l of [0, 1]) for (const [d, a] of [[0.3, 0.06], [0.24, 0.09], [0.16, 0.13], [0.08, 0.17], [-0.01, 0.22]]) mata(c, r, W * (l ? 1 - d : d), hz + H * 0.004, H * a * angosto(W, H), 15, '#0b4038', '#4fc09a')
    agua(c, r, W, H, hz, H, ['#1a8f9c', '#0f5f78', '#0a2f4c'], lx, '#9ff2ff', 420)
    
    for (let i = 0; i < (W / H) * 15; i++) { const x = r() * W, k = Math.abs(x / W - 0.5) * 2; musgo(c, r, x, -8, H * (0.08 + r() * 0.08), H * (0.08 + k * 0.34 * (0.6 + r() * 0.5)), '#082f35', '#2f8f84', 26) }
    rayo(c, W * 0.3, -H * 0.02, W * 0.5, H * 0.86, H * 0.014, H * 0.2, '#a98bff', 0.095); luz(c, W * 0.5, H * 0.78, H * 0.3, '#c06cff', 0.42, 0.24)
    const N = []
    for (let i = 0; i < (W / H) * 30; i++) { const t = r(), x = r() * W, k = Math.abs(x / W - 0.46) * 2; if (k > 0.22 + r() * 0.4) N.push([x, H * (0.5 + 0.47 * t), H * (0.018 + 0.095 * t) * (0.7 + r() * 0.5)]) }
    N.push([W * 0.5, H * 0.83, H * 0.14]); N.sort((a, b) => a[1] - b[1]).forEach(([x, y, R], i) => { nenufar(c, r, x, y, R, i % 4 ? '#17574f' : '#3a4a72', i % 3 ? '#5fd0a8' : '#b98cf0'); if (i % 5 === 0) ponLoto(c, x + R * 0.3, y, R * 1.25, i % 2 ? 'rosa' : 'palo', i % 4 === 0 ? 2 : 0) })
    const u = Math.min(1, (W / H) * 1.35), L = [[0.07, 0.6, 0.075, 'rosa', 0], [0.17, 0.585, 0.055, 'palo', 2], [0.93, 0.61, 0.08, 'rosa', 0], [0.83, 0.59, 0.055, 'lila', 0], [0.24, 0.69, 0.08, 'lila', 0], [0.76, 0.71, 0.09, 'rosa', 0], [0.05, 0.75, 0.13, 'rosa', 1], [0.96, 0.78, 0.15, 'palo', 0], [0.88, 0.86, 0.09, 'rosa', 2], [0.16, 0.95, 0.27, 'rosa', 0], [0.83, 0.99, 0.23, 'rosa', 1]]
    for (const [x, y, s, q, v] of L) { nenufar(c, r, W * x + H * s * 0.2, H * (y + s * 0.06), H * s * 0.75 * u, '#14504b', '#5fd0a8'); ponLoto(c, W * x, H * y, H * s * u, q, v) }
    luciernagas(c, r, W, H, 0.04, 0.6, 46)
  },
  campo(c, r, W, H) {
    const hz = H * 0.52, lx = W * 0.34
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#0f5f78', '#2f9c98', '#93d8a0', '#fdf0a8']); c.fillRect(0, 0, W, H); luz(c, lx, hz * 0.86, H * 0.75, '#fff3a6', 0.95)
    nubes(c, r, W, H, [[0.75, 0.16, 0.2], [0.12, 0.2, 0.15], [0.5, 0.3, 0.1]], '#fff3c4', '#3f9aa0')
    pinceladas(c, r, W, H, 0.62)
    for (let i = 0; i < 5; i++) rayo(c, lx, hz * 0.8, lx + (i - 2) * H * 0.34, -H * 0.05, H * 0.01, H * 0.07, '#fff6c0', 0.03)
    loma(c, r, W, H, H * 0.44, H * 0.05, 4, ['#6fc0a4', '#a6dca0'], 0.1); neblina(c, r, W, H, H * 0.47, H * 0.06, '#fff6c8', 0.4); loma(c, r, W, H, H * 0.485, H * 0.035, 4, ['#3f9a74', '#7cc47c'], 0.1); neblina(c, r, W, H, H * 0.505, H * 0.04, '#fdf6b8', 0.34)
    const h = loma(c, r, W, H, H * 0.53, H * 0.028, 3.2, ['#4fa85c', '#1f7048', '#0e4a3a'], 0.48)
    for (const [x, s] of [[0.2, 0.09], [0.27, 0.06], [0.62, 0.07], [0.7, 0.1], [0.55, 0.045]]) arbol(c, r, W * x, h(W * x) + H * 0.01, H * s, '#1d6a4e', '#d6ee86', x < 0.34 ? 0.8 : -0.8, -0.5)
    hierba(c, r, W, H, H * 0.55, ['#4fb060', '#7ccf68', '#2f8a54', '#a9dd70', '#1f6f4a']); luz(c, lx, H * 0.6, H * 0.6, '#f4f59a', 0.55, 0.3)
    motas(c, r, W, H, H * 0.57, ['#ffffff', '#fff2a8', '#ffb0cc', '#bdf0ff'], 170)
    arbol(c, r, -H * 0.02, H * 0.66, H * 0.62 * angosto(W, H), '#0d4438', '#a6dc6a', 0.75, 0.3, '#12302c', 1); arbol(c, r, W + H * 0.03, H * 0.67, H * 0.52 * angosto(W, H), '#0d4438', '#8fd068', -0.75, 0.25, '#12302c', 1)
    hierba(c, r, W, H, H * 0.6, ['#1f7048', '#2f8a4c', '#17583f'], { n: 0.3, desde: 0.75 })
    cerca(c, r, W, H, [['margarita', 'blanco'], ['margarita', 'blanco'], ['amapola', 'coral'], ['cosmos', 'rosa'], ['nomeolvides', 'celeste']], { sombra: '#0f4a4a', aura: '#fff0a0', borde: '#8fdc6a' }); luciernagas(c, r, W, H, 0.4, 0.95, 30, '#fff59a')
  },
  cerezos(c, r, W, H) {
    const hz = H * 0.5, lx = W * 0.6
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#2b2466', '#6a3f94', '#cf6fa6', '#ffc0b0']); c.fillRect(0, 0, W, H)
    nubes(c, r, W, H, [[0.25, 0.27, 0.16], [0.92, 0.33, 0.16]], '#ffc4d4', '#7f4f9c')
    pinceladas(c, r, W, H, 0.52); estrellas(c, r, W, H, hz * 0.6, 130); luna(c, lx, H * 0.2, H * 0.075, '#ffe9d6')
    loma(c, r, W, H, H * 0.44, H * 0.06, 4, ['#7a559f', '#c983b0'], 0.1); neblina(c, r, W, H, H * 0.48, H * 0.07, '#ffd6dc', 0.42)
    const h = loma(c, r, W, H, hz, H * 0.012, 3, ['#7a4a86', '#4a3570'], 0.06)
    for (const [x, s] of [[0.03, 0.2], [0.14, 0.16], [0.25, 0.12], [0.35, 0.08], [0.72, 0.09], [0.82, 0.14], [0.95, 0.2], [0.47, 0.055]]) arbol(c, r, W * x, h(W * x) + H * 0.008, H * s, '#b0568f', '#ffd0dc', x < 0.6 ? 0.8 : -0.7, -0.6, '#3a2348')
    agua(c, r, W, H, hz + H * 0.008, H * 0.86, ['#a85a98', '#5a3f8c', '#2c2660'], lx, '#ffe0e4', 400)
    for (let i = 0; i < (W / H) * 170; i++) { const t = r(), x = r() * W, R = H * (0.0015 + 0.005 * t); c.fillStyle = rgba(r() < 0.6 ? '#ffb8d0' : '#ffe4ea', 0.85); elipse(c, x, H * (0.52 + 0.33 * t), R * 1.5, R * 0.6, r()) }
    for (const l of [-1, 1]) { c.fillStyle = lineal(c, 0, H * 0.7, 0, H, ['#4a3a78', '#231f4c']); c.beginPath(); c.moveTo(l < 0 ? -5 : W + 5, H * 0.7); c.quadraticCurveTo(W / 2 + l * W * 0.3, H * 0.74, W / 2 - l * W * 0.05, H + 5); c.lineTo(l < 0 ? -5 : W + 5, H + 5); c.fill() }
    hierba(c, r, W, H, H * 0.6, ['#4d4488', '#6a5aa4', '#3a3470', '#8f6fb4'], { n: 0.4, desde: 0.72 })
    const s = Math.min(H * 0.32, W * 0.46)
    for (const l of [-1, 1]) {
      c.save(); c.translate(l < 0 ? 0 : W, 0); c.scale(-l, 1); c.strokeStyle = '#2f1c3c'; c.lineCap = 'round'
      for (const [x, y, w] of [[1.5, 0.34, 0.075], [0.72, 1.3, 0.06], [1.05, 0.85, 0.035]]) { c.lineWidth = s * w; c.beginPath(); c.moveTo(-9, s * 0.08); c.quadraticCurveTo(s * x * 0.6, s * y * 0.15, s * x, s * y); c.stroke() }
      for (let i = 0; i < 20; i++) { const t = r(), o = i % 3, x = o === 0 ? t * 0.76 : o === 1 ? t * 1.55 : t * 1.08, y = o === 0 ? 0.08 + t * 1.25 : o === 1 ? 0.07 + t * 0.29 : 0.08 + t * 0.8, q = s * 0.66; luz(c, x * s, y * s, q * 0.5, '#ff9cc4', 0.3); c.save(); c.translate(x * s, y * s); c.rotate((o ? 1.9 : 2.7) + (r() - 0.5) * 0.9); c.drawImage(encendida('cerezo', i % 3 ? 'palo' : 'rosa', i % 3, '#6a2f80', '#ffe6d8'), -q / 2, -q / 2, q, q); c.restore() }
      c.restore()
    }
    cerca(c, r, W, H, [['cosmos', 'palo'], ['peonia', 'palo'], ['ranunculo', 'palo'], ['anemona', 'blanco']], { n: 6, tallo: '#2a2458', borde: '#9a7fd0', sombra: '#4a2170' })
    for (let i = 0; i < (W / H) * 80; i++) { c.save(); c.translate(r() * W, r() * H); c.rotate(r() * 6); c.fillStyle = rgba(r() < 0.5 ? '#ffb4cf' : '#ffe6ec', 0.9); const q = H * (0.003 + r() * 0.007); elipse(c, 0, 0, q, q * 0.55); c.restore() }
    luciernagas(c, r, W, H, 0.3, 0.9, 20, '#ffdca0')
  },
  lavanda(c, r, W, H) {
    const hz = H * 0.48, fx = W * 0.58
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#1f2468', '#5a3fa4', '#b768bd', '#ffb59a']); c.fillRect(0, 0, W, H); luz(c, fx, hz, H * 0.7, '#ffcf9c', 0.85)
    nubes(c, r, W, H, [[0.16, 0.22, 0.17], [0.9, 0.26, 0.18]], '#ffb8c4', '#5a3f9c')
    pinceladas(c, r, W, H, 0.5); estrellas(c, r, W, H, hz * 0.7, 170); luna(c, fx, hz * 0.62, H * 0.058, '#ffe8bd')
    loma(c, r, W, H, H * 0.43, H * 0.05, 4, ['#5f479f', '#b070b4'], 0.1); neblina(c, r, W, H, H * 0.46, H * 0.05, '#ffd0c4', 0.4); const h = loma(c, r, W, H, H * 0.478, H * 0.014, 3, ['#43306f', '#2b2052'], 0.1)
    for (const [x, s] of [[0.06, 0.13], [0.14, 0.09], [0.9, 0.12], [0.97, 0.15], [0.8, 0.06]]) arbol(c, r, W * x, h(W * x) + H * 0.01, H * s, '#33285e', '#e08fb8', x < 0.5 ? 0.8 : -0.8, -0.3)
    c.fillStyle = lineal(c, 0, hz, 0, H, ['#4a2f74', '#1d1640']); c.fillRect(0, H * 0.495, W, H)
    const F = 26 * Math.max(1, W / H)
    for (let k = -F; k <= F; k++) {
      const x0 = fx + k * H * 0.034, x1 = fx + k * H * 0.3
      if (Math.max(x0, x1) < -H * 0.2 || Math.min(x0, x1) > W + H * 0.2) continue
      for (let j = 0; j < 84; j++) {
        const t = j / 84, p = Math.pow(t, 1.7), y = H * 0.495 + H * 0.52 * p, x = x0 + (x1 - x0) * p, R = H * (0.008 + 0.075 * p)
        if (x < -R * 2 || x > W + R * 2) continue
        if (j % 3 === 0) { c.fillStyle = rgba('#1f2a48', 0.8); elipse(c, x, y + R * 0.5, R * 1.25, R * 0.6) }
        const cl = Math.max(0, 1 - Math.hypot((x - fx) / H, (y - hz) / H) * 1.7)
        for (let i = 0; i < 8; i++) { const X = x + (r() - 0.5) * R * 2.2, Y = y - r() * R * 0.7; c.fillStyle = rgba(mezcla(['#5b3bb0', '#7f58d0', '#a883ee', '#46308f', '#c9a4ff'][Math.floor(r() * 5)], '#ffc0c8', cl * r()), 0.92); elipse(c, X, Y, R * 0.085 + 0.4, R * 0.32 + 0.5, (X - x) / (R * 5)) }
      }
    }
    luz(c, fx, H * 0.55, H * 0.7, '#ffb8c0', 0.42, 0.4); neblina(c, r, W, H, H * 0.52, H * 0.05, '#ffcfd4', 0.26)
    cerca(c, r, W, H, [['lavanda', 'lila'], ['lavanda', 'morado']], { n: 9, tam: 1.65, tallo: '#231a4a', borde: '#8f6fd8', sombra: '#2a1a68', brillo: '#ffd8f0', aura: '#b68cff' }); luciernagas(c, r, W, H, 0.35, 0.95, 36, '#ffe79a')
  },
  tulipanes(c, r, W, H) {
    const hz = H * 0.5, lx = W * 0.3
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#0f2358', '#24569a', '#5fa0c4', '#ffd2a4']); c.fillRect(0, 0, W, H); luz(c, lx, hz, H * 0.6, '#ffcf96', 0.8)
    nubes(c, r, W, H, [[0.58, 0.22, 0.17], [0.05, 0.33, 0.14]], '#f7c4b8', '#34609c')
    pinceladas(c, r, W, H, 0.44); estrellas(c, r, W, H, hz * 0.7, 170); luna(c, W * 0.22, H * 0.15, H * 0.045)
    loma(c, r, W, H, H * 0.49, H * 0.008, 9, ['#2f6480', '#2a5a70'], 0.1); for (let i = 0; i < (W / H) * 20; i++) copa(c, r, r() * W, H * 0.495, H * (0.014 + r() * 0.014), '#1d4a62', '#f0b890', -0.5, -0.6, 24); neblina(c, r, W, H, H * 0.5, H * 0.04, '#ffdcb8', 0.4)
    const mx = W * 0.85, m = H * 0.24, my = H * 0.515
    c.fillStyle = lineal(c, mx - m * 0.16, 0, mx + m * 0.16, 0, ['#8f5a5a', '#46324f', '#2a2342']); c.beginPath(); c.moveTo(mx - m * 0.16, my); c.lineTo(mx - m * 0.09, my - m * 0.62); c.lineTo(mx + m * 0.09, my - m * 0.62); c.lineTo(mx + m * 0.16, my); c.fill(); c.fillStyle = '#231d38'; c.beginPath(); c.ellipse(mx, my - m * 0.62, m * 0.115, m * 0.13, 0, Math.PI, TAU); c.fill()
    for (const [a, b, w, q] of [[-0.028, 0.14, 0.056, 0.14], [-0.024, 0.32, 0.048, 0.06], [-0.022, 0.5, 0.044, 0.055]]) { c.fillStyle = '#ffd77a'; c.fillRect(mx + m * a, my - m * b, m * w, m * q); luz(c, mx, my - m * b + m * q / 2, m * 0.24, '#ffb84a', 0.8) }
    for (let i = 0; i < 4; i++) { c.save(); c.translate(mx, my - m * 0.66); c.rotate(0.5 + (i * TAU) / 4); c.fillStyle = 'rgba(255,226,198,.72)'; c.fillRect(m * 0.012, -m * 0.52, m * 0.1, m * 0.44); c.strokeStyle = '#231d38'; c.lineWidth = m * 0.018; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -m * 0.53); for (let j = 0; j < 6; j++) { c.moveTo(0, -m * (0.1 + j * 0.08)); c.lineTo(m * 0.11, -m * (0.1 + j * 0.08)) } c.stroke(); c.restore() }
    c.fillStyle = lineal(c, 0, H * 0.51, 0, H, ['#2a6a5c', '#0e3440']); c.fillRect(0, H * 0.512, W, H)
    const cols = ['#f0405e', '#ffc93f', '#ff86b4', '#fff0e4', '#ff8a3c', '#b069e0'], fx = W * 0.4, F = Math.ceil(14 * Math.max(1, W / H))
    for (let j = 0; j < 74; j++) {
      const t = j / 74, p = Math.pow(t, 1.75), y = H * 0.518 + H * 0.49 * p, R = H * (0.0028 + 0.02 * p), paso = H * (0.05 + 0.4 * p)
      for (let k = -F; k < F; k++) {
        const xa = fx + k * paso, xb = xa + paso * 0.8; if (xb < 0 || xa > W) continue
        const q = cols[((k % 6) + 6) % 6], n = Math.min(26, Math.ceil((xb - xa) / (R * 1.45)))
        for (let i = 0; i < n; i++) {
          const x = xa + ((i + 0.5 + (r() - 0.5) * 0.7) / n) * (xb - xa), Y = y + (r() - 0.5) * R
          if (x < -R || x > W + R) continue
          c.strokeStyle = '#17504a'; c.lineWidth = R * 0.24; c.beginPath(); c.moveTo(x, Y); c.lineTo(x, Y + R * 2.4); c.stroke()
          c.fillStyle = mezcla(tono(q, -0.12 + r() * 0.06), '#3a2a7c', 0.24); elipse(c, x, Y, R * 0.62, R); c.fillStyle = tono(q, 0.02); elipse(c, x - R * 0.12, Y + R * 0.12, R * 0.36, R * 0.8); c.fillStyle = rgba('#fff0a8', 0.75); elipse(c, x - R * 0.05, Y + R * 0.4, R * 0.18, R * 0.36)
        }
      }
    }
    luz(c, lx, H * 0.54, H * 0.7, '#ffcf9a', 0.4, 0.3); c.fillStyle = lineal(c, 0, H * 0.7, 0, H, ['rgba(12,24,70,0)', 'rgba(12,24,70,.5)']); c.fillRect(0, H * 0.7, W, H * 0.3)
    cerca(c, r, W, H, [['tulipan', 'rojo'], ['tulipan', 'amarillo'], ['tulipan', 'rosa'], ['tulipan', 'blanco']], { n: 8, tam: 1.3, tallo: '#0f3a3c', borde: '#4fa88a', sombra: '#2a1f6a', aura: '#ffa87a' }); luciernagas(c, r, W, H, 0.4, 0.92, 28, '#ffe48a')
  },
  girasoles(c, r, W, H) {
    const hz = H * 0.5, sx = W * 0.32
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#3a1f5c', '#a03a62', '#f07a4a', '#ffd676']); c.fillRect(0, 0, W, H); luz(c, sx, hz * 0.86, H * 0.8, '#ffe08a', 1); luz(c, sx, hz * 0.86, H * 0.2, '#fffbe0', 1); c.fillStyle = '#fffbe2'; elipse(c, sx, hz * 0.86, H * 0.05, H * 0.05)
    nubes(c, r, W, H, [[0.78, 0.17, 0.2], [0.1, 0.14, 0.14], [0.56, 0.31, 0.1]], '#ffb070', '#7a2f62')
    pinceladas(c, r, W, H, 0.52); estrellas(c, r, W, H, hz * 0.4, 80)
    for (let i = 0; i < 6; i++) rayo(c, sx, hz * 0.86, sx + (i - 2.5) * H * 0.36, -H * 0.05, H * 0.01, H * 0.06, '#ffe8a8', 0.026)
    loma(c, r, W, H, H * 0.455, H * 0.045, 4, ['#a0486a', '#e88a5c'], 0.1); neblina(c, r, W, H, H * 0.485, H * 0.05, '#ffdf9a', 0.45); const h = loma(c, r, W, H, H * 0.5, H * 0.016, 3, ['#6a3a50', '#4a2f3c'], 0.1)
    for (const [x, s] of [[0.92, 0.17], [0.82, 0.1], [0.04, 0.13], [0.99, 0.2]]) arbol(c, r, W * x, h(W * x) + H * 0.01, H * s, '#4f2a44', '#ffb45e', x < 0.5 ? 0.8 : -0.8, -0.1, '#2c1830')
    c.fillStyle = lineal(c, 0, H * 0.52, 0, H, ['#7a5a2c', '#1f2a1c']); c.fillRect(0, H * 0.52, W, H); hierba(c, r, W, H, H * 0.515, ['#8a7a30', '#5f5f28', '#3f4a24', '#a88f3a'], { n: 0.6 })
    for (let j = 0; j < 15; j++) {
      const p = Math.pow(j / 14, 1.7), y = H * 0.525 + H * 0.46 * p, s = H * (0.02 + 0.13 * p), n = Math.ceil(W / (s * 0.92)) + 1
      for (let i = 0; i < n; i++) {
        const x = (i + (j % 2) * 0.5 + (r() - 0.5) * 0.35) * s * 0.92, Y = y + (r() - 0.5) * s * 0.35
        c.strokeStyle = '#2f3f20'; c.lineWidth = s * 0.06; c.beginPath(); c.moveTo(x, Y); c.lineTo(x, Y + s); c.stroke()
        c.fillStyle = i % 2 ? '#3a4f24' : '#4a5f2a'; elipse(c, x + s * 0.24, Y + s * 0.55, s * 0.26, s * 0.12, -0.5); elipse(c, x - s * 0.24, Y + s * 0.6, s * 0.26, s * 0.12, 0.5)
        if (j > 8) luz(c, x, Y, s * 0.8, '#ffae3a', 0.24)
        c.save(); c.translate(x, Y); c.rotate(r() * 6); c.drawImage(encendida('girasol', 'amarillo', i % 2, '#d0502a', '#ffc04a'), -s / 2, -s / 2, s, s); c.restore()
      }
    }
    luz(c, sx, H * 0.56, H * 0.8, '#ffd27a', 0.6, 0.35); c.fillStyle = lineal(c, 0, H * 0.68, 0, H, ['rgba(50,16,52,0)', 'rgba(50,16,52,.45)']); c.fillRect(0, H * 0.68, W, H * 0.32); luciernagas(c, r, W, H, 0.4, 0.98, 40, '#ffd76a')
  },
  lago(c, r, W, H) {
    const hz = H * 0.5, T = Math.max(W, H * 0.8)
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#0a1740', '#14407a', '#2f8fa0', '#a8ecd0']); c.fillRect(0, 0, W, H)
    lejos(c, W, H, 0.2, x => { // aurora
      x.globalCompositeOperation = 'lighter'
      for (const [y, a, f, q, q2] of [[0.27, 0.05, 1, '#4dffb8', '#6a7cff'], [0.2, 0.06, 3.4, '#5af0e0', '#c46cff'], [0.33, 0.035, 5, '#8dffb0', '#3fb8ff']]) for (let X = -10; X < W + 10; X += 4) {
        const u = X / H, b = H * (y + a * Math.sin(u * 4 + f) + a * 0.4 * Math.sin(u * 9 + f * 2)), L = H * (0.13 + 0.09 * Math.sin(u * 13 + f) * Math.sin(u * 5)), g = x.createLinearGradient(0, b + H * 0.02, 0, b - L)
        g.addColorStop(0, rgba(q, 0)); g.addColorStop(0.16, rgba(q, 0.4)); g.addColorStop(0.5, rgba(q2, 0.2)); g.addColorStop(1, rgba(q2, 0)); x.fillStyle = g; x.fillRect(X, b - L, 5, L + H * 0.02)
      }
    })
    pinceladas(c, r, W, H, 0.5); estrellas(c, r, W, H, hz * 0.85, 260)
    const monte = (cx, alto, an, col) => {
      const izq = [], der = [], y0 = hz + 2
      for (let i = 0; i <= 9; i++) { const t = i / 9, m = t > 0 && t < 1 ? an * 0.1 : 0; izq.push([cx - an * t + (r() - 0.5) * m, y0 - alto * (1 - t)]); der.push([cx + an * t + (r() - 0.5) * m, y0 - alto * (1 - t)]) }
      const cara = (L, q) => { c.fillStyle = lineal(c, 0, y0 - alto, 0, y0, q); c.beginPath(); c.moveTo(...L[0]); L.forEach(p => c.lineTo(...p)); c.lineTo(cx + an * 0.12, y0); c.closePath(); c.fill() }
      cara(izq, [tono(col, 0.12), col, mezcla(col, '#8fe0d0', 0.4)]); cara(der, [tono(col, -0.02), tono(col, -0.08), mezcla(col, '#6fc0c4', 0.3)])
      const nieve = (L, q) => { c.fillStyle = q; c.beginPath(); c.moveTo(...L[0]); c.lineTo(...L[1]); c.lineTo(...L[2]); c.lineTo(...L[3]); for (let i = 1; i < 6; i++) c.lineTo(L[3][0] + (cx + an * 0.04 - L[3][0]) * (i / 6), L[3][1] + (i % 2 ? -alto * 0.1 : alto * 0.05)); c.lineTo(cx + an * 0.04, L[2][1]); c.closePath(); c.fill() }
      nieve(der, '#6f9cc4'); nieve(izq, '#d8fff0')
    }
    monte(W * 0.5 - T * 0.36, H * 0.25, T * 0.28, '#2f5a8c'); monte(W * 0.5 + T * 0.4, H * 0.29, T * 0.3, '#2c5688'); neblina(c, r, W, H, H * 0.43, H * 0.06, '#8fe8d8', 0.3); monte(W * 0.5 + T * 0.08, H * 0.34, T * 0.34, '#24487c'); neblina(c, r, W, H, H * 0.475, H * 0.05, '#a8f0dc', 0.42)
    for (const [y, q, a] of [[0.495, '#1f5f70', 0.035], [0.505, '#0e3648', 0.055]]) for (let i = 0; i < (W / H) * 80; i++) { const x = r() * W, s = H * a * (0.6 + r() * 0.8); c.fillStyle = tono(q, (r() - 0.5) * 0.05); c.beginPath(); c.moveTo(x, H * y - s); c.lineTo(x + s * 0.24, H * y + 3); c.lineTo(x - s * 0.24, H * y + 3); c.fill() }
    agua(c, r, W, H, H * 0.506, H * 0.82, ['#2a8f98', '#175a7c', '#0c2f55'], W * 0.5, '#c0ffe8', 420)
    loma(c, r, W, H, H * 0.78, H * 0.03, 3, ['#1d6a5c', '#0d3f44', '#07252f'], 0.22); hierba(c, r, W, H, H * 0.62, ['#2a8068', '#3fa07a', '#1a5a54', '#5fc090'], { n: 0.55, desde: 0.6 }); motas(c, r, W, H, H * 0.68, ['#ffffff', '#c9a8ff', '#ffe58a', '#9fd8ff'], 80, 0.55, 0.9)
    cerca(c, r, W, H, [['delfinio', 'azul'], ['margarita', 'blanco'], ['cosmos', 'fucsia'], ['delfinio', 'lila']], { n: 9, tam: 1.1, sombra: '#152a6a', aura: '#8fd8ff', brillo: '#fff0b0' }); luciernagas(c, r, W, H, 0.5, 0.95, 24, '#c8ffa0')
  },
  mar(c, r, W, H) {
    const hz = H * 0.42, lx = W * 0.62
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#111a4f', '#3a3f92', '#a45fa4', '#ffb08c']); c.fillRect(0, 0, W, H); luz(c, lx, hz, H * 0.6, '#ffc49a', 0.7)
    nubes(c, r, W, H, [[0.16, 0.25, 0.17], [0.95, 0.3, 0.15]], '#ffb0b4', '#4a3f92')
    pinceladas(c, r, W, H, 0.42); estrellas(c, r, W, H, hz * 0.8, 200); luna(c, lx, H * 0.21, H * 0.07, '#fff0cf')
    c.fillStyle = '#2a2f6c'; c.beginPath(); c.moveTo(0, hz + 2); for (let x = 0; x <= W * 0.42; x += 6) c.lineTo(x, hz - H * 0.055 * Math.pow(Math.sin((x / (W * 0.42)) * Math.PI), 0.8) * (0.8 + 0.2 * Math.sin(x / H * 22))); c.lineTo(W * 0.42, hz + 2); c.fill()
    agua(c, r, W, H, hz, H * 0.76, ['#7a62a8', '#1f6a9c', '#12a0ac'], lx, '#ffe9c4', 620)
    const v = H * 0.085; c.save(); c.translate(W * 0.24, hz + H * 0.03); luz(c, 0, -v * 0.2, v * 1.6, '#ffc060', 0.6); c.fillStyle = '#ffe6c8'; c.beginPath(); c.moveTo(0, -v * 1.15); c.quadraticCurveTo(v * 0.62, -v * 0.6, v * 0.5, -v * 0.12); c.lineTo(0, -v * 0.12); c.fill(); c.fillStyle = '#f0a0a8'; c.beginPath(); c.moveTo(-v * 0.05, -v); c.quadraticCurveTo(-v * 0.4, -v * 0.5, -v * 0.38, -v * 0.12); c.lineTo(-v * 0.05, -v * 0.12); c.fill(); c.fillStyle = '#3a2148'; c.beginPath(); c.moveTo(-v * 0.5, -v * 0.07); c.lineTo(v * 0.6, -v * 0.07); c.lineTo(v * 0.4, v * 0.12); c.lineTo(-v * 0.35, v * 0.12); c.fill(); luz(c, v * 0.5, -v * 0.16, v * 0.35, '#ffd060', 1); c.restore()
    const orilla = (dy, col, f) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, H * (0.7 + dy) + H * 0.016 * Math.sin((x / H) * 5 + f) + H * 0.006 * Math.sin((x / H) * 13 + f)); c.lineTo(W + 8, H); c.fill() }
    for (const [d, f] of [[-0.09, 2.2], [-0.045, 3.4]]) { for (let x = 0; x < W; x += H * 0.012) luz(c, x, H * (0.7 + d) + H * 0.014 * Math.sin((x / H) * 6 + f), H * 0.022, '#6ffff0', 0.4 + 0.3 * Math.sin(x / H * 9 + f), 0.4) }
    orilla(-0.02, 'rgba(110,255,240,.3)', 1); orilla(-0.008, 'rgba(190,255,248,.6)', 1.05); orilla(0, '#e8fffb', 1.1); orilla(0.012, '#6f5a86', 1.1)
    c.save(); c.beginPath(); c.rect(0, H * 0.7, W, H * 0.3); c.clip(); orilla(0.03, lineal(c, 0, H * 0.72, 0, H, ['#b48a94', '#7a5a7c', '#3a2c58']), 1.2); c.restore()
    for (let i = 0; i < (W / H) * 900; i++) { c.fillStyle = r() < 0.5 ? 'rgba(50,30,80,.35)' : 'rgba(255,226,206,.4)'; c.fillRect(r() * W, H * (0.755 + r() * 0.245), H * 0.0022, H * 0.0018) }
    for (let i = 0; i < (W / H) * 60; i++) luz(c, r() * W, H * (0.725 + r() * 0.09), H * 0.01, '#6ffff0', 0.7)
    for (const [x, y, s, d] of [[-0.02, 0.86, 0.72, 1], [1.02, 0.88, 0.62, -1]]) { // palmeras
      const X = W * x, Y = H * y, L = H * s, tx = X + d * Math.min(L * 0.3, W * 0.2), ty = Y - L; c.strokeStyle = '#1c1838'; c.lineCap = 'round'; for (let i = 0; i < 20; i++) { const t = i / 20, q = u => [X + (tx - X) * Math.pow(u, 1.7), Y + (ty - Y) * u]; c.lineWidth = L * (0.045 - 0.022 * t); c.beginPath(); c.moveTo(...q(t)); c.lineTo(...q(t + 0.045)); c.stroke() }
      for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.28 + i * 0.17), R = L * (0.3 + r() * 0.08); let px = tx, py = ty; for (let j = 1; j <= 20; j++) { const t = j / 20, nx = tx + Math.cos(a) * R * t, ny = ty + Math.sin(a) * R * t + R * 0.75 * t * t; c.strokeStyle = '#1c1f44'; c.lineWidth = L * 0.008; c.beginPath(); c.moveTo(px, py); c.lineTo(nx, ny); c.stroke(); const h = R * 0.3 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)); for (const l of [-1, 1]) { c.strokeStyle = l * d > 0 ? '#5a4f8c' : '#1f2248'; c.lineWidth = L * 0.007; c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx + l * h * 0.35 + Math.cos(a) * h * 0.4, ny + h * 0.85); c.stroke() } px = nx; py = ny } }
    }
    cerca(c, r, W, H, [['hibisco', 'coral'], ['hibisco', 'fucsia'], ['cosmos', 'blanco'], ['hibisco', 'coral']], { n: 6, tam: 1.1, tallo: '#231f48', borde: '#7f6fc0', sombra: '#4a1a6a', aura: '#ff9a8a' }); luciernagas(c, r, W, H, 0.45, 0.95, 20, '#ffe69a')
  },
  luciernagas(c, r, W, H) {
    const hz = H * 0.54, lx = W * 0.54
    c.fillStyle = lineal(c, 0, 0, 0, hz, ['#0a1838', '#17406e', '#2f7f94']); c.fillRect(0, 0, W, H); luz(c, lx, H * 0.4, H * 0.6, '#7fe0e0', 0.6)
    pinceladas(c, r, W, H, 0.56); estrellas(c, r, W, H, hz * 0.6, 150); luna(c, lx, H * 0.17, H * 0.06, '#e8f6ff')
    lejos(c, W, H, 0.18, x => { for (let i = 0; i < (W / H) * 30; i++) { const X = r() * W; if (Math.abs(X - lx) < H * 0.09) continue; x.strokeStyle = rgba('#1c5a78', 0.55); x.lineWidth = H * (0.008 + r() * 0.016); x.beginPath(); x.moveTo(X, hz); x.lineTo(X + H * 0.04 * (r() - 0.5), 0); x.stroke() } })
    neblina(c, r, W, H, hz * 0.9, H * 0.16, '#8fe8e4', 0.34)
    lejos(c, W, H, 0.45, x => { for (const [q, w, i] of [[0.12, 0.03, 0.02], [0.24, 0.022, -0.02], [0.33, 0.014, 0.01], [0.74, 0.018, 0.02], [0.84, 0.03, -0.02], [0.94, 0.02, 0.01]]) { tronco(x, r, W * q, hz + H * 0.02, H * w, '#11364f', '#4f9fb0', q < 0.54 ? 1 : -1, H * i); for (let j = 0; j < 4; j++) copa(x, r, W * q + (r() - 0.5) * H * 0.22, H * r() * 0.16, H * 0.09, '#123a52', '#5fb0b8', q < 0.54 ? 0.8 : -0.8, 0.4, 60) } })
    for (let i = 0; i < 4; i++) rayo(c, lx + (i - 1.5) * H * 0.07, 0, lx + (i - 1.5) * H * 0.26, H * 0.75, H * 0.012, H * 0.05, '#bff4ff', 0.028)
    loma(c, r, W, H, hz, H * 0.02, 3, ['#1f6a70', '#134a54', '#081f34'], 0.44)
    hierba(c, r, W, H, H * 0.56, ['#1f6f6c', '#2f8f80', '#154f58', '#4fb094'], { n: 0.8 }); luz(c, lx, H * 0.6, H * 0.5, '#9ff0e0', 0.42, 0.35); motas(c, r, W, H, H * 0.57, ['#d8e4ff', '#c0a0ff', '#ffd8ee', '#a8fff0'], 130)
    for (const l of [0, 1]) for (const [d, y, s] of [[0.27, 0.59, 0.07], [0.19, 0.62, 0.12], [0.07, 0.7, 0.2]]) mata(c, r, W * (l ? 1 - d : d), H * y, H * s * angosto(W, H), 12, '#0c3a44', '#4fb8a8')
    hierba(c, r, W, H, H * 0.56, ['#1f6f6c', '#2f8f80', '#154f58', '#3f9f88'], { n: 0.5, desde: 0.3, alto: 1.3 })
    tronco(c, r, -H * 0.01, H * 0.98, H * 0.07, '#081d30', '#1a4a60', 1, H * 0.02); tronco(c, r, W + H * 0.01, H, H * 0.07, '#081d30', '#1a4a60', -1, -H * 0.02)
    for (let i = 0; i < 16; i++) { const l = i % 2, d = r() * 0.3; copa(c, r, W * (l ? 1 - d : d), H * (0.02 + r() * 0.1) * (1.3 - d * 3), H * 0.11, '#0a2a3c', '#3f9a9c', l ? -0.7 : 0.7, 0.6, 420, 0.5) }
    const u = Math.min(1, (W / H) * 1.4)
    for (const [x, y, s] of [[0.1, 0.86, 0.075], [0.15, 0.885, 0.05], [0.88, 0.85, 0.07], [0.93, 0.88, 0.09], [0.82, 0.885, 0.045]]) { // hongos de luz
      const X = W * x, Y = H * y, q = H * s * u; luz(c, X, Y - q * 0.7, q * 1.9, '#5fe8ff', 0.5); c.fillStyle = lineal(c, X, Y - q * 0.7, X, Y, ['#e8ffff', '#5fa8b8']); c.beginPath(); c.moveTo(X - q * 0.1, Y - q * 0.6); c.quadraticCurveTo(X - q * 0.07, Y - q * 0.2, X - q * 0.15, Y); c.lineTo(X + q * 0.15, Y); c.quadraticCurveTo(X + q * 0.07, Y - q * 0.2, X + q * 0.1, Y - q * 0.6); c.fill()
      c.fillStyle = '#c8ffff'; elipse(c, X, Y - q * 0.6, q * 0.5, q * 0.1); c.fillStyle = lineal(c, X, Y - q * 1.15, X, Y - q * 0.55, ['#b48cff', '#5f7fe8', '#5fe8f0']); c.beginPath(); c.moveTo(X - q * 0.52, Y - q * 0.6); c.bezierCurveTo(X - q * 0.45, Y - q * 1.3, X + q * 0.45, Y - q * 1.3, X + q * 0.52, Y - q * 0.6); c.quadraticCurveTo(X, Y - q * 0.48, X - q * 0.52, Y - q * 0.6); c.fill(); for (const [a, b, m] of [[-0.2, 0.8, 0.06], [0.1, 0.94, 0.07], [0.28, 0.74, 0.045]]) { c.fillStyle = 'rgba(240,255,255,.85)'; elipse(c, X + a * q, Y - b * q, m * q, m * q * 0.8) }
    }
    cerca(c, r, W, H, [['anemona', 'blanco'], ['cosmos', 'palo'], ['nomeolvides', 'azul'], ['anemona', 'morado']], { n: 7, tallo: '#0a2c3a', borde: '#4fb8a8', sombra: '#1a2470', aura: '#9fc8ff' }); luciernagas(c, r, W, H, 0.2, 0.97, 95, '#e6f56a')
  }
}

const AURA = { loto: '#a8f0ff', campo: '#fff8c8', cerezos: '#ffd8e8', lavanda: '#e8d0ff', tulipanes: '#cfe4ff', girasoles: '#ffe4b0', lago: '#c0ffee', mar: '#e4d4ff', luciernagas: '#b8f0ff' }

export function pintarPaisaje(c, id, W, H) {
  c.save(); ESCENAS[id](c, azar(id.length * 31 + 7), W, H); c.restore()
  // Bordes más oscuros y un resplandor detrás del ramo, para que siempre destaque.
  const R = Math.hypot(W, H) / 2, v = c.createRadialGradient(W / 2, H * 0.48, R * 0.45, W / 2, H * 0.48, R * 1.05); v.addColorStop(0, 'rgba(6,8,34,0)'); v.addColorStop(1, 'rgba(6,8,34,.3)'); c.fillStyle = v; c.fillRect(0, 0, W, H)
  luz(c, W / 2, H * 0.42, Math.min(W * 0.75, H * 0.55), AURA[id], 0.34)
}
