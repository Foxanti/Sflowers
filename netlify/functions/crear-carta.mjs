import { randomInt } from 'node:crypto'
import { getStore } from '@netlify/blobs'

const LETRAS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const MAXIMO = 2_000_000 // la carta con su foto

const error = (estado, texto) => Response.json({ error: texto }, { status: estado })

// Guarda una carta y devuelve la clave de su enlace. La clave es al azar: nadie puede adivinarla.
export default async req => {
  const origen = req.headers.get('origin')
  if (origen && (!URL.canParse(origen) || new URL(origen).host !== new URL(req.url).host)) return error(403, 'origen')
  const texto = await req.text()
  if (texto.length > MAXIMO) return error(413, 'grande')
  let g
  try { g = JSON.parse(texto) } catch { return error(400, 'formato') }
  if (!g || !Array.isArray(g.b?.items) || g.b.items.length > 60 || typeof g.l?.text !== 'string') return error(400, 'formato')
  if (g.p && !/^data:image\/(jpeg|png|webp);base64,/.test(g.p.foto)) return error(400, 'foto')

  const id = Array.from({ length: 12 }, () => LETRAS[randomInt(LETRAS.length)]).join('')
  await getStore({ name: 'cartas', consistency: 'strong' }).setJSON(id, { b: g.b, l: g.l, e: g.e, p: g.p ?? null }, { metadata: { creada: new Date().toISOString() } })
  return Response.json({ id }, { status: 201 })
}

export const config = { path: '/api/cartas', method: 'POST', rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] } }
