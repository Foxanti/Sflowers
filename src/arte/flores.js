import { azar, tono, mezcla, rgba, petalo, corona, cuenco, bola, disco, estambres, trazo, enCurva, en, TAU, AUREO } from './pincel.js'

export const COLORES = {
  rojo: ['Rojo', '#cc1f33'], vino: ['Vino', '#7d1834'], coral: ['Coral', '#f2705a'], fucsia: ['Fucsia', '#d83480'],
  rosa: ['Rosa', '#ef86a8'], palo: ['Rosa pálido', '#f7c6cf'], durazno: ['Durazno', '#f9b78f'], naranja: ['Naranja', '#f1852b'],
  amarillo: ['Amarillo', '#f7c62f'], crema: ['Crema', '#f7e3b5'], blanco: ['Blanco', '#fbf7ee'], lila: ['Lila', '#ba93da'],
  morado: ['Morado', '#7446a8'], azul: ['Azul', '#4a6fd0'], celeste: ['Celeste', '#a3c4ef'], lima: ['Verde claro', '#b9cf7a'],
  verde: ['Verde', '#4f7d45'], plata: ['Verde plata', '#8fae9d'], otono: ['Otoño', '#a8643a'], trigo: ['Dorado', '#d9ae5c']
}
const BASES = { blanco: '#d3d6b0', crema: '#e8bd78', palo: '#e58fa2', amarillo: '#e79a17', celeste: '#6f95d8' }
const tres = k => { const m = COLORES[k][1]; return [BASES[k] || tono(m, -0.17), m, tono(m, k === 'blanco' ? 0.015 : 0.1)] }
const hoja = (k = 'verde', d = 0) => { const m = tono(COLORES[k][1], d); return [tono(m, -0.1), m, tono(m, 0.09)] }
const HOJA = { p: 1.05, q: 0.85, cuello: 0.06, vetas: 10, borde: 1.4, sombra: 0.35 }
const VERDE = '#5d8a45'

// Florecita de n pétalos para racimos.
function florecita(c, r, x, y, R, col, n = 5, ojo = '#f4c93c', o = {}) {
  en(c, x, y, r() * TAU, () => {
    for (let i = 0; i < n; i++) petalo(c, r, (i * TAU) / n, R, R * (o.ancho || 1.02), col, { p: 1.7, q: 0.5, vetas: 3, borde: 1.2, difuso: 4, sombra: 0.45, ...o })
    if (ojo) bola(c, 0, 0, R * 0.17, ojo, 0.3)
  })
}
const hojas = (c, r, pares, L, W, col, y0, y1, ang = 0.9, o = {}) => {
  for (let i = 0; i < pares; i++) {
    const t = i / (pares - 1), y = y0 + (y1 - y0) * t, k = 1 - t * 0.45
    for (const s of [-1, 1]) en(c, 0, y - (s > 0 ? 5 : 0), 0, () => petalo(c, r, s * (ang - t * 0.35) + (r() - 0.5) * 0.2, L * k, W * k, col, { ...HOJA, nervio: col[2], curvas: 0, ...o }))
  }
}

