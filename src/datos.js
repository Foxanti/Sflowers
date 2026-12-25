import LZ from 'lz-string'
import { FLOR } from './arte/flores.js'
import { PAPELES, TINTES, CINTAS, FONDOS, RECETAS, receta, MAX } from './arte/ramo.js'

export const LETRAS = {
  aurora: ['Aurora', 'La Belle Aurore', 27, 1.35], manzana: ['Pluma', 'Homemade Apple', 19, 1.9], cuaderno: ['Cuaderno', 'Cedarville Cursive', 23, 1.55],
  marcador: ['Marcador', 'Mansalva', 21, 1.65], elegante: ['Elegante', 'Italianno', 34, 1.08]
}
export const HOJAS = { crema: 'Crema', rayada: 'Rayada', cuadros: 'Cuadriculada', kraft: 'Kraft', aereo: 'Correo aéreo', noche: 'Noche' }
export const TINTAS = { azul: ['Azul', '#26356f'], negra: ['Negra', '#2a2530'], vino: ['Vino', '#7d1834'], verde: ['Verde', '#1f5a40'], violeta: ['Violeta', '#5b3390'], blanca: ['Blanca', '#fdf6e6'] }
export const SOBRES = { rojo: ['Rojo', '#c93443'], kraft: ['Kraft', '#cfa470'], blanco: ['Blanco', '#faf6ec'], rosa: ['Rosa', '#f0a3b4'], verde: ['Verde', '#2b6148'], azul: ['Azul', '#33508f'], lila: ['Lila', '#b79ad8'] }
export const LACRES = { rojo: ['Rojo', '#a8182c'], dorado: ['Dorado', '#c08a2b'], verde: ['Verde', '#1d5540'], morado: ['Morado', '#5e3389'], rosa: ['Rosa', '#d6587c'] }

export const hoy = () => new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
export const nuevo = (l = {}, r = 0) => ({
  b: r < 0 ? { items: [], w: { t: 'liso', c: 'blanco', r: 'saten', rc: 'rosa' }, bg: 'cielo' } : receta(RECETAS[r]),
  l: { para: '', de: '', fecha: hoy(), text: '', hoja: 'crema', letra: 'aurora', tinta: 'azul', ...l }, e: { c: 'rojo', s: 'dorado' }
})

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
      w: { t: una(w.t, PAPELES, 'liso'), c: una(w.c, TINTES, 'blanco'), r: una(w.r, CINTAS, 'saten'), rc: una(w.rc, TINTES, 'rosa') }, bg: una(g.b.bg, FONDOS, 'cielo')
    },
    l: { para: txt(g.l.para, 40), de: txt(g.l.de, 40), fecha: txt(g.l.fecha, 40), text: txt(g.l.text, 3000), hoja: una(g.l.hoja, HOJAS, 'crema'), letra: una(g.l.letra, LETRAS, 'aurora'), tinta: una(g.l.tinta, TINTAS, 'azul') },
    e: { c: una(g.e?.c, SOBRES, 'rojo'), s: una(g.e?.s, LACRES, 'dorado') }
  }
}
export const compacto = g => ({ ...g, b: { ...g.b, items: g.b.items.map(i => [i.id, i.col, Math.round(i.x), Math.round(i.y), Math.round(i.s * 100), Math.round(i.rot * 100), i.v]) } })
export const cifrar = g => LZ.compressToEncodedURIComponent(JSON.stringify(compacto(g)))
export const descifrar = s => { try { return limpiar(JSON.parse(LZ.decompressFromEncodedURIComponent(s))) } catch { return null } }

const CLAVE = 'carta-en-flor'
export const leer = () => { try { return limpiar(JSON.parse(localStorage.getItem(CLAVE))) } catch { return null } }
export const guardar = g => { try { localStorage.setItem(CLAVE, JSON.stringify(g)) } catch { /* sin almacenamiento */ } }

export const cartaPapel = l => ({ text: l.text, fuente: LETRAS[l.letra][1] })

export const IDEAS = [
  ['Porque sí', 'No hay fecha especial ni motivo. Hoy vi algo bonito y pensé en ti, y me pareció razón suficiente para mandarte flores.\n\nEstas no se marchitan, así que puedes volver a verlas cuando quieras.'],
  ['Gracias', 'Quería darte las gracias, pero bien dichas: por estar, por escuchar, y por las cosas pequeñas que haces sin darte cuenta de lo mucho que ayudan.\n\nCada flor de este ramo va por una de ellas.'],
  ['Cumpleaños', 'Feliz cumpleaños.\n\nTe deseo un año con tiempo para lo que te gusta, con buenas noticias y con muchas flores. Aquí van las primeras.'],
  ['Te extraño', 'Hay días en que la distancia se nota más. Hoy es uno de ellos.\n\nComo no puedo llegar con un ramo a tu puerta, te lo mando así. Guárdame un lugar para cuando nos veamos.'],
  ['Te quiero', 'He empezado esta carta varias veces y siempre termino en lo mismo: te quiero.\n\nElegí estas flores una por una. Abajo puedes leer lo que dice cada una, porque a ellas les sale mejor que a mí.']
]
