import { getStore } from '@netlify/blobs'

export default async req => {
  const id = new URL(req.url).pathname.split('/').pop()
  const carta = /^[a-zA-Z0-9]{12}$/.test(id) && (await getStore({ name: 'cartas', consistency: 'strong' }).get(id, { type: 'text' }))
  if (!carta) return Response.json({ error: 'no existe' }, { status: 404, headers: { 'cache-control': 'no-store' } })
  return new Response(carta, { headers: { 'content-type': 'application/json', 'cache-control': 'private, max-age=3600', 'x-robots-tag': 'noindex' } })
}

export const config = { path: '/api/cartas/:id', method: 'GET' }
