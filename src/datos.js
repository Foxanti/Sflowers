import LZ from 'lz-string'
import { FLOR } from './arte/flores.js'
import { PAPELES, TINTES, CINTAS, FONDOS, MAX } from './arte/ramo.js'

// Nombre, tipografía, tamaño e interlineado.
export const LETRAS = {
  elegante: ['Cursiva', 'Italianno', 34, 1.08], caligrafia: ['Caligrafía', 'Great Vibes', 28, 1.4], clasica: ['Clásica', 'EB Garamond', 21, 1.6],
  fina: ['Fina', 'Cormorant Garamond', 23, 1.48], editorial: ['Editorial', 'Playfair Display', 18.5, 1.75], sencilla: ['Tipo Arial', 'Arimo', 17.5, 1.75]
}
// Letras de antes: las cartas ya enviadas pasan a la más parecida.
const LETRAS_VIEJAS = { aurora: 'elegante', manzana: 'elegante', cuaderno: 'clasica', marcador: 'sencilla' }
export const HOJAS = { crema: 'Crema', rayada: 'Rayada', cuadros: 'Cuadriculada', kraft: 'Kraft', aereo: 'Correo aéreo', noche: 'Noche' }
export const TINTAS = { azul: ['Azul', '#26356f'], negra: ['Negra', '#2a2530'], vino: ['Vino', '#7d1834'], verde: ['Verde', '#1f5a40'], violeta: ['Violeta', '#5b3390'], blanca: ['Blanca', '#fdf6e6'] }
export const SOBRES = { rojo: ['Rojo', '#c93443'], kraft: ['Kraft', '#cfa470'], blanco: ['Blanco', '#faf6ec'], rosa: ['Rosa', '#f0a3b4'], verde: ['Verde', '#2b6148'], azul: ['Azul', '#33508f'], lila: ['Lila', '#b79ad8'] }
export const LACRES = { rojo: ['Rojo', '#a8182c'], dorado: ['Dorado', '#c08a2b'], verde: ['Verde', '#1d5540'], morado: ['Morado', '#5e3389'], rosa: ['Rosa', '#d6587c'], azul: ['Azul', '#2c4a94'], cobre: ['Cobre', '#a8593a'], perla: ['Perla', '#d9cdbb'] }
export const ESTILOS_LACRE = {
  clásico: 'Inicial', corazón: 'Corazón', estrella: 'Estrella', floral: 'Rosa', real: 'Corona', mariposa: 'Mariposa', luna: 'Luna'
}
export const ESTAMPILLAS = {
  ramo: 'Tu ramo', paisaje: 'Tu paisaje', corazón: 'Corazón', inicial: 'Inicial', sol: 'Sol', estrella: 'Estrella fugaz', mariposa: 'Mariposa', colibri: 'Colibrí'
}

export const hoy = () => new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
export const nuevo = (l = {}) => ({
  b: { items: [], w: { t: 'liso', c: 'blanco', r: 'saten', rc: 'rosa' }, bg: 'loto' },
  l: { para: '', de: '', fecha: hoy(), text: '', hoja: 'crema', letra: 'elegante', tinta: 'azul', ...l },
  e: { c: 'rojo', s: 'dorado', lacre: 'clásico', estampilla: 'ramo' },
  p: null
})

export const FOTO_MAX = 1_400_000

const una = (v, lista, def) => (typeof v === 'string' && Object.hasOwn(lista, v) ? v : def)
const num = (v, a, b, d) => (Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d)
const txt = (v, n) => String(v ?? '').slice(0, n)

