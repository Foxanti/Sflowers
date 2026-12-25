import { useCallback, useEffect, useReducer, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/yeseva-one/latin-400.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-400-italic.css'
import '@fontsource/alegreya-sans/latin-700.css'
import '@fontsource/la-belle-aurore/latin-400.css'
import '@fontsource/homemade-apple/latin-400.css'
import '@fontsource/cedarville-cursive/latin-400.css'
import '@fontsource/mansalva/latin-400.css'
import '@fontsource/italianno/latin-400.css'
import './estilos.css'
import { descifrar, limpiar, leer, guardar, nuevo } from './datos.js'
import Taller from './ui/Taller.jsx'
import Regalo from './ui/Regalo.jsx'

// Historial de todo el regalo. Los cambios seguidos del mismo tipo cuentan como un solo paso.
function historia(s, a) {
  if (a.t === 'set') {
    const g = a.f(s.g), junta = a.tag && a.tag === s.tag && a.hora - s.hora < 900
    return { g, antes: junta ? s.antes : [...s.antes.slice(-60), s.g], despues: [], tag: a.tag, hora: a.hora }
  }
  if (a.t === 'atras' && s.antes.length) return { g: s.antes.at(-1), antes: s.antes.slice(0, -1), despues: [s.g, ...s.despues] }
  if (a.t === 'adelante' && s.despues.length) return { g: s.despues[0], antes: [...s.antes, s.g], despues: s.despues.slice(1) }
  return s
}

function App({ fijo }) {
  const llegada = () => { const m = location.hash.match(/^#r=(.+)/); return m ? descifrar(m[1]) : new URLSearchParams(location.search).has('taller') ? null : fijo }
  const [regalo, setRegalo] = useState(llegada), [prueba, setPrueba] = useState(false)
  const [roto, setRoto] = useState(() => location.hash.startsWith('#r=') && !regalo)
  const [s, d] = useReducer(historia, null, () => ({ g: leer() || nuevo(), antes: [], despues: [] }))
  const set = useCallback((f, tag) => d({ t: 'set', f, tag, hora: Date.now() }), [])
  useEffect(() => { const t = setTimeout(() => guardar(s.g), 300); return () => clearTimeout(t) }, [s.g])
  useEffect(() => { const f = () => { if (location.hash.startsWith('#r=')) location.reload() }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => { scrollTo(0, 0) }, [regalo, prueba])

  const responder = () => {
    if (prueba) return setPrueba(false)
    const { para, de } = regalo.l
    if (s.g.l.para !== de || !s.antes.length) set(() => nuevo({ para: de, de: para }, -1))
    history.replaceState(null, '', location.pathname + location.search); setRegalo(null)
  }
  if (roto) return <main className="roto"><h1>Esta carta llegó incompleta</h1><p>Parece que el enlace se cortó al copiarlo. Pide que te lo manden otra vez, completo.</p><button className="boton" onClick={() => { history.replaceState(null, '', location.pathname); setRoto(false) }}>Entrar al taller</button></main>
  if (prueba) return <Regalo key="prueba" g={s.g} prueba onVolver={() => setPrueba(false)} onResponder={responder} />
  if (regalo) return <Regalo g={regalo} onResponder={responder} />
  return <Taller g={s.g} set={set} deshacer={() => d({ t: 'atras' })} rehacer={() => d({ t: 'adelante' })} puede={[s.antes.length > 0, s.despues.length > 0]} onProbar={() => setPrueba(true)} duenio={!fijo || new URLSearchParams(location.search).has('taller')} />
}

const raiz = createRoot(document.getElementById('raiz'))
fetch('./regalo.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null)).then(limpiar).catch(() => null).then(fijo => raiz.render(<App fijo={fijo} />))
