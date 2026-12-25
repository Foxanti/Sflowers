import { azar, tono, rgba, TAU } from './pincel.js'
import { sprite } from './flores.js'

// Nombre y color dominante (se usa mientras carga y en los bordes de la pantalla).
export const PAISAJES = {
  campo: ['Campo verde', '#8fc46a'], cerezos: ['Cerezos en flor', '#f3c3d2'], lavanda: ['Campo de lavanda', '#b79ad6'], tulipanes: ['Campo de tulipanes', '#8fc7e8'],
  girasoles: ['Girasoles al atardecer', '#f4b45c'], lago: ['Lago y montañas', '#8fbfe0'], mar: ['Junto al mar', '#8ed0e0'], luciernagas: ['Noche de luciérnagas', '#1b2d4f']
}

const suelo = (H, hz, t) => hz + (H - hz) * Math.pow(t, 1.7)

function cielo(c, W, H, hz, pasos) {
  const g = c.createLinearGradient(0, 0, 0, hz * 1.05)
  pasos.forEach((p, i) => g.addColorStop(i / (pasos.length - 1), p))
  c.fillStyle = g; c.fillRect(0, 0, W, H)
}
function brillo(c, x, y, R, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.35, rgba(col, a * 0.4)); g.addColorStop(1, rgba(col, 0))
  c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2)
}
function nube(c, r, x, y, s, luz = '#ffffff', sombra = '#c4dbee', a = 0.95) {
  const n = 13, B = []
  for (let i = 0; i < n; i++) { const t = i / (n - 1), R = s * (0.1 + 0.2 * Math.sin(t * Math.PI) * (0.65 + r() * 0.6)); B.push([x + (t - 0.5) * s * 1.7, y - R * (0.3 + r() * 0.6), R]) }
  for (const [d, col, k] of [[0.12, sombra, 1], [0, luz, 1], [-0.16, luz, 0.72]]) for (const [bx, by, R] of B) {
    const X = bx + d * R * 0.6, Y = by + d * R * 1.6, g = c.createRadialGradient(X, Y, R * 0.2, X, Y, R * k * 1.12)
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.62, rgba(col, a * 0.8)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R * k * 1.12, 0, TAU); c.fill()
  }
}
// Loma ondulada. Devuelve su altura en cada punto, para plantar cosas encima.
function loma(c, r, W, H, y, alto, onda, arriba, abajo, hasta) {
  const f = r() * 6, g2 = r() * 6, h = x => y + alto * (Math.sin((x / H) * onda + f) * 0.65 + Math.sin((x / H) * onda * 2.3 + g2) * 0.3)
  const g = c.createLinearGradient(0, y - alto, 0, hasta || y + alto * 6); g.addColorStop(0, arriba); g.addColorStop(1, abajo)
  c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, h(x)); c.lineTo(W + 8, H); c.fill()
  return h
}
function arbol(c, r, x, y, s, col, tronco = '#6a4a35') {
  c.fillStyle = 'rgba(20,40,30,.2)'; c.beginPath(); c.ellipse(x + s * 0.18, y, s * 0.5, s * 0.07, 0, 0, TAU); c.fill()
  c.fillStyle = tronco; c.beginPath(); c.moveTo(x - s * 0.05, y); c.quadraticCurveTo(x - s * 0.02, y - s * 0.3, x - s * 0.05, y - s * 0.55); c.lineTo(x + s * 0.05, y - s * 0.55); c.quadraticCurveTo(x + s * 0.02, y - s * 0.3, x + s * 0.06, y); c.fill()
  const n = 120
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()), X = x + Math.cos(a) * d * s * 0.44, Y = y - s * 0.78 + Math.sin(a) * d * s * 0.4, l = (-(X - x) - (Y - y + s * 0.78)) / s
    c.fillStyle = rgba(tono(col, -0.12 + (i / n) * 0.12 + l * 0.16), 0.9); c.beginPath(); c.ellipse(X, Y, s * (0.07 + r() * 0.05), s * (0.05 + r() * 0.04), r() * 3, 0, TAU); c.fill()
  }
}
// Hierba: hojas finas en el fondo y largas en primer plano.
function hierba(c, r, W, H, hz, cols, { n = 1, alto = 1, desde = 0.03, hasta = 1 } = {}) {
  const N = Math.min(5200, Math.round((W / H) * 3000 * n)); c.lineCap = 'round'
  for (let i = 0; i < N; i++) {
    const t = desde + (hasta - desde) * (i / N), y = suelo(H, hz, t) + H * 0.02 * t, x = r() * W, L = H * (0.006 + 0.085 * t * t) * alto * (0.6 + r() * 0.8), v = (r() - 0.45) * L * 0.8, q = cols[Math.floor(r() * cols.length)]
    c.strokeStyle = rgba(tono(q, (r() - 0.5) * 0.08 - t * 0.05), 0.75); c.lineWidth = H * (0.0008 + 0.0034 * t * t)
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + v * 0.2, y - L * 0.6, x + v, y - L); c.stroke()
  }
}
// Puntitos de flor a lo lejos.
function motas(c, r, W, H, hz, cols, n, desde = 0.05, hasta = 0.75) {
  const N = Math.round((W / H) * n), P = [...Array(N)].map(() => desde + (hasta - desde) * r()).sort((a, b) => a - b)
  for (const t of P) {
    const x = r() * W, y = suelo(H, hz, t), R = H * (0.0012 + 0.008 * t * t), q = cols[Math.floor(r() * cols.length)]
    c.fillStyle = q; if (t < 0.4) { c.beginPath(); c.arc(x, y, R * 1.3, 0, TAU); c.fill(); continue }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + x; c.beginPath(); c.arc(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.8, R * 0.8, 0, TAU); c.fill() }
    c.fillStyle = '#f7c62f'; c.beginPath(); c.arc(x, y, R * 0.6, 0, TAU); c.fill()
  }
}
// Flores de verdad en primer plano, más tupidas hacia las esquinas para dejar lucir el ramo.
function cerca(c, r, W, H, lista, n = 11, tam = 1, tallo = '#4c8238') {
  const P = []
  for (let i = 0; i < n * 2; i++) { const lado = i % 2 ? 1 : -1, k = Math.pow(r(), 1.3), x = W / 2 + lado * W * (0.52 - k * 0.3), h = H * (0.05 + (1 - k) * 0.17 * r() + 0.02); P.push([x, H - h, 0.7 + r() * 0.5]) }
  P.sort((a, b) => a[1] - b[1])
  for (const [x, y, e] of P) {
    const [id, col] = lista[Math.floor(r() * lista.length)], s = Math.min(H * 0.105, W * 0.2) * e * tam, b = x + (r() - 0.5) * s * 0.6
    c.strokeStyle = tallo; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (b - x) * 0.2, (y + H) / 2, b, H + 9); c.stroke()
    c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.7); c.scale(1, 0.92); c.drawImage(sprite(id, col, Math.floor(r() * 2)), -s / 2, -s / 2, s, s); c.restore()
  }
}
const VERDES = ['#7fb84f', '#93c75c', '#6aa646', '#a9d46d', '#5a963f']

