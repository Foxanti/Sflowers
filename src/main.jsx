import { useCallback, useEffect, useReducer, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/yeseva-one/latin-400.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-400-italic.css'
import '@fontsource/alegreya-sans/latin-700.css'
import '@fontsource/italianno/latin-400.css'
import '@fontsource/great-vibes/latin-400.css'
import '@fontsource/eb-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/playfair-display/latin-400.css'
import '@fontsource/arimo/latin-400.css'
import './estilos.css'
import { descifrar, traerCarta, leer, guardar, nuevo } from './datos.js'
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

function App() {
  const llegada = () => { const m = location.hash.match(/^#r=(.+)/); return m ? descifrar(m[1]) : null }
  const [regalo, setRegalo] = useState(llegada), [prueba, setPrueba] = useState(false)
  const [clave, setClave] = useState(() => (regalo ? null : new URLSearchParams(location.search).get('c'))), [intento, setIntento] = useState(0)
  // roto: 'cortado' | 'perdido' | 'red' | ''
  const [roto, setRoto] = useState(() => (location.hash.startsWith('#r=') && !regalo ? 'cortado' : ''))
  useEffect(() => {
    if (!clave) return
    let vivo = true
    setRoto(''); traerCarta(clave).then(g => { if (!vivo) return; if (g) { setRegalo(g); setClave(null) } else setRoto('perdido') }, () => vivo && setRoto('red'))
    return () => { vivo = false }
  }, [clave, intento])
  const [s, d] = useReducer(historia, null, () => ({ g: leer() || nuevo(), antes: [], despues: [] }))
  const set = useCallback((f, tag) => d({ t: 'set', f, tag, hora: Date.now() }), [])
  useEffect(() => { const t = setTimeout(() => guardar(s.g), 300); return () => clearTimeout(t) }, [s.g])
  useEffect(() => { const f = () => { if (location.hash.startsWith('#r=')) location.reload() }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => { scrollTo(0, 0) }, [regalo, prueba])

  const responder = () => {
    if (prueba) return setPrueba(false)
    const { para, de } = regalo.l
    if (s.g.l.para !== de || !s.antes.length) set(() => nuevo({ para: de, de: para }))
    history.replaceState(null, '', location.pathname); setRegalo(null)
  }
  const alTaller = () => { history.replaceState(null, '', location.pathname); setClave(null); setRoto('') }
  if (roto) {
    const [t, x] = { cortado: ['Esta carta llegó incompleta', 'Parece que el enlace se cortó al copiarlo. Pide que te lo manden otra vez, completo.'], perdido: ['No encontramos esta carta', 'Revisa que el enlace esté completo, o pide que te lo manden otra vez.'], red: ['La carta no pudo abrirse', 'Puede ser la conexión. La carta sigue guardada: inténtalo de nuevo.'] }[roto]
    return <main className="roto"><h1>{t}</h1><p>{x}</p>{roto === 'red' ? <button className="boton" onClick={() => setIntento(n => n + 1)}>Intentar de nuevo</button> : <button className="boton" onClick={alTaller}>Entrar al taller</button>}</main>
  }
  if (clave) return <main className="cargando" role="status">Tu carta está llegando…</main>
  if (prueba) return <Regalo key="prueba" g={s.g} prueba onVolver={() => setPrueba(false)} onResponder={responder} />
  if (regalo) return <Regalo g={regalo} onResponder={responder} />
  return <Taller g={s.g} set={set} deshacer={() => d({ t: 'atras' })} rehacer={() => d({ t: 'adelante' })} puede={[s.antes.length > 0, s.despues.length > 0]} onProbar={() => setPrueba(true)} />
}

createRoot(document.getElementById('raiz')).render(<App />)
