import { useEffect, useMemo, useRef, useState } from 'react'
import { FLORES, FLOR, CLASES, COLORES } from '../arte/flores.js'
import { PAPELES, TINTES, CINTAS, PAISAJES, LISOS, sorpresa, agregar, ordenar, especies, MAX } from '../arte/ramo.js'
import { LETRAS, HOJAS, TINTAS, SOBRES, LACRES, ESTILOS_LACRE, ESTAMPILLAS, cifrar, compacto, cartaPapel } from '../datos.js'
import { Escena, Fondo, Flor, MiniRamo, MiniFondo, fotoRamo, bajar } from './Escena.jsx'
import { Hoja, Sobre } from './Papel.jsx'
import { VISTA } from './Regalo.jsx'

const Ico = ({ d }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const I = {
  atras: 'M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6', adelante: 'm15 7 5 5-5 5M20 12H10a6 6 0 0 0-6 6', mas: 'M12 5v14M5 12h14', menos: 'M5 12h14', izq: 'M4 5v5h5M4.5 10a8 8 0 1 1-.5 4', der: 'M20 5v5h-5M19.5 10a8 8 0 1 0 .5 4',
  frente: 'M12 19V5M6 11l6-6 6 6', fondo: 'M12 5v14M6 13l6 6 6-6', copia: 'M9 9h11v11H9zM5 15H4V4h11v1', borra: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13'
}
const Boton = ({ i, t, ...r }) => <button className="ico" aria-label={t} title={t} {...r}><Ico d={I[i]} /></button>

const Colores = ({ lista, op, v, on, t }) => (
  <div className="muestras" role="group" aria-label={t}>{op.map(k => <button key={k} className="muestra" style={{ '--c': lista[k][1] }} aria-pressed={v === k} aria-label={lista[k][0]} title={lista[k][0]} onClick={() => on(k)} />)}</div>
)
const Grupo = ({ t, children }) => <section className="grupo"><h3>{t}</h3>{children}</section>

const PASOS = { flores: 'Flores', envoltorio: 'Envoltorio', fondo: 'Fondo', carta: 'Carta', enviar: 'Enviar' }
const sin = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function Taller({ g, set, deshacer, rehacer, puede, onProbar, duenio }) {
  const [paso, setPaso] = useState('flores'), [sel, setSel] = useState(-1), [clase, setClase] = useState('todas'), [busca, setBusca] = useState(''), [aviso, setAviso] = useState(''), [colDe, setColDe] = useState({})
  const [foto, setFoto] = useState(null), [fotoUrl, setFotoUrl] = useState('')
  const panel = useRef(), { b, l, e } = g, carta = useMemo(() => cartaPapel(l), [l.text, l.letra]), it = b.items[sel]
  useEffect(() => { panel.current.scrollTop = 0; setSel(-1); setAviso('') }, [paso])
  useEffect(() => { if (sel >= b.items.length) setSel(-1) }, [b.items.length])
  useEffect(() => {
    if (!foto) { setFotoUrl(''); return }
    const url = URL.createObjectURL(foto)
    setFotoUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [foto])

  const B = (x, tag) => set(p => ({ ...p, b: { ...p.b, ...(typeof x === 'function' ? x(p.b) : x) } }), tag)
  const W = x => B(p => ({ w: { ...p.w, ...x } })), L = (x, tag) => set(p => ({ ...p, l: { ...p.l, ...x } }), tag), E = x => set(p => ({ ...p, e: { ...p.e, ...x } }))
  const cambia = (x, tag) => B(p => ({ items: p.items.map((i, n) => (n === sel ? { ...i, ...x } : i)) }), tag)
  const pon = id => {
    if (b.items.length >= MAX) return setAviso(`Ya hay ${MAX} flores: no cabe ni una más. Quita alguna para seguir.`)
    const items = agregar(b.items, id, colDe[id] || FLOR[id].col[0]); setAviso(''); B({ items }); setSel(items.findIndex(i => !b.items.includes(i)))
  }
  const quita = () => { B(p => ({ items: p.items.filter((_, n) => n !== sel) })); setSel(-1) }
  const capa = d => { const n = [...b.items], [x] = n.splice(sel, 1), j = d > 0 ? n.length : 0; n.splice(j, 0, x); B({ items: n }); setSel(j) }
  const duplica = () => { if (b.items.length >= MAX) return; const n = [...b.items]; n.splice(sel + 1, 0, { ...it, x: Math.min(940, it.x + 70), y: Math.min(780, it.y + 30), v: (it.v + 1) % 4 }); B({ items: n }); setSel(sel + 1) }
  const tecla = ev => {
    if (!it) return
    const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[ev.key]
    if (d) { ev.preventDefault(); cambia({ x: Math.min(940, Math.max(60, it.x + d[0])), y: Math.min(780, Math.max(90, it.y + d[1])) }, 'tecla') }
    if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); quita() }
    if (ev.key === 'Escape') setSel(-1)
  }
  const siguiente = id => { const n = b.items.map((x, i) => (x.id === id ? i : -1)).filter(i => i >= 0); setSel(n[(n.indexOf(sel) + 1) % n.length]) }

  const q = sin(busca.trim()), visibles = FLORES.filter(f => (clase === 'todas' || f.clase === clase) && (!q || sin(f.n + ' ' + f.lat).includes(q)))
  const enlace = () => location.origin + location.pathname + '#r=' + cifrar(g)
  const mensaje = () => `${l.para ? l.para + ', te' : 'Te'} mandé flores y una carta. Ábrela aquí: `
  const copiar = async () => { try { await navigator.clipboard.writeText(enlace()); setAviso('Enlace copiado. Pégalo en el chat de quien quieras.') } catch { setAviso('El navegador no dejó copiar. Usa el botón de compartir.') } }
  const adjuntar = ev => {
    const archivo = ev.target.files?.[0]
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) { setAviso('Selecciona una imagen.'); ev.target.value = ''; return }
    if (archivo.size > 10 * 1024 * 1024) { setAviso('La foto no puede superar 10 MB.'); ev.target.value = ''; return }
    const img = new Image()
    const url = URL.createObjectURL(archivo)
    img.onload = () => {
      const max = 900, escala = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * escala); c.height = Math.round(img.height * escala)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      c.toBlob(blob => {
        if (!blob) return
        setFoto(new File([blob], 'foto-carta.jpg', { type: 'image/jpeg' }))
        set(p => ({ ...p, p: { foto: c.toDataURL('image/jpeg', 0.76) } }))
      }, 'image/jpeg', 0.76)
      URL.revokeObjectURL(url)
    }
    img.onerror = () => { URL.revokeObjectURL(url); setAviso('No se pudo leer esa imagen.') }
    img.src = url
  }
  const compartir = async () => {
    if (!navigator.share) { await copiar(); return }
    const datos = { title: 'Una carta para ti', text: mensaje(), url: enlace() }
    if (foto) {
      try {
        if (navigator.canShare && navigator.canShare({ files: [foto] })) datos.files = [foto]
      } catch { /* compartir sin archivo */ }
    }
    try { await navigator.share(datos) } catch (error) { if (error.name !== 'AbortError') setAviso('El navegador no pudo abrir las opciones para compartir.') }
  }

  return (
    <main className="taller">
      <div className={'mesa en-' + paso}>
        <Fondo bg={b.bg} />
        <header><h1>Carta en flor</h1>
          <div className="fila"><Boton i="atras" t="Deshacer" onClick={() => { setSel(-1); deshacer() }} disabled={!puede[0]} /><Boton i="adelante" t="Rehacer" onClick={() => { setSel(-1); rehacer() }} disabled={!puede[1]} /></div></header>
        {paso === 'carta' ? <div className="vista-carta"><Hoja l={l} ramo={b} ejemplo /></div> : paso === 'enviar' ? <Sobre g={g} estatico /> : (
          <Escena ramo={b} carta={carta} elegida={sel} onElegir={setSel} onMover={(i, x, y) => B(p => ({ items: p.items.map((o, n) => (n === i ? { ...o, x, y } : o)) }), 'mover' + i)} onTecla={tecla} etiqueta={`Tu ramo, con ${b.items.length} flores. Elige una y muévela con las flechas.`}>
            {!b.items.length && <p className="nada">Tu ramo está vacío. Toca una flor de la lista para ponerla aquí.</p>}
          </Escena>)}
        {['flores', 'envoltorio', 'fondo'].includes(paso) && <div className="barra">
          {it ? <>
            <Colores t={`Color de ${FLOR[it.id].n}`} lista={COLORES} op={FLOR[it.id].col} v={it.col} on={k => { cambia({ col: k }); setColDe(c => ({ ...c, [it.id]: k })) }} />
            <div className="fila"><Boton i="menos" t="Más pequeña" onClick={() => cambia({ s: Math.max(0.5, it.s - 0.08) }, 'tam')} /><Boton i="mas" t="Más grande" onClick={() => cambia({ s: Math.min(1.6, it.s + 0.08) }, 'tam')} /><Boton i="izq" t="Girar a la izquierda" onClick={() => cambia({ rot: (it.rot - 0.15) % 6.283 }, 'giro')} /><Boton i="der" t="Girar a la derecha" onClick={() => cambia({ rot: (it.rot + 0.15) % 6.283 }, 'giro')} /><Boton i="frente" t="Traer adelante" onClick={() => capa(1)} /><Boton i="fondo" t="Mandar atrás" onClick={() => capa(-1)} /><Boton i="copia" t="Duplicar" onClick={duplica} /><Boton i="borra" t="Quitar" onClick={quita} /></div>
          </> : <div className="fila"><button className="boton claro" onClick={() => B(sorpresa())}>Sorpréndeme</button><button className="boton claro" disabled={!b.items.length} onClick={() => B(p => ({ items: ordenar(p.items) }))}>Acomodar</button><button className="boton claro" disabled={!b.items.length} onClick={() => B({ items: [] })}>Vaciar</button></div>}
        </div>}
      </div>

      <div className="panel">
        <nav aria-label="Pasos">{Object.entries(PASOS).map(([k, t]) => <button key={k} aria-current={paso === k ? 'step' : undefined} onClick={() => setPaso(k)}>{t}</button>)}</nav>
        <div className="cuerpo" ref={panel}>
          {paso === 'flores' && <>
            <Grupo t="Elige flor por flor">
              <input id="busca" type="search" placeholder="Busca por nombre" aria-label="Buscar flores" value={busca} onChange={ev => setBusca(ev.target.value)} />
              <div className="chips">{Object.entries({ todas: 'Todas', ...CLASES }).map(([k, t]) => <button key={k} aria-pressed={clase === k} onClick={() => setClase(k)}>{t}</button>)}</div>
              {aviso && <p className="aviso" role="status">{aviso}</p>}
              <div className="flores">{visibles.map(f => <button key={f.id} onClick={() => pon(f.id)} aria-label={`Poner ${f.n}`}><Flor id={f.id} col={colDe[f.id] || f.col[0]} px={84} /><b>{f.n}</b></button>)}</div>
              {!visibles.length && <p>No encontré ninguna flor así. Prueba con otra palabra.</p>}
            </Grupo>
            {b.items.length > 0 && <Grupo t={`En tu ramo: ${b.items.length}`}><div className="chips">{especies(b).map(x => <button key={x.id} aria-pressed={it?.id === x.id} onClick={() => siguiente(x.id)}>{FLOR[x.id].n} × {x.n}</button>)}</div></Grupo>}
          </>}

          {paso === 'envoltorio' && <>
            <Grupo t="Envoltorio"><div className="papeles">{Object.entries(PAPELES).map(([k, t]) => <button key={k} aria-pressed={b.w.t === k} onClick={() => W({ t: k })}><MiniRamo ramo={{ items: [], w: { ...b.w, t: k }, bg: b.bg }} carta={carta} px={76} /><span>{t}</span></button>)}</div></Grupo>
            {b.w.t !== 'cinta' && <Grupo t="Color"><Colores t="Color del envoltorio" lista={TINTES} op={Object.keys(TINTES)} v={b.w.c} on={c => W({ c })} /></Grupo>}
            <Grupo t="Cinta"><div className="chips">{Object.entries(CINTAS).map(([k, t]) => <button key={k} aria-pressed={b.w.r === k} onClick={() => W({ r: k })}>{t}</button>)}</div><Colores t="Color de la cinta" lista={TINTES} op={Object.keys(TINTES)} v={b.w.rc} on={rc => W({ rc })} /></Grupo>
          </>}

          {paso === 'fondo' && <>
            <Grupo t="Paisajes"><div className="paisajes">{Object.entries(PAISAJES).map(([k, [t]]) => <button key={k} aria-pressed={b.bg === k} onClick={() => B({ bg: k })}><MiniFondo bg={k} /><span>{t}</span></button>)}</div></Grupo>
            <Grupo t="Colores lisos"><Colores t="Color liso para el fondo" lista={LISOS} op={Object.keys(LISOS)} v={b.bg} on={bg => B({ bg })} /></Grupo>
          </>}

          {paso === 'carta' && <>
            <div className="par"><label>Para<input id="para" maxLength={40} value={l.para} onChange={ev => L({ para: ev.target.value }, 'para')} autoComplete="off" /></label><label>De<input id="de" maxLength={40} value={l.de} onChange={ev => L({ de: ev.target.value }, 'de')} autoComplete="off" /></label></div>
            <label>Tu carta<textarea id="texto" rows={9} maxLength={3000} value={l.text} onChange={ev => L({ text: ev.target.value }, 'text')} placeholder="Escribe como le hablarías en persona." /></label>
            <Grupo t="Letra"><div className="chips letras">{Object.entries(LETRAS).map(([k, [t, f]]) => <button key={k} aria-pressed={l.letra === k} style={{ fontFamily: `"${f}"` }} onClick={() => L({ letra: k })}>{t}</button>)}</div></Grupo>
            <Grupo t="Papel de carta"><div className="chips">{Object.entries(HOJAS).map(([k, t]) => <button key={k} aria-pressed={l.hoja === k} onClick={() => L({ hoja: k, tinta: k === 'noche' ? 'blanca' : l.tinta === 'blanca' && k !== 'kraft' ? 'azul' : l.tinta })}>{t}</button>)}</div></Grupo>
            {l.hoja !== 'noche' && <Grupo t="Tinta"><Colores t="Color de la tinta" lista={TINTAS} op={Object.keys(TINTAS).filter(k => k !== 'blanca' || l.hoja === 'kraft')} v={l.tinta} on={tinta => L({ tinta })} /></Grupo>}
            <label>Fecha<input id="fecha" maxLength={40} value={l.fecha} onChange={ev => L({ fecha: ev.target.value }, 'fecha')} autoComplete="off" /></label>
          </>}

          {paso === 'enviar' && <>
            <Grupo t="Sobre"><Colores t="Color del sobre" lista={SOBRES} op={Object.keys(SOBRES)} v={e.c} on={c => E({ c })} /></Grupo>
            <Grupo t="Estampilla"><div className="chips">{Object.entries(ESTAMPILLAS).map(([k, t]) => <button key={k} aria-pressed={(e.estampilla || 'ramo') === k} onClick={() => E({ estampilla: k })}>{t}</button>)}</div></Grupo>
            <Grupo t="Sello de lacre"><Colores t="Color del sello" lista={LACRES} op={Object.keys(LACRES)} v={e.s} on={s => E({ s })} /><div className="chips">{Object.entries(ESTILOS_LACRE).map(([k, t]) => <button key={k} aria-pressed={(e.lacre || 'clásico') === k} onClick={() => E({ lacre: k })}>{t}</button>)}</div></Grupo>
            {!l.text.trim() && <p className="aviso">Todavía no has escrito la carta. <button className="liga" onClick={() => setPaso('carta')}>Escribirla</button></p>}
            <div className="acciones">
              <button className="boton" onClick={onProbar}>Ver cómo le llegará</button>
              {VISTA ? <p>Esta es una vista previa. Los botones para mandar el enlace y bajar la foto aparecen cuando la página está en Netlify.</p> : <>
                <button className="boton claro" onClick={copiar}>Copiar el enlace</button>
                <label className="adjunto"><span>Adjuntar foto <small>(opcional)</small></span><input type="file" accept="image/*" onChange={adjuntar} /></label>
                {fotoUrl && <div className="foto-adjunta"><img src={fotoUrl} alt="Vista previa de la foto adjunta" /><button type="button" className="liga" onClick={() => { setFoto(null); set(p => ({ ...p, p: null })) }}>Quitar foto</button></div>}
                <button className="boton claro" onClick={compartir}>Compartir</button>
                <button className="boton claro" onClick={async () => bajar(await fotoRamo(b, carta), 'ramo.png')}>Guardar foto del ramo</button></>}
              {aviso && <p className="aviso" role="status">{aviso}</p>}
            </div>
            {!VISTA && <p className="nota">El ramo y la carta viajan dentro del enlace. Quien tenga el enlace puede leerla.</p>}
            {duenio && !VISTA && <details><summary>Que tu página abra directo en esta carta</summary>
              <p>Así mandas la dirección corta de Netlify, sin el enlace largo.</p>
              <ol><li>Descarga este archivo.</li><li>Ponlo en la carpeta de la página, en lugar del <code>regalo.json</code> que ya está ahí.</li><li>Vuelve a subir la carpeta a Netlify.</li></ol>
              <button className="boton claro" onClick={() => bajar(new Blob([JSON.stringify(compacto(g), null, 1)], { type: 'application/json' }), 'regalo.json')}>Descargar regalo.json</button>
              <p>Para volver a este taller, agrega <code>?taller</code> al final de tu dirección.</p></details>}
          </>}
        </div>
      </div>
    </main>
  )
}
