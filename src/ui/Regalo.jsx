import { useEffect, useRef, useState } from 'react'
import { especies, oscuro } from '../arte/ramo.js'
import { FLOR } from '../arte/flores.js'
import { cartaPapel } from '../datos.js'
import { Escena, Fondo, Flor, fotoRamo, bajar } from './Escena.jsx'
import { Hoja, Sobre } from './Papel.jsx'

export const VISTA = import.meta.env.VITE_VISTA === '1'

export default function Regalo({ g, prueba, onVolver, onResponder }) {
  const [abierto, setAbierto] = useState(false), [toque, setToque] = useState(null), arriba = useRef()
  const lista = especies(g.b)
  useEffect(() => { document.title = g.l.para ? `Una carta para ${g.l.para}` : 'Tienes una carta'; return () => { document.title = 'Carta en flor' } }, [g.l.para])
  useEffect(() => { if (abierto) { scrollTo(0, 0); arriba.current?.focus({ preventScroll: true }) } }, [abierto])
  return (
    <main className={'regalo' + (oscuro(g.b.bg) ? ' de-noche' : '')}>
      <Fondo bg={g.b.bg} />
      {prueba && <button className="boton claro volver" onClick={onVolver}>Volver al taller</button>}
      {!abierto ? <Sobre g={g} onAbierto={() => setAbierto(true)} /> : (
        <div className="abierto">
          <div className="dos" tabIndex={-1} ref={arriba}>
            <div className="lado-ramo">
              <Escena ramo={g.b} carta={cartaPapel(g.l)} brota onElegir={(i, p) => setToque(i < 0 ? null : { ...p, id: g.b.items[i].id })} elegida={-1} etiqueta={'Ramo con ' + lista.map(e => FLOR[e.id].n).join(', ')}>
                {toque && <div className="etiqueta" style={{ left: `clamp(110px, ${toque.x}px, calc(100% - 110px))`, top: toque.y }} role="status"><b>{FLOR[toque.id].n}</b><span>{FLOR[toque.id].di}</span></div>}
              </Escena>
            </div>
            <div className="lado-carta"><Hoja l={g.l} ramo={g.b} /></div>
          </div>
          {lista.length > 0 && <section className="dicen">
            <h2>Lo que dice tu ramo</h2>
            <ul>{lista.map(e => <li key={e.id}><Flor id={e.id} col={e.col} v={e.v} px={104} /><div><q>{FLOR[e.id].di}</q><span>{FLOR[e.id].n}</span><i lang="la">{FLOR[e.id].lat}</i></div></li>)}</ul>
          </section>}
          <section className="ahora">
            <h2>Ahora te toca a ti</h2>
            <p>Hay 45 flores esperando en el taller. Arma el ramo que quieras y mándalo con una carta{g.l.de ? `, a ${g.l.de} o a quien tú quieras` : ''}.</p>
            <div className="fila"><button className="boton" onClick={onResponder}>{g.l.de ? `Responder a ${g.l.de}` : 'Armar mi ramo'}</button>
              {!VISTA && <button className="boton claro" onClick={async () => bajar(await fotoRamo(g.b, cartaPapel(g.l)), 'mi-ramo.png')}>Guardar foto del ramo</button>}</div>
          </section>
        </div>)}
    </main>
  )
}
