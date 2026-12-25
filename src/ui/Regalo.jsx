import { useEffect, useRef, useState } from 'react'
import { especies } from '../arte/ramo.js'
import { FLOR } from '../arte/flores.js'
import { cartaPapel } from '../datos.js'
import { Escena, Fondo, Flor, fotoRamo, bajar } from './Escena.jsx'
import { Hoja, Sobre } from './Papel.jsx'

export const VISTA = import.meta.env.VITE_VISTA === '1'

// La foto adjunta, en un retrato junto al ramo. Al tocarla se ve en grande.
function Retrato({ foto, flores }) {
  const grande = useRef(), [r, setR] = useState(1), [a, b] = [flores[0], flores[1] || flores[0]]
  return <>
    <button className="retrato" style={{ '--r': r, '--raiz': Math.sqrt(r) }} onClick={() => grande.current.showModal()} aria-label="Ver la foto en grande">
      <span className="moldura"><span className="paspartu"><img src={foto} alt="Foto que acompaña la carta" onLoad={e => setR(Math.min(1.4, Math.max(0.72, e.target.naturalWidth / e.target.naturalHeight)))} /></span></span>
      {a && <span className="adorno uno"><Flor id="_hoja" col="" px={52} /><Flor id="_hoja" col="" v={1} px={52} /><Flor id={b.id} col={b.col} v={b.v} px={50} /><Flor id={a.id} col={a.col} v={a.v} px={66} /></span>}
    </button>
    <dialog className="grande" ref={grande} onClick={() => grande.current.close()} aria-label="Foto en grande"><img src={foto} alt="Foto que acompaña la carta" /><button className="boton claro" autoFocus>Cerrar</button></dialog>
  </>
}

export default function Regalo({ g, prueba, onVolver, onResponder }) {
  const [abierto, setAbierto] = useState(false), [toque, setToque] = useState(null), arriba = useRef()
  const lista = especies(g.b)
  useEffect(() => { document.title = g.l.para ? `Una carta para ${g.l.para}` : 'Tienes una carta'; return () => { document.title = 'Flores bonitas :3' } }, [g.l.para])
  useEffect(() => { if (abierto) { scrollTo(0, 0); arriba.current?.focus({ preventScroll: true }) } }, [abierto])
  return (
    <main className="regalo">
      <Fondo bg={g.b.bg} />
      {prueba && <button className="boton claro volver" onClick={onVolver}>Volver al taller</button>}
      {!abierto ? <Sobre g={g} onAbierto={() => setAbierto(true)} /> : (
        <div className="abierto">
          <div className="dos" tabIndex={-1} ref={arriba}>
            <div className={'lado-ramo' + (g.p?.foto ? ' con-foto' : '')}>
              <Escena ramo={g.b} carta={cartaPapel(g.l)} brota onElegir={(i, p) => setToque(i < 0 ? null : { ...p, id: g.b.items[i].id })} elegida={-1} etiqueta={'Ramo con ' + lista.map(e => FLOR[e.id].n).join(', ')}>
                {toque && <div className="etiqueta" style={{ left: `clamp(110px, ${toque.x}px, calc(100% - 110px))`, top: toque.y }} role="status"><b>{FLOR[toque.id].n}</b></div>}
              </Escena>
              {g.p?.foto && <Retrato foto={g.p.foto} flores={lista.filter(e => FLOR[e.id].clase === 'flor')} />}
            </div>
            <div className="lado-carta"><Hoja l={g.l} ramo={g.b} /></div>
          </div>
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