// clase: flor | espiga | relleno | follaje.  sigue: cuánto gira la flor con su tallo.
// r: radio dentro del ramo.  di: lo que la flor «dice».
export const FLORES = [
  { id: 'rosa', n: 'Rosa', lat: 'Rosa × hybrida', clase: 'flor', r: 92, col: ['rojo', 'rosa', 'palo', 'durazno', 'amarillo', 'blanco', 'lila', 'vino'], di: 'Te quiero',
    f(c, r, k) {
      const [b, m, p] = tres(k), hondo = [tono(b, -0.05), b, m]
      corona(c, r, 5, 104, 112, [b, m, p], { p: 1.9, q: 0.45, olas: 0.02 })
      corona(c, r, 5, 86, 98, [b, m, p], { p: 1.9, q: 0.45, olas: 0.02 })
      for (let i = 0, a = r() * 6; i < 12; i++, a += 2.05 + r() * 0.35) {
        const R = 64 * Math.pow(1 - i / 13, 0.95) + 3, d = R * 0.3
        cuenco(c, r, Math.cos(a) * d, Math.sin(a) * d, R, a, i < 5 ? [b, m, p] : [hondo[0], mezcla(b, m, 0.6), mezcla(m, p, 0.5)], { punta: 0.2 })
      }
    } },
  { id: 'peonia', n: 'Peonía', lat: 'Paeonia lactiflora', clase: 'flor', r: 104, col: ['rosa', 'palo', 'fucsia', 'coral', 'blanco', 'crema', 'vino'], di: 'Te deseo una vida feliz',
    f(c, r, k) {
      const t = tres(k)
      corona(c, r, 7, 106, 92, t, { p: 1.8, q: 0.42, olas: 0.045, freq: 5 })
      corona(c, r, 7, 90, 80, t, { p: 1.8, q: 0.42, olas: 0.05, freq: 5 })
      for (let i = 0; i < 46; i++) { const d = 1 - i / 46; petalo(c, r, i * AUREO, 20 + 58 * d, 26 + 20 * d, t, { p: 2, q: 0.4, olas: 0.1, freq: 6, vetas: 5, difuso: 8, sombra: 0.7, d: (1 - d) * -6 }) }
    } },
  { id: 'ranunculo', n: 'Ranúnculo', lat: 'Ranunculus asiaticus', clase: 'flor', r: 78, col: ['durazno', 'coral', 'naranja', 'amarillo', 'rosa', 'palo', 'blanco', 'rojo'], di: 'Me encanta tu forma de ser',
    f(c, r, k) {
      const [b, m, p] = tres(k)
      corona(c, r, 7, 106, 88, [b, m, p], { p: 1.9, q: 0.42 })
      for (let i = 0, a = 0; i < 24; i++, a += 2.5) { const R = 88 * (1 - i / 25) + 3; cuenco(c, r, Math.cos(a) * R * 0.09, Math.sin(a) * R * 0.09, R, a, [mezcla(b, m, 0.35), m, p], { punta: 0.04, difuso: 5, borde: 1.6 }) }
      bola(c, 0, 0, 9, '#8fa845')
    } },
  { id: 'tulipan', n: 'Tulipán', lat: 'Tulipa gesneriana', clase: 'flor', sigue: 1, r: 84, col: ['rojo', 'amarillo', 'rosa', 'morado', 'blanco', 'naranja', 'durazno', 'lila'], di: 'Lo que siento es sincero',
    f(c, r, k) {
      const t = tres(k)
      en(c, 0, 92, 0, () => {
        const o = { p: 1.12, q: 0.62, cuello: 0.4 }
        petalo(c, r, -0.12, 176, 78, [t[0], t[0], t[1]], o); petalo(c, r, 0.14, 180, 78, [t[0], t[0], t[1]], o)
        petalo(c, r, -0.24, 168, 88, t, { ...o, curva: 0.08 }); petalo(c, r, 0.24, 168, 88, t, { ...o, curva: -0.08 })
        petalo(c, r, 0.01, 156, 98, t, { ...o, nervio: t[0], nervioA: 0.35 })
      })
    } },
  { id: 'girasol', n: 'Girasol', lat: 'Helianthus annuus', clase: 'flor', r: 116, col: ['amarillo', 'naranja', 'crema', 'vino'], di: 'Iluminas mis días',
    f(c, r, k) {
      const t = tres(k), o = { p: 1.15, q: 0.8, cuello: 0.35, d: 34, vetas: 9 }
      corona(c, r, 19, 76, 30, [t[0], t[0], t[1]], o); corona(c, r, 18, 72, 29, t, o)
      disco(c, r, 47, 230, '#4a2d17', '#8a5320', 3.6, '#2e1a0e')
      for (let i = 0; i < 46; i++) { const a = i * AUREO; bola(c, Math.cos(a) * 48 * (0.95 + r() * 0.1), Math.sin(a) * 48, 2.6, '#c98a22', 0.3) }
    } },
  { id: 'margarita', n: 'Margarita', lat: 'Leucanthemum vulgare', clase: 'flor', r: 66, col: ['blanco', 'rosa', 'crema', 'celeste'], di: 'Me gusta lo sencillo contigo',
    f(c, r, k) {
      const t = tres(k), o = { p: 1.45, q: 0.45, cuello: 0.4, d: 16, vetas: 6, difuso: 6, muesca: 0.03 }
      corona(c, r, 13, 90, 25, t, o); corona(c, r, 13, 86, 24, t, o)
      disco(c, r, 25, 120, '#f6c62d', '#e19414', 2.7)
    } },
  { id: 'hortensia', n: 'Hortensia', lat: 'Hydrangea macrophylla', clase: 'flor', r: 112, col: ['celeste', 'azul', 'lila', 'rosa', 'blanco', 'lima'], di: 'Gracias por entenderme',
    f(c, r, k) {
      const t = tres(k), otro = tres({ celeste: 'lila', azul: 'morado', lila: 'rosa', rosa: 'lila', blanco: 'crema', lima: 'crema' }[k])
      for (const a of [2.3, 0.9, 4]) petalo(c, r, a, 108, 74, hoja(), { ...HOJA, nervio: '#a9c98b' })
      bola(c, 0, 0, 84, t[0])
      for (let i = 74; i >= 0; i--) {
        const d = 90 * Math.sqrt(i / 74), a = i * AUREO, u = r() * 0.55
        florecita(c, r, Math.cos(a) * d, Math.sin(a) * d, 17 + r() * 3, t.map((x, j) => mezcla(x, otro[j], u)), 4, mezcla(t[2], '#fff4c0', 0.5), { ancho: 1.12, q: 0.42 })
      }
    } },
  { id: 'lirio', n: 'Lirio', lat: 'Lilium orientalis', clase: 'flor', sigue: 0.5, r: 112, col: ['rosa', 'blanco', 'naranja', 'amarillo', 'vino'], di: 'Admiro lo que eres',
    f(c, r, k) {
      const t = tres(k), pecas = tono(t[0], -0.16)
      const o = W => ({ p: 1.15, q: 0.8, cuello: 0.3, nervio: k === 'rosa' ? '#c42d68' : t[0], nervioW: 9, nervioA: 0.38, borde: 5, dentro: c2 => { for (let i = 0; i < 26; i++) { c2.fillStyle = rgba(pecas, 0.65); c2.beginPath(); c2.arc((r() - 0.5) * W * 0.6, -14 - r() * 50, 0.9 + r() * 1.1, 0, TAU); c2.fill() } } })
      const g = r() * 0.6
      for (let i = 0; i < 3; i++) petalo(c, r, g + (i * TAU) / 3, 114, 44, t, { ...o(44), curva: 0.1 })
      for (let i = 0; i < 3; i++) petalo(c, r, g + Math.PI / 3 + (i * TAU) / 3, 112, 62, t, { ...o(62), olas: 0.03, curva: -0.08 })
      for (let i = 0; i < 6; i++) { const a = g + 0.4 + (i * TAU) / 6 + r() * 0.2, x = Math.cos(a) * 48, y = Math.sin(a) * 48; trazo(c, [0, 0, x * 0.4, y * 0.6, x, y], '#c4d391', 2.4); en(c, x, y, a, () => { c.fillStyle = '#8a3514'; c.beginPath(); c.ellipse(0, 0, 3.4, 8, 0, 0, TAU); c.fill() }) }
      trazo(c, [0, 0, 20, 4, 38, -22], '#a8bf74', 3.4); bola(c, 38, -22, 4.4, '#8c4a70')
    } },
  { id: 'orquidea', n: 'Orquídea', lat: 'Phalaenopsis amabilis', clase: 'flor', sigue: 0.45, r: 98, col: ['blanco', 'fucsia', 'lila', 'amarillo', 'palo'], di: 'No hay nadie como tú',
    f(c, r, k) {
      const t = tres(k), v = k === 'blanco' ? '#c9b7c9' : tono(t[0], -0.06), labio = k === 'fucsia' ? tres('vino') : tres('fucsia')
      const nervios = W => c2 => { for (let i = -5; i <= 5; i++) { c2.strokeStyle = rgba(v, 0.4); c2.lineWidth = 0.9; c2.beginPath(); c2.moveTo(0, 0); c2.quadraticCurveTo(i * W * 0.1, -45, i * W * 0.1, -100); c2.stroke() } }
      for (const a of [0, 2.35, -2.35]) petalo(c, r, a, 94, 58, t, { p: 1.3, q: 0.55, dentro: nervios(58) })
      for (const a of [-1.32, 1.32]) petalo(c, r, a, 104, 112, t, { p: 1.35, q: 0.42, cuello: 0.15, dentro: nervios(112) })
      en(c, 0, 8, 0, () => {
        petalo(c, r, 2.2, 32, 24, labio, { p: 1.6 }); petalo(c, r, -2.2, 32, 24, labio, { p: 1.6 })
        petalo(c, r, Math.PI, 42, 26, labio, { p: 1.9, q: 0.7 })
        bola(c, 0, 3, 8, '#f3c13a'); bola(c, 0, -8, 8, t[2])
      })
    } },
  { id: 'dalia', n: 'Dalia', lat: 'Dahlia pinnata', clase: 'flor', r: 102, col: ['coral', 'vino', 'fucsia', 'naranja', 'amarillo', 'lila', 'blanco'], di: 'Cuenta conmigo siempre',
    f(c, r, k) {
      const t = tres(k)
      for (let i = 0; i < 92; i++) { const d = 1 - i / 92; petalo(c, r, i * AUREO, 14 + 94 * Math.pow(d, 0.8), 10 + 24 * d, d > 0.25 ? t : [t[0], t[0], t[1]], { p: 1.55, q: 0.62, vetas: 4, difuso: 6, sombra: 0.7, borde: 1.8, nervio: t[0], nervioA: 0.4 }) }
    } },
  { id: 'camelia', n: 'Camelia', lat: 'Camellia japonica', clase: 'flor', r: 88, col: ['rosa', 'rojo', 'blanco', 'palo'], di: 'Siempre te he admirado',
    f(c, r, k) {
      const t = tres(k)
      petalo(c, r, 2, 112, 60, hoja('verde', -0.1), { ...HOJA, nervio: '#7ea364' })
      for (let j = 0; j < 9; j++) corona(c, r, 6, 104 - j * 11, 70 - j * 6, t, { p: 1.75, q: 0.45, giro: j * 0.42, vaiven: 0.04, var: 0.03, curvas: 0, difuso: 7, vetas: 6 })
      cuenco(c, r, 0, 0, 7, 1, t)
    } },
  { id: 'clavel', n: 'Clavel', lat: 'Dianthus caryophyllus', clase: 'flor', r: 76, col: ['rojo', 'rosa', 'palo', 'blanco', 'durazno', 'morado'], di: 'Te llevo en el corazón',
    f(c, r, k) {
      const t = tres(k)
      for (let j = 0; j < 7; j++) corona(c, r, 8 - (j >> 1), 106 - j * 14, 66 - j * 5, t, { p: 2.4, q: 0.34, olas: 0.065, freq: 17, giro: j * 1.1, vaiven: 0.35, var: 0.16, difuso: 9, sombra: 0.75, vetas: 8, borde: 1.8 })
    } },
  { id: 'gerbera', n: 'Gerbera', lat: 'Gerbera jamesonii', clase: 'flor', r: 88, col: ['naranja', 'fucsia', 'amarillo', 'rojo', 'rosa', 'blanco'], di: 'Contigo todo es alegría',
    f(c, r, k) {
      const t = tres(k), o = { p: 1.5, q: 0.5, cuello: 0.4, vetas: 6, difuso: 6, nervio: t[0], nervioA: 0.3 }
      corona(c, r, 21, 108, 24, t, o); corona(c, r, 20, 94, 22, t, o); corona(c, r, 20, 48, 11, t, { ...o, difuso: 4 })
      corona(c, r, 22, 34, 6, [t[0], t[0], t[2]], { ...o, vetas: 1 }); disco(c, r, 20, 90, '#5a3420', '#c99b3d', 2.4)
    } },
  { id: 'anemona', n: 'Anémona', lat: 'Anemone coronaria', clase: 'flor', r: 82, col: ['blanco', 'morado', 'rojo', 'azul', 'rosa'], di: 'Espero con ilusión verte',
    f(c, r, k) {
      const t = tres(k)
      corona(c, r, 6, 108, 72, t, { p: 1.75, q: 0.45, vetas: 20 }); corona(c, r, 5, 96, 66, t, { p: 1.75, q: 0.45, vetas: 20 })
      for (let i = 0; i < 40; i++) { const a = r() * TAU; c.strokeStyle = 'rgba(30,22,50,.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); c.stroke() }
      estambres(c, r, 70, 22, 33, '#2b2440', '#231d38', 2.6); disco(c, r, 15, 60, '#1c1730', '#3a3358', 2.2, '#14101f')
    } },
  { id: 'amapola', n: 'Amapola', lat: 'Papaver rhoeas', clase: 'flor', r: 88, col: ['rojo', 'coral', 'naranja', 'amarillo', 'blanco', 'palo'], di: 'Sueño bonito cuando pienso en ti',
    f(c, r, k) {
      const t = tres(k), g = r() * 2, mancha = c2 => { if (k !== 'rojo' && k !== 'coral') return; c2.fillStyle = 'rgba(34,14,28,.85)'; c2.beginPath(); c2.ellipse(0, -14, 15, 20, 0, 0, TAU); c2.fill() }
      const o = { p: 2, q: 0.36, olas: 0.05, freq: 8, vetas: 34, dentro: mancha, cuello: 0.3 }
      for (const a of [0, Math.PI]) petalo(c, r, g + a, 106, 138, t, o)
      for (const a of [Math.PI / 2, -Math.PI / 2]) petalo(c, r, g + a, 100, 130, t, o)
      estambres(c, r, 80, 14, 30, '#3a2233', k === 'rojo' || k === 'coral' ? '#2b1a2a' : '#e0a52e', 2.2)
      bola(c, 0, 0, 12, '#9db56a'); for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9; trazo(c, [0, 0, Math.cos(a) * 10, Math.sin(a) * 10], '#57703a', 1.6) }
    } },
  { id: 'cosmos', n: 'Cosmos', lat: 'Cosmos bipinnatus', clase: 'flor', r: 74, col: ['rosa', 'fucsia', 'blanco', 'palo', 'vino', 'naranja'], di: 'Contigo hay armonía',
    f(c, r, k) { corona(c, r, 8, 106, 62, tres(k), { p: 2.1, q: 0.4, olas: 0.03, freq: 14, vetas: 16, cuello: 0.16 }); disco(c, r, 15, 60, '#f3bd2b', '#c9780f', 2.6) } },
  { id: 'crisantemo', n: 'Crisantemo', lat: 'Chrysanthemum morifolium', clase: 'flor', r: 94, col: ['amarillo', 'blanco', 'lila', 'vino', 'lima', 'naranja'], di: 'Que lo nuestro dure mucho',
    f(c, r, k) { const t = tres(k); for (let i = 0; i < 150; i++) { const d = 1 - i / 150; petalo(c, r, i * AUREO, 12 + 96 * Math.pow(d, 0.75), 8 + 8 * d, t, { p: 1.7, q: 0.5, cuello: 0.55, vetas: 2, difuso: 5, sombra: 0.65, borde: 1.8, curva: (r() - 0.4) * 0.3 }) } } },
  { id: 'magnolia', n: 'Magnolia', lat: 'Magnolia × soulangeana', clase: 'flor', r: 102, col: ['palo', 'blanco', 'rosa', 'lila', 'crema'], di: 'Tienes una fuerza hermosa',
    f(c, r, k) {
      const [b, m] = tres(k), t = k === 'blanco' || k === 'crema' ? [b, m, '#fffdf6'] : [tono(b, -0.05), m, mezcla(m, '#fffaf2', 0.75)]
      corona(c, r, 6, 110, 64, t, { p: 1.5, q: 0.55, cuello: 0.3 }); corona(c, r, 5, 82, 58, t, { p: 1.6, q: 0.5, cuello: 0.3 })
      estambres(c, r, 40, 8, 20, '#d8b0bd', '#c46b86', 2.6); disco(c, r, 10, 36, '#b9c878', '#8ea653', 2.4)
    } },
  { id: 'cala', n: 'Cala', lat: 'Zantedeschia aethiopica', clase: 'flor', sigue: 1, r: 94, col: ['blanco', 'amarillo', 'rosa', 'vino', 'naranja'], di: 'Me dejas sin palabras',
    f(c, r, k) {
      const t = tres(k)
      en(c, 0, 104, 0, () => {
        trazo(c, [0, 10, 0, -40], '#6f9a4c', 15)
        petalo(c, r, 0.05, 206, 128, [t[0], t[1], t[2]], { p: 1.65, q: 0.6, cuello: 0.14, curva: 0.07, vetas: 24, borde: 5, dentro: c2 => { const g = c2.createRadialGradient(0, -96, 6, 0, -104, 60); g.addColorStop(0, rgba(tono(t[0], -0.22), 0.75)); g.addColorStop(1, rgba(t[0], 0)); c2.fillStyle = g; c2.fillRect(-80, -190, 160, 190) } })
        en(c, 1, -78, 0.05, () => { petalo(c, r, 0, 74, 15, ['#d98f14', '#f3bb2c', '#fbd75a'], { p: 1, q: 0.3, cuello: 0.8, vetas: 3 }); for (let i = 0; i < 60; i++) bola(c, (r() - 0.5) * 11, -8 - r() * 58, 1.5, '#f7cd4c', 0) })
        c.save(); const g = c.createLinearGradient(-50, 0, 50, 0); g.addColorStop(0, t[2]); g.addColorStop(0.5, t[1]); g.addColorStop(1, t[0])
        c.shadowColor = rgba(tono(t[0], -0.25), 0.55); c.shadowBlur = 10; c.shadowOffsetY = -3; c.fillStyle = g
        c.beginPath(); c.moveTo(-6, 0); c.bezierCurveTo(-28, -40, -62, -84, -55, -128); c.bezierCurveTo(-34, -84, 14, -70, 56, -126); c.bezierCurveTo(58, -84, 26, -40, 6, 0); c.closePath(); c.fill(); c.restore()
      })
    } },
  { id: 'iris', n: 'Iris', lat: 'Iris germanica', clase: 'flor', sigue: 0.8, r: 98, col: ['morado', 'azul', 'lila', 'amarillo', 'blanco', 'celeste'], di: 'Traigo buenas noticias',
    f(c, r, k) {
      const t = tres(k), cl = [t[0], mezcla(t[1], t[2], 0.6), tono(t[2], 0.06)], o = { p: 1.7, q: 0.42, olas: 0.05, freq: 6, cuello: 0.2 }
      en(c, 0, 6, 0, () => {
        petalo(c, r, -0.1, 100, 66, [t[0], t[0], t[1]], o)
        const cae = { ...o, vetas: 26, dentro: c2 => { for (let i = 0; i < 16; i++) { c2.strokeStyle = i % 2 ? '#fff6d8' : rgba(tono(t[0], -0.15), 0.7); c2.lineWidth = 1; c2.beginPath(); c2.moveTo((i - 8) * 0.8, 0); c2.lineTo((i - 8) * 2.4, -44 - r() * 10); c2.stroke() } } }
        petalo(c, r, -1.95, 100, 72, t, { ...cae, curva: -0.12 }); petalo(c, r, 1.95, 100, 72, t, { ...cae, curva: 0.12 })
        petalo(c, r, -0.46, 102, 70, cl, { ...o, curva: 0.16 }); petalo(c, r, 0.46, 102, 70, cl, { ...o, curva: -0.16 })
        petalo(c, r, Math.PI, 104, 82, t, cae)
        for (let i = 0; i < 40; i++) bola(c, (r() - 0.5) * 9, 4 + r() * 38, 2, '#f5b81f', 0.3)
        petalo(c, r, Math.PI, 34, 26, cl, { p: 1.4, vetas: 5 })
      })
    } },
  { id: 'narciso', n: 'Narciso', lat: 'Narcissus pseudonarcissus', clase: 'flor', r: 78, col: ['amarillo', 'blanco', 'crema'], di: 'Hoy empieza algo nuevo',
    f(c, r, k) {
      const t = tres(k), n = [tono('#f08a1c', -0.12), '#f39a24', '#ffc04a']
      corona(c, r, 3, 108, 64, t, { p: 1.3, q: 0.62, giro: 0.5 }); corona(c, r, 3, 106, 64, t, { p: 1.3, q: 0.62, giro: 0.5 + Math.PI / 3 })
      cuenco(c, r, 0, 0, 42, 0, n, { olas: 0.07, punta: 0, borde: 5, difuso: 14 }); cuenco(c, r, 1, 2, 24, 0, [tono(n[0], -0.1), n[0], n[1]], { punta: 0, borde: 1 }); estambres(c, r, 6, 6, 12, '#f7d25a', '#fbe08a', 3)
    } },
  { id: 'pensamiento', n: 'Pensamiento', lat: 'Viola × wittrockiana', clase: 'flor', sigue: 0.3, r: 72, col: ['morado', 'amarillo', 'azul', 'vino', 'lila', 'blanco'], di: 'Pienso en ti',
    f(c, r, k) {
      const t = tres(k), cara = ['morado', 'azul', 'vino'].includes(k) ? tres(k === 'vino' ? 'coral' : 'lila') : t, o = { p: 1.8, q: 0.4, olas: 0.025, vetas: 22 }
      const m = c2 => { const g = c2.createRadialGradient(0, -8, 4, 0, -16, 46); g.addColorStop(0, '#2a1038'); g.addColorStop(0.65, 'rgba(54,20,70,.92)'); g.addColorStop(1, 'rgba(70,25,85,0)'); c2.fillStyle = g; c2.fillRect(-70, -70, 140, 80); for (let i = -6; i <= 6; i++) { c2.strokeStyle = 'rgba(42,16,56,.7)'; c2.lineWidth = 1.4; c2.beginPath(); c2.moveTo(0, 0); c2.quadraticCurveTo(i * 4, -30, i * 7, -52 - r() * 10); c2.stroke() } }
      petalo(c, r, -0.45, 106, 104, t, o); petalo(c, r, 0.45, 106, 104, t, o)
      petalo(c, r, -1.55, 98, 92, cara, { ...o, dentro: m }); petalo(c, r, 1.55, 98, 92, cara, { ...o, dentro: m })
      petalo(c, r, Math.PI, 100, 128, cara, { ...o, dentro: m, muesca: 0.06 })
      bola(c, 0, 4, 8, '#f7c42c'); bola(c, -7, -4, 4, '#fff8e0'); bola(c, 7, -4, 4, '#fff8e0')
    } },
  { id: 'hibisco', n: 'Hibisco', lat: 'Hibiscus rosa-sinensis', clase: 'flor', r: 102, col: ['rojo', 'coral', 'fucsia', 'amarillo', 'blanco', 'naranja'], di: 'Tu belleza es de las raras',
    f(c, r, k) {
      const t = tres(k), ojo = ['blanco', 'amarillo'].includes(k) ? '#b01e45' : tono(t[0], -0.16)
      corona(c, r, 5, 108, 106, t, { p: 1.8, q: 0.4, olas: 0.05, freq: 6, vetas: 34, giro: r() * 0.8, dentro: c2 => { const g = c2.createRadialGradient(0, 0, 4, 0, 0, 52); g.addColorStop(0, ojo); g.addColorStop(1, rgba(ojo, 0)); c2.fillStyle = g; c2.fillRect(-60, -60, 120, 60) } })
      const L = [0, 0, 26, -18, 44, -62]; trazo(c, L, mezcla(t[2], '#fff0d8', 0.6), 7)
      for (let i = 0; i < 46; i++) { const q = enCurva(L, 0.45 + r() * 0.5); bola(c, q.x + (r() - 0.5) * 20, q.y + (r() - 0.5) * 16, 2.5, '#f8cf45', 0.4) }
      for (let i = 0; i < 5; i++) bola(c, 44 + (i - 2) * 6, -72 + Math.abs(i - 2) * 3, 3.6, '#c5203e')
    } },
  { id: 'astromelia', n: 'Astromelia', lat: 'Alstroemeria aurea', clase: 'flor', sigue: 0.5, r: 78, col: ['rosa', 'naranja', 'amarillo', 'lila', 'blanco', 'rojo'], di: 'Tu amistad vale oro',
    f(c, r, k) {
      const t = tres(k), raya = c2 => { for (let i = 0; i < 22; i++) { const x = (r() - 0.5) * 24, y = -26 - r() * 46; c2.strokeStyle = 'rgba(78,16,40,.85)'; c2.lineWidth = 1.8; c2.beginPath(); c2.moveTo(x, y); c2.lineTo(x * 1.1, y - 8); c2.stroke() } }
      for (const a of [0, 2.1, -2.1]) petalo(c, r, a, 104, 74, t, { p: 2, q: 0.44, cuello: 0.1, muesca: -0.04 })
      const am = [t[0], k === 'blanco' ? '#fbe48c' : mezcla(t[1], '#fbd64a', 0.7), t[1]]
      for (const a of [1.05, -1.05]) petalo(c, r, a, 106, 44, am, { p: 1.5, q: 0.66, dentro: raya })
      petalo(c, r, Math.PI, 88, 36, t, { p: 1.5, q: 0.66 })
      for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 8, y = 34 + r() * 14; trazo(c, [0, 0, x * 0.3, y * 0.6, x, y], t[2], 2); bola(c, x, y, 3.6, '#6b5c4a') }
    } },
  { id: 'protea', n: 'Protea', lat: 'Protea cynaroides', clase: 'flor', r: 118, col: ['rosa', 'palo', 'coral', 'crema'], di: 'Creo en tu valentía',
    f(c, r, k) {
      const t = tres(k), v = [t[0], t[1], mezcla(t[2], '#ffffff', 0.4)]
      for (let i = 0; i < 52; i++) { const d = 1 - i / 52; petalo(c, r, i * AUREO, 58 + 52 * d, 23, v, { p: 1.15, q: 0.85, cuello: 0.5, vetas: 7, difuso: 8, sombra: 0.6, borde: 3 }) }
      bola(c, 0, 0, 46, mezcla(t[1], '#ffffff', 0.55), 0.8)
      for (let i = 260; i > 0; i--) { const d = 46 * Math.sqrt(i / 260), a = i * AUREO, x = Math.cos(a) * d, y = Math.sin(a) * d; c.strokeStyle = rgba(r() < 0.5 ? '#fffaf4' : mezcla(t[1], '#ffffff', 0.3), 0.85); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x * 0.8, y * 0.8 - 3); c.stroke() }
      for (let i = 0; i < 26; i++) { const d = 13 * Math.sqrt(i / 26), a = i * AUREO; bola(c, Math.cos(a) * d, Math.sin(a) * d, 2.2, t[0], 0.3) }
    } },
  { id: 'ave', n: 'Ave del paraíso', lat: 'Strelitzia reginae', clase: 'flor', sigue: 0.7, r: 112, col: ['naranja', 'amarillo', 'blanco'], di: 'Vuela, yo te acompaño',
    f(c, r, k) {
      const t = tres(k), az = ['#1d2f8f', '#3350c4', '#6f86e6']
      en(c, -44, 40, 0, () => {
        const s = { p: 1.05, q: 0.95, cuello: 0.3, vetas: 9 }
        petalo(c, r, -0.28, 126, 30, t, s); petalo(c, r, 0.12, 146, 32, t, s); petalo(c, r, 0.86, 112, 24, az, s); petalo(c, r, 0.5, 138, 32, t, s); petalo(c, r, 1.02, 88, 26, t, s)
      })
      c.save(); const g = c.createLinearGradient(-90, 0, 110, 0); g.addColorStop(0, '#5f8b46'); g.addColorStop(0.55, '#8a7a4c'); g.addColorStop(1, '#b8455a')
      c.shadowColor = 'rgba(20,40,20,.5)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = g
      c.beginPath(); c.moveTo(-20, 112); c.bezierCurveTo(-70, 84, -84, 50, -64, 32); c.bezierCurveTo(-10, 26, 60, 16, 112, -4); c.bezierCurveTo(76, 40, 20, 62, -2, 66); c.quadraticCurveTo(-8, 88, 0, 112); c.fill()
      c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(214,70,86,.8)'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-62, 33); c.bezierCurveTo(-10, 27, 60, 17, 110, -3); c.stroke(); c.restore()
    } },

  { id: 'lavanda', n: 'Lavanda', lat: 'Lavandula angustifolia', clase: 'espiga', sigue: 1, r: 118, col: ['lila', 'morado', 'azul', 'blanco'], di: 'Contigo encuentro calma',
    f(c, r, k) {
      const t = tres(k)
      for (const [x, h, i] of [[-34, -78, 0], [36, -66, 1], [2, -106, 2]]) {
        const P = [0, 116, x * 0.4, 40, x, h]; trazo(c, P, '#7f9f78', 2.6)
        for (let j = 0; j < 12; j++) { const q = enCurva(P, 0.47 + (j / 12) * 0.53); en(c, q.x, q.y, q.a, () => { for (const a of [-1.1, 1.1, -0.55, 0.55, 0]) petalo(c, r, a + (r() - 0.5) * 0.3, 14 - j * 0.4, 8, r() < 0.3 ? [t[1], t[2], '#e6d6f7'] : t, { p: 1.5, vetas: 1, difuso: 3, borde: 1 }) }) }
      }
    } },
  { id: 'delfinio', n: 'Delfinio', lat: 'Delphinium elatum', clase: 'espiga', sigue: 1, r: 134, col: ['azul', 'celeste', 'morado', 'lila', 'blanco', 'rosa'], di: 'Tienes un corazón enorme',
    f(c, r, k) {
      const t = tres(k); trazo(c, [0, 118, 0, -106], VERDE, 5)
      for (let i = 0; i < 9; i++) { const y = -112 + i * 5; bola(c, (i % 2 ? 1 : -1) * (2 + i), y, 3.4 + i * 0.4, i < 4 ? '#8fae6a' : t[1]) }
      for (let i = 0; i < 24; i++) { const u = i / 23; florecita(c, r, Math.sin(i * 2.4) * (12 + u * 22), -72 + u * 146, 13 + u * 11, t, 5, k === 'blanco' ? '#d9d5a0' : '#fdf8ec') }
    } },
  { id: 'dragon', n: 'Boca de dragón', lat: 'Antirrhinum majus', clase: 'espiga', sigue: 1, r: 126, col: ['rosa', 'amarillo', 'coral', 'blanco', 'vino', 'durazno'], di: 'Eres gracia y fuerza a la vez',
    f(c, r, k) {
      const t = tres(k); trazo(c, [0, 118, 0, -104], VERDE, 5)
      for (let i = 0; i < 8; i++) petalo(c, r, 0, 0.1, 0.1, t, {}) || bola(c, (i % 2 ? 1 : -1) * (2 + i * 0.8), -110 + i * 6, 4 + i * 0.4, i < 4 ? '#9dbb72' : t[1])
      for (let i = 0; i < 17; i++) { const u = i / 16, s = 0.55 + u * 0.55; en(c, Math.sin(i * 2.4) * (10 + u * 18), -66 + u * 134, Math.sin(i * 2.4) * 0.6, () => { const o = { p: 2, q: 0.36, olas: 0.06, vetas: 5, difuso: 5 }; petalo(c, r, -0.5, 24, 22, t, o); petalo(c, r, 0.5, 24, 22, t, o); petalo(c, r, 2.3, 22, 20, t, o); petalo(c, r, -2.3, 22, 20, t, o); petalo(c, r, Math.PI, 24, 20, t, o); bola(c, 0, 5, 6, k === 'amarillo' ? '#f08e1e' : '#f9d65c') }, s) }
    } },
  { id: 'jacinto', n: 'Jacinto', lat: 'Hyacinthus orientalis', clase: 'espiga', sigue: 1, r: 108, col: ['azul', 'rosa', 'blanco', 'morado', 'lila', 'durazno'], di: 'Me gusta jugar contigo',
    f(c, r, k) { const t = tres(k); trazo(c, [0, 118, 0, 0], VERDE, 9); for (let i = 0; i < 40; i++) { const u = i / 39, w = Math.sin(0.35 + u * 2.4) * 44; florecita(c, r, Math.sin(i * 2.4) * w, -98 + u * 172, 19, t, 6, t[0], { ancho: 0.46, q: 0.7, p: 1.2 }) } } },
  { id: 'muguete', n: 'Lirio del valle', lat: 'Convallaria majalis', clase: 'espiga', sigue: 1, r: 104, col: ['blanco', 'palo'], di: 'La felicidad siempre vuelve',
    f(c, r, k) {
      const t = tres(k); en(c, 0, 116, 0, () => { petalo(c, r, -0.4, 190, 60, hoja('verde'), { ...HOJA, vetas: 24 }); petalo(c, r, 0.5, 168, 54, hoja('verde', 0.05), { ...HOJA, vetas: 24 }) })
      for (const [x, h] of [[-46, -70], [44, -92]]) {
        const P = [0, 112, x * -0.2, -80, x, h + 20]; trazo(c, P, '#86ab5c', 3)
        for (let j = 0; j < 8; j++) { const q = enCurva(P, 0.38 + j * 0.088), s = j % 2 ? 1 : -1, X = q.x + s * 13, Y = q.y + 9; trazo(c, [q.x, q.y, X, q.y - 4, X, Y], '#86ab5c', 1.6); en(c, X, Y + 9, Math.PI + s * 0.12, () => { for (const a of [-0.35, 0.35, 0]) petalo(c, r, a, 20 - j, 16 - j * 0.6, t, { p: 1.2, q: 0.4, cuello: 0.9, vetas: 2, difuso: 4, borde: 1 }) }) }
      }
    } },
  { id: 'cerezo', n: 'Flor de cerezo', lat: 'Prunus serrulata', clase: 'espiga', sigue: 1, r: 136, col: ['palo', 'rosa', 'blanco'], di: 'Cada momento contigo cuenta',
    f(c, r, k) {
      const t = tres(k), P = [6, 120, -22, 10, 14, -108]; trazo(c, P, '#6b4636', 7); trazo(c, [-6, 22, -40, -10, -62, -52], '#6b4636', 4); trazo(c, [-2, -14, 38, -24, 58, -58], '#6b4636', 4)
      const L = [[14, -98], [-60, -50], [56, -54], [-4, -56], [24, -18], [-38, -8], [-10, 26], [16, 56], [-70, -22], [36, -84]]
      for (const [x, y] of L) if (r() < 0.8) bola(c, x + (r() - 0.5) * 50, y + (r() - 0.5) * 30, 6, t[0])
      for (const [x, y] of L) en(c, x, y, r() * 6, () => { for (let i = 0; i < 5; i++) petalo(c, r, (i * TAU) / 5, 27, 26, [t[0], t[1], t[2]], { p: 1.7, q: 0.45, muesca: 0.14, vetas: 5, difuso: 5 }); estambres(c, r, 10, 6, 13, t[0], '#e4a43a', 1.5) })
    } },
  { id: 'trigo', n: 'Trigo', lat: 'Triticum aestivum', clase: 'espiga', sigue: 1, r: 124, col: ['trigo', 'lima', 'fucsia'], di: 'Que nunca te falte nada',
    f(c, r, k) {
      const t = tres(k)
      for (const [x, h] of [[-44, -46], [46, -56], [0, -78]]) {
        const P = [0, 118, x * 0.3, 20, x, h]; trazo(c, P, t[1], 2.8)
        for (let j = 0; j < 9; j++) { const q = enCurva(P, 0.6 + j * 0.05); en(c, q.x, q.y, q.a, () => { for (const s of [-1, 1]) { c.strokeStyle = rgba(t[2], 0.9); c.lineWidth = 1; c.beginPath(); c.moveTo(s * 5, -8); c.lineTo(s * 17, -48); c.stroke(); petalo(c, r, s * 0.42, 21, 10, t, { p: 1.1, q: 0.8, vetas: 3, difuso: 3 }) } }) }
      }
    } },
  { id: 'pampa', n: 'Pampa', lat: 'Cortaderia selloana', clase: 'espiga', sigue: 1, r: 146, col: ['crema', 'palo', 'blanco', 'durazno'], di: 'Contigo soy libre',
    f(c, r, k) {
      const t = tres(k), P = [0, 118, -6, 10, 16, -108]; trazo(c, P, '#c9ac72', 3.4)
      for (let i = 0; i < 620; i++) { const u = r(), q = enCurva(P, 0.24 + u * 0.75), s = r() < 0.5 ? -1 : 1, L = 14 + Math.sin(u * 2.9) * 26 * (0.6 + r() * 0.6), a = q.a + s * (0.25 + r() * 0.5); c.strokeStyle = rgba(r() < 0.35 ? t[0] : r() < 0.6 ? t[1] : t[2], 0.55); c.lineWidth = 1 + r() * 1.4; c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo(q.x + Math.sin(a) * L * 0.5, q.y - Math.cos(a) * L * 0.7, q.x + Math.sin(a + s * 0.4) * L, q.y - Math.cos(a + s * 0.4) * L); c.stroke() }
    } },

  { id: 'paniculata', n: 'Paniculata', lat: 'Gypsophila paniculata', clase: 'relleno', sigue: 1, r: 122, col: ['blanco', 'palo', 'celeste', 'lila'], di: 'Mi cariño es para siempre',
    f(c, r, k) {
      const t = tres(k), pts = []
      for (let i = 0; i < 13; i++) { const a = -1.15 + (i / 12) * 2.3 + (r() - 0.5) * 0.2, L = 120 + r() * 90, x = Math.sin(a) * L * 0.62, y = 112 - Math.cos(a * 0.6) * L; trazo(c, [0, 114, x * 0.3, 40, x, y], '#86a672', 1.6); for (let j = 0; j < 6; j++) { const X = x + (r() - 0.5) * 58, Y = y + (r() - 0.5) * 54; trazo(c, [x * 0.9, y + 12, X, Y], '#86a672', 0.9); pts.push([X, Y]) } }
      for (const [x, y] of pts) florecita(c, r, x, y, 6 + r() * 3.4, t, 6, t[0], { vetas: 0, difuso: 3, borde: 0.8, ancho: 0.95 })
    } },
  { id: 'nomeolvides', n: 'Nomeolvides', lat: 'Myosotis sylvatica', clase: 'relleno', sigue: 1, r: 92, col: ['celeste', 'azul', 'rosa', 'blanco'], di: 'No me olvides',
    f(c, r, k) { const t = tres(k); en(c, 0, 30, 0, () => hojas(c, r, 3, 80, 26, hoja('verde', 0.04), 70, 10, 1.1)); for (let i = 0; i < 26; i++) { const d = 84 * Math.sqrt((26 - i) / 26), a = i * AUREO, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8 - 20; trazo(c, [0, 112, x * 0.3, 50, x, y], '#6f9a58', 1.6) } for (let i = 0; i < 26; i++) { const d = 84 * Math.sqrt((26 - i) / 26), a = i * AUREO; florecita(c, r, Math.cos(a) * d, Math.sin(a) * d * 0.8 - 20, 15, t, 5, '#f8cd3a') } } },
  { id: 'jazmin', n: 'Jazmín', lat: 'Jasminum officinale', clase: 'relleno', sigue: 1, r: 104, col: ['blanco', 'palo', 'amarillo'], di: 'Eres pura ternura',
    f(c, r, k) { const t = tres(k); trazo(c, [0, 116, 8, 20, 0, -60], '#5d8a45', 3.4); hojas(c, r, 6, 70, 26, hoja('verde', -0.05), 92, -60, 1.25); for (let i = 0; i < 9; i++) { const x = (r() - 0.5) * 130, y = -96 + r() * 130; trazo(c, [0, y + 34, x, y], '#7fa35c', 1.6); petalo(c, r, 0, 0.1, 0.1, t, {}); bola(c, x, y, 4.6, tres(k)[1]) } for (let i = 0; i < 13; i++) { const d = 74 * Math.sqrt((13 - i) / 13), a = i * AUREO; florecita(c, r, Math.cos(a) * d, Math.sin(a) * d - 22, 27, t, 5, '#e9cd5b', { ancho: 0.5, p: 1.35, q: 0.7 }) } } },
  { id: 'craspedia', n: 'Craspedia', lat: 'Craspedia globosa', clase: 'relleno', sigue: 1, r: 108, col: ['amarillo'], di: 'Que siempre estés bien',
    f(c, r) { for (const [x, y, R] of [[-50, -34, 27], [48, -20, 25], [2, -80, 29]]) { trazo(c, [0, 116, x * 0.2, 40, x, y], '#9aae6c', 4); bola(c, x, y, R, '#eeb51e'); for (let i = 120; i > 0; i--) { const d = R * Math.sqrt(i / 120), a = i * AUREO; bola(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 2.9, mezcla('#fbd23e', '#e39f12', d / R), 0.25) } } } },
  { id: 'estatice', n: 'Estátice', lat: 'Limonium sinuatum', clase: 'relleno', sigue: 1, r: 104, col: ['morado', 'lila', 'rosa', 'amarillo', 'blanco'], di: 'Guardo cada recuerdo',
    f(c, r, k) { const t = tres(k); for (let i = 0; i < 6; i++) { const a = -0.8 + i * 0.32, x = Math.sin(a) * 96, y = 40 - Math.cos(a) * 110 + r() * 20, P = [0, 116, x * 0.3, 40, x, y]; trazo(c, P, '#7d9d5c', 3); for (let j = 0; j < 9; j++) en(c, x + (j - 4) * 7, y + Math.abs(j - 4) * 2 + r() * 14, (j - 4) * 0.14, () => { for (const b of [-0.5, 0.5, 0]) petalo(c, r, b, 19, 13, t, { p: 2.1, q: 0.35, olas: 0.08, vetas: 2, difuso: 3 }); bola(c, 0, -12, 2.2, '#fffdf2', 0) }) } } },
  { id: 'hiperico', n: 'Bayas de hipérico', lat: 'Hypericum androsaemum', clase: 'relleno', sigue: 1, r: 98, col: ['rojo', 'coral', 'palo', 'lima', 'vino'], di: 'Lo mejor está por venir',
    f(c, r, k) { const t = tres(k); trazo(c, [0, 116, 4, 30, 0, -40], '#6b7f3f', 4); hojas(c, r, 4, 84, 34, hoja('verde', -0.02), 90, -20, 1.1); for (const [x, y] of [[-52, -44], [-22, -78], [16, -88], [50, -56], [0, -40], [-34, -12], [34, -16]]) { trazo(c, [0, 30, x * 0.4, y + 40, x, y], '#6b7f3f', 2.6); en(c, x, y + 10, x * 0.012, () => { for (let i = 0; i < 5; i++) petalo(c, r, -1.5 + i * 0.75, 17, 9, hoja('lima', -0.1), { ...HOJA, vetas: 1 }) }); bola(c, x, y, 16, t[1]); bola(c, x - 4, y - 6, 2.6, '#ffffff', 0); trazo(c, [x, y - 14, x + 1, y - 21], '#5b4a2c', 1.6) } } },

  { id: 'eucalipto', n: 'Eucalipto', lat: 'Eucalyptus cinerea', clase: 'follaje', sigue: 1, r: 158, col: ['plata', 'verde', 'otono'], di: 'Te cuido',
    f(c, r, k) { const t = hoja(k, k === 'verde' ? 0.06 : 0); trazo(c, [0, 118, 0, -92], '#8b7a5e', 3.6); hojas(c, r, 7, 50, 46, t, 92, -84, 1.3, { p: 1.45, q: 0.42, nervioA: 0.7 }); petalo(c, r, 0, 0.1, 0.1, t, {}); en(c, 0, -88, 0, () => petalo(c, r, 0.1, 24, 20, t, { ...HOJA, q: 0.5 })) } },
  { id: 'helecho', n: 'Helecho', lat: 'Nephrolepis exaltata', clase: 'follaje', sigue: 1, r: 164, col: ['verde', 'lima', 'otono'], di: 'Tienes algo de magia',
    f(c, r, k) { const t = hoja(k), P = [0, 118, -10, 0, 12, -112]; for (let i = 0; i < 21; i++) { const u = i / 20, q = enCurva(P, 0.06 + u * 0.93), L = 58 * Math.sin(0.55 + u * 2.5) + 5; for (const s of [-1, 1]) en(c, q.x, q.y, q.a, () => petalo(c, r, s * (1.35 - u * 0.5), L, 13, t, { ...HOJA, p: 0.85, q: 0.7, vetas: 3, difuso: 3, olas: 0.02, freq: 16, curva: -s * 0.1 })) } trazo(c, P, '#6b8a48', 3) } },
  { id: 'ruscus', n: 'Ruscus', lat: 'Ruscus hypophyllum', clase: 'follaje', sigue: 1, r: 158, col: ['verde', 'lima'], di: 'Aquí estoy para ti',
    f(c, r, k) { const t = hoja(k, -0.03); trazo(c, [0, 118, 0, -92], '#4f7038', 3.6); hojas(c, r, 9, 74, 27, t, 102, -86, 0.95); en(c, 0, -80, 0, () => petalo(c, r, 0, 38, 15, t, HOJA)) } },
  { id: 'olivo', n: 'Olivo', lat: 'Olea europaea', clase: 'follaje', sigue: 1, r: 154, col: ['plata', 'verde'], di: 'Te deseo paz',
    f(c, r, k) { const t = hoja(k, -0.06); trazo(c, [0, 118, 0, -92], '#7a6a4c', 3.6); hojas(c, r, 11, 72, 15, t, 104, -88, 0.85, { p: 1 }); for (const [x, y] of [[-20, 40], [22, 8], [-16, -34]]) { trazo(c, [0, y - 14, x, y], '#7a6a4c', 1.6); en(c, x, y + 8, 0.2, () => { c.scale(0.8, 1.1); bola(c, 0, 0, 10, '#59603a'); bola(c, -3, -4, 2, '#dfe3c0', 0) }) } } },
  { id: 'monstera', n: 'Monstera', lat: 'Monstera deliciosa', clase: 'follaje', sigue: 1, r: 138, col: ['verde', 'lima'], di: 'Crezcamos a la par',
    f(c, r, k) {
      const t = hoja(k, -0.05)
      en(c, 0, 70, 0, () => {
        const nervios = c2 => { for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { c2.strokeStyle = rgba(t[2], 0.8); c2.lineWidth = 1.8; c2.beginPath(); c2.moveTo(0, -8 - i * 21); c2.quadraticCurveTo(s * 40, -22 - i * 23, s * 96, -8 - i * 27); c2.stroke() } }
        petalo(c, r, -0.75, 78, 88, t, { p: 1.5, q: 0.5, dentro: nervios }); petalo(c, r, 0.75, 78, 88, t, { p: 1.5, q: 0.5, dentro: nervios })
        petalo(c, r, 0, 176, 184, t, { p: 0.82, q: 0.62, cuello: 0.3, vetas: 30, nervio: t[2], nervioW: 3.4, nervioA: 0.9, dentro: nervios })
        c.save(); c.globalCompositeOperation = 'destination-out'
        for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 34, -24 - i * 22); c.quadraticCurveTo(s * 62, -30 - i * 24, s * 118, -4 - i * 28); c.lineTo(s * 118, -18 - i * 28); c.quadraticCurveTo(s * 62, -38 - i * 24, s * 34, -24 - i * 22); c.fill() }
        c.restore()
      })
      trazo(c, [0, 118, 0, 66], '#5c8041', 5)
    } }
]
export const FLOR = Object.fromEntries(FLORES.map(f => [f.id, f]))
export const CLASES = { flor: 'Flores', espiga: 'Espigas', relleno: 'Relleno', follaje: 'Follaje' }