// Lo que llega por enlace o archivo se revisa pieza por pieza antes de usarse.
export function limpiar(g) {
  if (!g || typeof g !== 'object' || !g.b || !g.l) return null
  const w = g.b.w || {}
  return {
    b: {
      items: (Array.isArray(g.b.items) ? g.b.items : []).slice(0, MAX).map(i => (Array.isArray(i) ? { id: i[0], col: i[1], x: i[2], y: i[3], s: i[4] / 100, rot: i[5] / 100, v: i[6] } : i))
        .filter(i => i && typeof i.id === 'string' && Object.hasOwn(FLOR, i.id))
        .map(i => ({ id: i.id, col: FLOR[i.id].col.includes(i.col) ? i.col : FLOR[i.id].col[0], x: num(i.x, 60, 940, 500), y: num(i.y, 90, 860, 430), s: num(i.s, 0.5, 1.6, 1), rot: num(i.rot, -7, 7, 0), v: num(Math.round(i.v), 0, 3, 0) })),
      w: { t: una(w.t, PAPELES, 'liso'), c: una(w.c, TINTES, 'blanco'), r: una(w.r, CINTAS, 'saten'), rc: una(w.rc, TINTES, 'rosa') }, bg: una(g.b.bg, FONDOS, 'campo')
    },
    l: { para: txt(g.l.para, 40), de: txt(g.l.de, 40), fecha: txt(g.l.fecha, 40), text: txt(g.l.text, 3000), hoja: una(g.l.hoja, HOJAS, 'crema'), letra: una(una(g.l.letra, LETRAS_VIEJAS, '') ? LETRAS_VIEJAS[g.l.letra] : g.l.letra, LETRAS, 'elegante'), tinta: una(g.l.tinta, TINTAS, 'azul') },
    e: {
      c: una(g.e?.c, SOBRES, 'rojo'),
      s: una(g.e?.s, LACRES, 'dorado'),
      lacre: una(g.e?.lacre, ESTILOS_LACRE, 'clásico'),
      estampilla: una(g.e?.estampilla, ESTAMPILLAS, 'ramo')
    },
    p: typeof g.p?.foto === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(g.p.foto) && g.p.foto.length < FOTO_MAX ? { foto: g.p.foto } : null
  }
}
export const compacto = g => ({ ...g, b: { ...g.b, items: g.b.items.map(i => [i.id, i.col, Math.round(i.x), Math.round(i.y), Math.round(i.s * 100), Math.round(i.rot * 100), i.v]) } })

// Guarda la carta en el sitio y devuelve su enlace corto.
export async function crearEnlace(g) {
  const base = location.origin + location.pathname
  try {
    const r = await fetch('/api/cartas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(compacto(g)) })
    if (r.status === 201) { const { id } = await r.json(); return `${base}?c=${id}` }
    if (r.status === 429) throw new Error('Has creado muchos enlaces seguidos. Espera un minuto y vuelve a intentarlo.')
    if (![404, 405, 501].includes(r.status)) throw new Error('No se pudo guardar la carta. Vuelve a intentarlo.')
  } catch (e) { if (!(e instanceof TypeError) && !(e instanceof SyntaxError)) throw e; if (!navigator.onLine) throw new Error('No hay conexión a internet.') }
  // Si el sitio no puede guardar cartas, sin foto todavía cabe todo dentro del enlace.
  if (g.p) throw new Error('No se pudo guardar la foto. Vuelve a intentarlo, o quítala para mandar solo la carta.')
  return `${base}#r=${LZ.compressToEncodedURIComponent(JSON.stringify(compacto(g)))}`
}
// null: esa carta no existe. Si falla la conexión, lanza un error.
export async function traerCarta(id) {
  const r = await fetch('/api/cartas/' + encodeURIComponent(id))
  if (r.status === 404) return null
  if (!r.ok) throw new Error('carta')
  return limpiar(await r.json())
}
export const descifrar = s => { try { return limpiar(JSON.parse(LZ.decompressFromEncodedURIComponent(s))) } catch { return null } }

const CLAVE = 'carta-en-flor'
export const leer = () => { try { return limpiar(JSON.parse(localStorage.getItem(CLAVE))) } catch { return null } }
export const guardar = g => { try { localStorage.setItem(CLAVE, JSON.stringify(g)) } catch { /* sin almacenamiento */ } }

export const cartaPapel = l => ({ text: l.text, fuente: LETRAS[l.letra][1] })