const ESCENAS = {
  campo(c, r, W, H) {
    const hz = H * 0.5
    cielo(c, W, H, hz, ['#5fb0e6', '#9bd0f0', '#dff1f3']); brillo(c, W * 0.16, H * 0.1, H * 0.42, '#fff6cf', 0.95)
    nube(c, r, W * 0.76, H * 0.17, H * 0.26); nube(c, r, W * 0.3, H * 0.29, H * 0.17); nube(c, r, W * 1.0, H * 0.35, H * 0.16)
    loma(c, r, W, H, H * 0.45, H * 0.035, 5, '#a9cfd0', '#b9dcb4'); loma(c, r, W, H, H * 0.485, H * 0.03, 4, '#9fd08c', '#8fc46a')
    const h = loma(c, r, W, H, H * 0.525, H * 0.03, 3.2, '#8ecb62', '#6fae49')
    for (const [x, s] of [[0.06, 0.15], [0.14, 0.1], [0.86, 0.12], [0.94, 0.17], [0.66, 0.06], [0.32, 0.055]]) arbol(c, r, W * x, h(W * x) + H * 0.012, H * s, '#5e9d48')
    const g = c.createLinearGradient(0, H * 0.58, 0, H); g.addColorStop(0, 'rgba(158,214,98,0)'); g.addColorStop(0.3, '#93cc58'); g.addColorStop(1, '#4f8f38'); c.fillStyle = g; c.fillRect(0, H * 0.58, W, H * 0.42)
    hierba(c, r, W, H, H * 0.56, VERDES); motas(c, r, W, H, H * 0.57, ['#ffffff', '#fff7d6', '#f59ab4', '#f7d24a', '#e8574f'], 230)
    hierba(c, r, W, H, H * 0.6, ['#5f9f40', '#78b64c', '#4c8a35'], { n: 0.25, desde: 0.8 })
    cerca(c, r, W, H, [['margarita', 'blanco'], ['margarita', 'blanco'], ['amapola', 'rojo'], ['cosmos', 'rosa'], ['nomeolvides', 'celeste']])
  },
  cerezos(c, r, W, H) {
    const hz = H * 0.56
    cielo(c, W, H, hz, ['#9fd3ee', '#d3e8f2', '#fdeaf0']); nube(c, r, W * 0.5, H * 0.3, H * 0.24, '#ffffff', '#f3d6e2')
    loma(c, r, W, H, H * 0.5, H * 0.05, 4, '#cfc6e4', '#e9d3e3'); const h = loma(c, r, W, H, H * 0.57, H * 0.025, 3, '#b7dc93', '#86bf62')
    for (const [x, s] of [[0.05, 0.2], [0.2, 0.13], [0.33, 0.09], [0.68, 0.09], [0.8, 0.14], [0.95, 0.21]]) arbol(c, r, W * x, h(W * x) + H * 0.015, H * s, '#f4a9c2', '#6b4636')
    hierba(c, r, W, H, H * 0.6, ['#9fd077', '#86bf62', '#b4dc8a', '#77b155'], { alto: 0.7 }); motas(c, r, W, H, H * 0.6, ['#fbd3df', '#ffffff', '#f7b6ca'], 420)
    const s = Math.min(H * 0.27, W * 0.42)
    for (const lado of [-1, 1]) {
      c.save(); c.translate(lado < 0 ? 0 : W, 0); c.scale(-lado, 1); c.strokeStyle = '#6b4636'; c.lineCap = 'round'
      for (const [x, y, w] of [[1.5, 0.35, 0.07], [0.7, 1.35, 0.05]]) { c.lineWidth = s * w; c.beginPath(); c.moveTo(-9, s * 0.1); c.quadraticCurveTo(s * x * 0.6, s * y * 0.15, s * x, s * y); c.stroke() }
      for (let i = 0; i < 13; i++) { const t = r(), o = i % 2, x = o ? t * 1.55 : t * 0.75, y = o ? 0.08 + t * 0.3 : 0.1 + t * 1.3; c.save(); c.translate(x * s, y * s); c.rotate((o ? 1.9 : 2.7) + (r() - 0.5) * 0.9); c.drawImage(sprite('cerezo', i % 3 ? 'palo' : 'rosa', i % 3), -s * 0.32, -s * 0.32, s * 0.64, s * 0.64); c.restore() }
      c.restore()
    }
    for (let i = 0; i < (W / H) * 70; i++) { c.save(); c.translate(r() * W, r() * H); c.rotate(r() * 6); c.fillStyle = r() < 0.5 ? 'rgba(249,192,210,.95)' : 'rgba(255,232,238,.95)'; const q = H * (0.004 + r() * 0.006); c.beginPath(); c.ellipse(0, 0, q, q * 0.6, 0, 0, TAU); c.fill(); c.restore() }
    cerca(c, r, W, H, [['cosmos', 'palo'], ['margarita', 'blanco'], ['ranunculo', 'palo']], 6, 0.8)
  },
  lavanda(c, r, W, H) {
    const hz = H * 0.5, fx = W * 0.62
    cielo(c, W, H, hz, ['#8f9fdc', '#e2b7dd', '#ffd3b8', '#ffeccb']); brillo(c, fx, hz * 0.88, H * 0.5, '#fff0c2', 1)
    nube(c, r, W * 0.2, H * 0.2, H * 0.24, '#ffe9ee', '#c9a8da', 0.75); nube(c, r, W * 0.88, H * 0.27, H * 0.18, '#ffeedd', '#d3a9d2', 0.75)
    loma(c, r, W, H, H * 0.455, H * 0.04, 4, '#b8a2d8', '#d7b6dc'); const h = loma(c, r, W, H, H * 0.495, H * 0.016, 3, '#93ad72', '#7d9a62')
    for (const [x, s] of [[0.1, 0.12], [0.17, 0.08], [0.9, 0.1]]) arbol(c, r, W * x, h(W * x) + H * 0.01, H * s, '#6d8f58')
    c.fillStyle = '#7e6a56'; c.fillRect(0, H * 0.515, W, H)
    const F = 26 * Math.max(1, W / H)
    for (let k = -F; k <= F; k++) {
      const x0 = fx + k * H * 0.034, x1 = fx + k * H * 0.3
      if (Math.max(x0, x1) < -H * 0.2 || Math.min(x0, x1) > W + H * 0.2) continue
      for (let j = 0; j < 84; j++) {
        const t = j / 84, p = Math.pow(t, 1.7), y = H * 0.515 + H * 0.5 * p, x = x0 + (x1 - x0) * p, R = H * (0.008 + 0.075 * p)
        if (x < -R * 2 || x > W + R * 2) continue
        if (j % 3 === 0) { c.fillStyle = rgba('#5d6f45', 0.8); c.beginPath(); c.ellipse(x, y + R * 0.5, R * 1.25, R * 0.6, 0, 0, TAU); c.fill() }
        for (let i = 0; i < 8; i++) { const X = x + (r() - 0.5) * R * 2.2, Y = y - r() * R * 0.7; c.fillStyle = rgba(['#7a55b5', '#9a74cf', '#b794e2', '#6a479f', '#d1b3ee'][Math.floor(r() * 5)], 0.92); c.beginPath(); c.ellipse(X, Y, R * 0.085 + 0.4, R * 0.32 + 0.5, (X - x) / (R * 5), 0, TAU); c.fill() }
      }
    }
    cerca(c, r, W, H, [['lavanda', 'lila'], ['lavanda', 'morado']], 9, 1.7, '#6d8f58')
  },
  tulipanes(c, r, W, H) {
    const hz = H * 0.52
    cielo(c, W, H, hz, ['#62b1e8', '#a9d8f3', '#eaf6f4']); nube(c, r, W * 0.24, H * 0.18, H * 0.27); nube(c, r, W * 0.62, H * 0.33, H * 0.15); nube(c, r, W * 0.95, H * 0.13, H * 0.2)
    loma(c, r, W, H, H * 0.505, H * 0.008, 9, '#7ea873', '#8fb87c')
    for (let i = 0; i < (W / H) * 22; i++) arbol(c, r, r() * W, H * 0.522, H * (0.025 + r() * 0.03), '#6b9b5c')
    const mx = W * 0.85, m = H * 0.2, my = H * 0.525
    c.fillStyle = '#8a5a44'; c.beginPath(); c.moveTo(mx - m * 0.16, my); c.lineTo(mx - m * 0.09, my - m * 0.62); c.lineTo(mx + m * 0.09, my - m * 0.62); c.lineTo(mx + m * 0.16, my); c.fill()
    c.fillStyle = 'rgba(40,20,20,.22)'; c.beginPath(); c.moveTo(mx + m * 0.02, my); c.lineTo(mx + m * 0.02, my - m * 0.62); c.lineTo(mx + m * 0.09, my - m * 0.62); c.lineTo(mx + m * 0.16, my); c.fill()
    c.fillStyle = '#3f3a3a'; c.beginPath(); c.ellipse(mx, my - m * 0.62, m * 0.115, m * 0.13, 0, Math.PI, TAU); c.fill(); c.fillStyle = '#f7efdc'; c.fillRect(mx - m * 0.03, my - m * 0.14, m * 0.06, m * 0.14); c.fillRect(mx - m * 0.025, my - m * 0.42, m * 0.05, m * 0.07)
    for (let i = 0; i < 4; i++) { c.save(); c.translate(mx, my - m * 0.66); c.rotate(0.5 + (i * TAU) / 4); c.fillStyle = 'rgba(255,250,238,.92)'; c.fillRect(m * 0.012, -m * 0.52, m * 0.1, m * 0.44); c.strokeStyle = '#6a4a3a'; c.lineWidth = m * 0.018; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -m * 0.53); for (let j = 0; j < 6; j++) { c.moveTo(0, -m * (0.1 + j * 0.08)); c.lineTo(m * 0.11, -m * (0.1 + j * 0.08)) } c.stroke(); c.restore() }
    c.fillStyle = '#5d9a45'; c.fillRect(0, H * 0.525, W, H)
    const cols = ['#e2354a', '#f7c62f', '#ef86a8', '#fbf4ec', '#f1852b', '#a45cc4'], fx = W * 0.4, F = Math.ceil(14 * Math.max(1, W / H))
    for (let j = 0; j < 74; j++) {
      const t = j / 74, p = Math.pow(t, 1.75), y = H * 0.528 + H * 0.48 * p, R = H * (0.0028 + 0.02 * p), paso = H * (0.05 + 0.4 * p)
      for (let k = -F; k < F; k++) {
        const xa = fx + k * paso, xb = xa + paso * 0.8; if (xb < 0 || xa > W) continue
        const q = cols[((k % 6) + 6) % 6], n = Math.min(26, Math.ceil((xb - xa) / (R * 1.45)))
        for (let i = 0; i < n; i++) {
          const x = xa + ((i + 0.5 + (r() - 0.5) * 0.7) / n) * (xb - xa), Y = y + (r() - 0.5) * R
          if (x < -R || x > W + R) continue
          c.strokeStyle = '#3f7d35'; c.lineWidth = R * 0.24; c.beginPath(); c.moveTo(x, Y); c.lineTo(x, Y + R * 2.4); c.stroke()
          c.fillStyle = tono(q, -0.1 + r() * 0.08); c.beginPath(); c.ellipse(x, Y, R * 0.62, R, 0, 0, TAU); c.fill(); c.fillStyle = tono(q, 0.05); c.beginPath(); c.ellipse(x - R * 0.16, Y + R * 0.08, R * 0.32, R * 0.84, 0, 0, TAU); c.fill()
        }
      }
    }
    cerca(c, r, W, H, [['tulipan', 'rojo'], ['tulipan', 'amarillo'], ['tulipan', 'rosa'], ['tulipan', 'blanco']], 8, 1.25)
  },
  girasoles(c, r, W, H) {
    const hz = H * 0.52, sx = W * 0.26
    cielo(c, W, H, hz, ['#e98a6a', '#f8b667', '#ffdf94', '#fff1c4']); brillo(c, sx, hz * 0.8, H * 0.62, '#fff3bd', 1)
    c.fillStyle = '#fffbe6'; c.beginPath(); c.arc(sx, hz * 0.8, H * 0.048, 0, TAU); c.fill()
    nube(c, r, W * 0.76, H * 0.17, H * 0.28, '#ffe2b8', '#e08a70', 0.7); nube(c, r, W * 0.5, H * 0.3, H * 0.15, '#fff0cc', '#eba272', 0.7)
    loma(c, r, W, H, H * 0.475, H * 0.035, 4, '#d99b72', '#e8b877'); const h = loma(c, r, W, H, H * 0.51, H * 0.018, 3, '#a59a4c', '#8a8a3e')
    for (const [x, s] of [[0.92, 0.13], [0.84, 0.08], [0.05, 0.09]]) arbol(c, r, W * x, h(W * x) + H * 0.01, H * s, '#8a8a42')
    c.fillStyle = '#66782f'; c.fillRect(0, H * 0.535, W, H); hierba(c, r, W, H, H * 0.53, ['#7f9138', '#64792d', '#95a344', '#54692a'], { n: 0.6 })
    for (let j = 0; j < 15; j++) {
      const p = Math.pow(j / 14, 1.7), y = H * 0.54 + H * 0.44 * p, s = H * (0.02 + 0.125 * p), n = Math.ceil(W / (s * 0.92)) + 1
      for (let i = 0; i < n; i++) {
        const x = (i + (j % 2) * 0.5 + (r() - 0.5) * 0.35) * s * 0.92, Y = y + (r() - 0.5) * s * 0.35
        c.strokeStyle = '#52702c'; c.lineWidth = s * 0.06; c.beginPath(); c.moveTo(x, Y); c.lineTo(x, Y + s); c.stroke()
        c.fillStyle = i % 2 ? '#5d7f31' : '#6d8f3a'; c.beginPath(); c.ellipse(x + s * 0.24, Y + s * 0.55, s * 0.26, s * 0.12, -0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x - s * 0.24, Y + s * 0.6, s * 0.26, s * 0.12, 0.5, 0, TAU); c.fill()
        c.save(); c.translate(x, Y); c.rotate(r() * 6); c.drawImage(sprite('girasol', 'amarillo', i % 2), -s / 2, -s / 2, s, s); c.restore()
      }
    }
    const g = c.createLinearGradient(0, H * 0.5, 0, H * 0.8); g.addColorStop(0, 'rgba(255,214,130,.55)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(0, H * 0.5, W, H * 0.3)
  },
  lago(c, r, W, H) {
    const hz = H * 0.52
    cielo(c, W, H, hz, ['#5a9fd8', '#a4cfec', '#e8f3f2']); nube(c, r, W * 0.2, H * 0.14, H * 0.22); nube(c, r, W * 0.82, H * 0.2, H * 0.2)
    const montes = (cx, alto, an, col) => {
      const y0 = hz, izq = [], der = []
      for (let i = 0; i <= 9; i++) { const t = i / 9; izq.push([cx - an * t + (r() - 0.5) * an * 0.09 * (t > 0 && t < 1), y0 - alto * (1 - t)]); der.push([cx + an * t + (r() - 0.5) * an * 0.09 * (t > 0 && t < 1), y0 - alto * (1 - t)]) }
      const forma = (L, x) => { c.beginPath(); c.moveTo(...L[0]); L.forEach(p => c.lineTo(...p)); c.lineTo(x, y0); c.closePath() }
      c.fillStyle = tono(col, 0.07); forma(izq, cx + an * 0.12); c.fill(); c.fillStyle = tono(col, -0.06); forma(der, cx + an * 0.12); c.fill()
      const nieve = (L, x, q) => { c.fillStyle = q; c.beginPath(); c.moveTo(...L[0]); c.lineTo(...L[1]); c.lineTo(...L[2]); c.lineTo(...L[3]); for (let i = 1; i < 6; i++) { const f = i / 6, X = L[3][0] + (x - L[3][0]) * f; c.lineTo(X, L[3][1] + (i % 2 ? -alto * 0.09 : alto * 0.05)) } c.lineTo(x, L[2][1]); c.closePath(); c.fill() }
      nieve(der, cx + an * 0.04, '#d3e2f0'); nieve(izq, cx + an * 0.04, '#ffffff')
    }
    const T = Math.max(W, H * 0.8)
    montes(W * 0.5 - T * 0.36, H * 0.27, T * 0.28, '#8ea9c9'); montes(W * 0.5 + T * 0.4, H * 0.31, T * 0.3, '#88a4c6'); montes(W * 0.5 + T * 0.08, H * 0.36, T * 0.34, '#7793bb')
    loma(c, r, W, H, H * 0.495, H * 0.014, 7, '#6f9c86', '#5b8a6d')
    for (let i = 0; i < (W / H) * 95; i++) { const x = r() * W, s = H * (0.025 + r() * 0.035), y = H * 0.522; c.fillStyle = tono('#3f7560', (r() - 0.5) * 0.12); c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.26, y); c.lineTo(x - s * 0.26, y); c.fill() }
    // El lago refleja lo que ya está pintado arriba.
    const y0 = Math.round(H * 0.522), alto = Math.round(H * 0.24), copia = document.createElement('canvas'), k = c.getTransform().a
    copia.width = Math.round(W * k); copia.height = Math.round(alto * k); copia.getContext('2d').drawImage(c.canvas, 0, Math.round((y0 - alto) * k), copia.width, copia.height, 0, 0, copia.width, copia.height)
    c.save(); c.translate(0, y0 * 2); c.scale(1, -1); c.drawImage(copia, 0, y0 - alto, W, alto); c.restore()
    const g = c.createLinearGradient(0, y0, 0, y0 + alto); g.addColorStop(0, 'rgba(84,150,190,.25)'); g.addColorStop(1, 'rgba(60,130,170,.7)'); c.fillStyle = g; c.fillRect(0, y0, W, alto)
    for (let i = 0; i < (W / H) * 130; i++) { const t = r(), y = y0 + alto * t, L = H * (0.01 + 0.05 * t) * (0.5 + r()); c.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.25})`; c.beginPath(); c.ellipse(r() * W, y, L, H * 0.0012 * (1 + t), 0, 0, TAU); c.fill() }
    loma(c, r, W, H, H * 0.72, H * 0.02, 3, '#93c662', '#558f3c'); hierba(c, r, W, H, H * 0.7, VERDES, { n: 0.8, desde: 0.18 }); motas(c, r, W, H, H * 0.7, ['#ffffff', '#c7a6ea', '#f7d24a', '#8fb6f0'], 170, 0.3, 0.85)
    cerca(c, r, W, H, [['delfinio', 'azul'], ['margarita', 'blanco'], ['cosmos', 'fucsia'], ['delfinio', 'lila']], 9, 1.15)
  },
  mar(c, r, W, H) {
    const hz = H * 0.42
    cielo(c, W, H, hz, ['#54b0e2', '#a3dbef', '#fdf0d8']); brillo(c, W * 0.72, H * 0.2, H * 0.4, '#fff7d8', 0.95); nube(c, r, W * 0.24, H * 0.2, H * 0.25); nube(c, r, W * 0.9, H * 0.31, H * 0.15)
    const g = c.createLinearGradient(0, hz, 0, H * 0.7); g.addColorStop(0, '#2f8fb8'); g.addColorStop(0.5, '#4cb9c9'); g.addColorStop(1, '#a5e3da'); c.fillStyle = g; c.fillRect(0, hz, W, H)
    for (let i = 0; i < (W / H) * 420; i++) { const t = r(), y = hz + H * 0.24 * t * t, L = H * (0.005 + 0.04 * t) * (0.4 + r()); c.fillStyle = r() < 0.6 ? `rgba(255,255,255,${0.15 + r() * 0.4})` : 'rgba(30,110,150,.22)'; c.beginPath(); c.ellipse(r() * W, y, L, H * 0.0011 * (1 + t * 1.6), 0, 0, TAU); c.fill() }
    c.save(); c.translate(W * 0.2, hz + H * 0.006); const v = H * 0.075; c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(0, -v * 1.15); c.quadraticCurveTo(v * 0.62, -v * 0.6, v * 0.5, -v * 0.12); c.lineTo(0, -v * 0.12); c.fill(); c.fillStyle = '#f7c3c0'; c.beginPath(); c.moveTo(-v * 0.05, -v); c.quadraticCurveTo(-v * 0.4, -v * 0.5, -v * 0.38, -v * 0.12); c.lineTo(-v * 0.05, -v * 0.12); c.fill(); c.fillStyle = '#a8463f'; c.beginPath(); c.moveTo(-v * 0.5, -v * 0.07); c.lineTo(v * 0.6, -v * 0.07); c.lineTo(v * 0.4, v * 0.12); c.lineTo(-v * 0.35, v * 0.12); c.fill(); c.restore()
    const orilla = (dy, col, f) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, H * (0.655 + dy) + H * 0.014 * Math.sin((x / H) * 5 + f) + H * 0.006 * Math.sin((x / H) * 13 + f)); c.lineTo(W + 8, H); c.fill() }
    orilla(-0.012, 'rgba(255,255,255,.65)', 1); orilla(0, '#ffffff', 1.1); orilla(0.012, '#dcc193', 1.1); orilla(0.036, '#efd9ac', 1.25)
    for (let i = 0; i < (W / H) * 1100; i++) { c.fillStyle = r() < 0.5 ? 'rgba(180,140,88,.4)' : 'rgba(255,248,226,.7)'; c.fillRect(r() * W, H * (0.71 + r() * 0.29), H * 0.0022, H * 0.0018) }
    for (const lado of [0, 1]) {
      c.fillStyle = lado ? '#ecd3a2' : '#e8cd99'; c.beginPath(); const X = lado ? W : 0, d = lado ? -1 : 1; c.moveTo(X, H * 0.79); c.quadraticCurveTo(X + d * W * 0.2, H * 0.8, X + d * W * 0.42, H + 4); c.lineTo(X, H + 4); c.fill()
      for (let i = 0; i < 150; i++) { const k = r(), x = X + d * k * W * 0.34, y = H * (0.81 + k * k * 0.9 + r() * 0.08) + H * 0.04, L = H * (0.06 + r() * 0.09); c.strokeStyle = ['#8fae62', '#a9bf74', '#789a55', '#c9c784'][i % 4]; c.lineWidth = H * 0.0024; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + H * 0.005, y - L * 0.7, x + H * 0.03 * (r() - 0.25), y - L); c.stroke() }
    }
    cerca(c, r, W, H, [['hibisco', 'coral'], ['hibisco', 'fucsia'], ['cosmos', 'blanco'], ['estatice', 'lila']], 6, 1, '#6f9350')
  },
  luciernagas(c, r, W, H) {
    const hz = H * 0.55
    cielo(c, W, H, hz, ['#0f1b3d', '#24386b', '#5a5a9c', '#a583b4']); brillo(c, W * 0.78, H * 0.16, H * 0.34, '#fff2cc', 0.55)
    for (let i = 0; i < (W / H) * 210; i++) { const y = r() * hz * 0.9, R = H * (0.0007 + Math.pow(r(), 4) * 0.0026); c.fillStyle = `rgba(255,248,224,${0.35 + r() * 0.65})`; c.beginPath(); c.arc(r() * W, y, R, 0, TAU); c.fill() }
    c.fillStyle = '#fff6d9'; c.beginPath(); c.arc(W * 0.78, H * 0.16, H * 0.052, 0, TAU); c.fill(); c.fillStyle = 'rgba(214,190,150,.35)'; for (const [x, y, q] of [[-0.35, -0.2, 0.22], [0.25, 0.3, 0.28], [0.3, -0.4, 0.14]]) { c.beginPath(); c.arc(W * 0.78 + x * H * 0.052, H * 0.16 + y * H * 0.052, q * H * 0.052, 0, TAU); c.fill() }
    loma(c, r, W, H, H * 0.5, H * 0.05, 4, '#48508c', '#3a4a7a'); const h = loma(c, r, W, H, H * 0.555, H * 0.025, 3, '#2c5560', '#1d4148')
    for (const [x, s] of [[0.05, 0.22], [0.18, 0.12], [0.9, 0.19], [0.79, 0.1]]) arbol(c, r, W * x, h(W * x) + H * 0.015, H * s, '#23504f', '#1d2b33')
    const g = c.createLinearGradient(0, H * 0.58, 0, H); g.addColorStop(0, 'rgba(36,84,80,0)'); g.addColorStop(1, '#123431'); c.fillStyle = g; c.fillRect(0, H * 0.58, W, H * 0.42)
    hierba(c, r, W, H, H * 0.58, ['#2d6a58', '#3a7d63', '#235448', '#4a8f70']); motas(c, r, W, H, H * 0.59, ['#cfd8ff', '#b9a6e8', '#f2dcec'], 120)
    c.save(); cerca(c, r, W, H, [['anemona', 'blanco'], ['cosmos', 'palo'], ['nomeolvides', 'azul']], 8, 1, '#2d6a58'); c.restore()
    const v = c.createLinearGradient(0, H * 0.7, 0, H); v.addColorStop(0, 'rgba(14,26,66,0)'); v.addColorStop(1, 'rgba(14,26,66,.45)'); c.fillStyle = v; c.fillRect(0, H * 0.7, W, H * 0.3)
    for (let i = 0; i < (W / H) * 52; i++) { const x = r() * W, y = H * (0.42 + r() * 0.55), R = H * (0.009 + r() * 0.02); brillo(c, x, y, R, '#ffe66e', 0.95); c.fillStyle = '#fffbd0'; c.beginPath(); c.arc(x, y, R * 0.13, 0, TAU); c.fill() }
  }
}

export function pintarPaisaje(c, id, W, H) {
  c.save(); ESCENAS[id](c, azar(id.length * 31 + 7), W, H); c.restore()
  // Un velo suave detrás del ramo para que siempre destaque.
  const R = Math.min(W * 0.75, H * 0.6), noche = id === 'luciernagas', g = c.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, R)
  g.addColorStop(0, noche ? 'rgba(120,140,210,.22)' : 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H)
}