const PX = 432, UNI = 250, cache = new Map()
const HOJITA = { f: (c, r) => en(c, 0, 100, 0, () => petalo(c, r, 0, 200, 70, hoja('verde', -0.02), { ...HOJA, vetas: 26, nervio: '#a9c98b', curva: 0.08 })) }

// Cada flor se pinta una sola vez y después se reutiliza como imagen.
export function sprite(id, col, v = 0) {
  const key = id + col + v
  let s = cache.get(key)
  if (s) { cache.delete(key); cache.set(key, s); return s }
  const s0 = document.createElement('canvas'); s0.width = s0.height = PX
  s = document.createElement('canvas'); s.width = s.height = PX
  const c = s0.getContext('2d'), F = id === '_hoja' ? HOJITA : FLOR[id]
  c.translate(PX / 2, PX / 2); c.scale(PX / UNI, PX / UNI)
  c.save(); F.f(c, azar(id.length * 97 + id.charCodeAt(1) * 13 + v * 7919 + 5), col); c.restore()
  c.globalCompositeOperation = 'source-atop'
  let g = c.createRadialGradient(-42, -52, 8, -10, -14, 135)
  g.addColorStop(0, 'rgba(255,250,235,.2)'); g.addColorStop(0.5, 'rgba(255,250,235,0)'); g.addColorStop(1, 'rgba(34,20,54,.26)')
  c.fillStyle = g; c.fillRect(-125, -125, 250, 250)
  const d = s.getContext('2d'); d.shadowColor = 'rgba(24,14,40,.45)'; d.shadowBlur = 16; d.shadowOffsetY = 6; d.drawImage(s0, 0, 0)
  cache.set(key, s)
  if (cache.size > 90) cache.delete(cache.keys().next().value)
  return s
}
export const ESCALA = UNI / 220 // el dibujo ocupa ±110 de ±125
