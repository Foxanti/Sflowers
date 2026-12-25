import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LETRAS, TINTAS, SOBRES, LACRES } from '../datos.js'
import { especies } from '../arte/ramo.js'
import { tono } from '../arte/pincel.js'
import { pintarEstampilla, pintarLacre, SELLO_W, SELLO_H } from '../arte/correo.js'
import { pintarHoja, AIRE } from '../arte/papel.js'

const letra = l => { const [, f, s, h] = LETRAS[l.letra]; return { fontFamily: `"${f}", serif`, fontSize: s, lineHeight: h } }

export function Hoja({ l, ramo, ejemplo }) {
  const [, f, s, h] = LETRAS[l.letra], tinta = l.hoja === 'noche' ? (l.tinta === 'blanca' ? TINTAS.blanca[1] : '#f7e6b8') : l.tinta === 'blanca' && l.hoja !== 'kraft' ? '#8a8478' : TINTAS[l.tinta][1]
  const ren = Math.round(s * h), caja = useRef(), pliego = useRef(), cv = useRef(), flores = especies(ramo), clave = l.hoja + ren + flores.map(e => e.id + e.col)
  useLayoutEffect(() => {
    const pinta = () => {
      const W = caja.current.offsetWidth, H = caja.current.offsetHeight, c = cv.current, d = Math.min(2, devicePixelRatio || 1, 8000 / H)
      if (!W) return
      c.width = Math.round((W + AIRE * 2) * d); c.height = Math.round((H + AIRE * 2) * d)
      const x = c.getContext('2d'); x.scale(d, d); x.translate(AIRE, AIRE); pintarHoja(x, l.hoja, W, H, flores, { ren, x0: pliego.current.offsetLeft, y0: pliego.current.offsetTop })
    }
    pinta(); const ro = new ResizeObserver(pinta); ro.observe(caja.current); return () => ro.disconnect()
  }, [clave])
  return (
    <article ref={caja} className="hoja" style={{ ...letra(l), color: tinta, '--ren': ren + 'px' }}>
      <canvas ref={cv} className="papel" aria-hidden="true" />
      <div ref={pliego} className="pliego" style={{ lineHeight: ren + 'px' }}>
        {l.fecha && <p className="fecha">{l.fecha}</p>}
        {(l.para || ejemplo) && <p>{l.para || 'Para quien sea'}:</p>}
        <div className={'texto' + (!l.text && ejemplo ? ' vacio' : '')}>{l.text || (ejemplo ? 'Aquí irá apareciendo tu carta mientras la escribes.' : '')}</div>
        {l.de && <p className="firma" style={{ fontFamily: `"${f}", serif` }}>{l.de}</p>}
      </div>
    </article>
  )
}

// Dibuja en un lienzo y lo repite cuando la tipografía termina de cargar.
function Lienzo({ w, h, clave, pinta }) {
  const cv = useRef()
  useEffect(() => {
    let vivo = true
    const f = () => { const c = cv.current; if (!vivo || !c) return; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.scale(c.width / w, c.height / h); pinta(x) }
    document.fonts.load('20px "Yeseva One"').then(f, f)
    return () => { vivo = false }
  }, [clave])
  return <canvas ref={cv} width={w * 2} height={h * 2} aria-hidden="true" />
}
// Muestra pequeña de un papel, para elegirlo.
export function MiniHoja({ tipo, ramo }) {
  const flores = especies(ramo)
  return <Lienzo w={288} h={334} clave={tipo + flores.map(e => e.id + e.col)} pinta={x => { x.translate(AIRE, AIRE); pintarHoja(x, tipo, 200, 246, flores) }} />
}
export const inicialDe = l => [...l.de.trim()][0]?.toUpperCase()

export function Lacre({ color, inicial, estilo = 'clásico' }) {
  return <Lienzo w={240} h={240} clave={[color, inicial, estilo].join()} pinta={x => { x.translate(120, 116); pintarLacre(x, estilo, LACRES[color][1], inicial) }} />
}

export function Estampilla({ g, tipo = 'ramo' }) {
  const clave = tipo + (tipo === 'inicial' ? inicialDe(g.l) : tipo === 'ramo' ? JSON.stringify(g.b) + g.l.text + g.l.letra : tipo === 'paisaje' ? g.b.bg + JSON.stringify(especies(g.b)[0] || '') : '')
  return <Lienzo w={SELLO_W} h={SELLO_H} clave={clave} pinta={x => pintarEstampilla(x, tipo, g, inicialDe(g.l))} />
}

// Matasellos de tinta, con la fecha de la carta.
const Matasellos = ({ fecha }) => (
  <svg className="matasello" viewBox="0 0 230 96" aria-hidden="true">
    <defs><path id="mt-a" d="M14 48a34 34 0 0 1 68 0" /><path id="mt-b" d="M9 48a39 39 0 0 0 78 0" /></defs>
    <g fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="48" cy="48" r="45" /><circle cx="48" cy="48" r="42" strokeWidth=".8" /><circle cx="48" cy="48" r="28" />
      {[18, 30, 42, 54, 66, 78].map(y => <path key={y} strokeWidth="2.4" d={`M${98 - Math.abs(48 - y) * 0.16} ${y}q16-9 32 0t32 0t32 0t32 0`} />)}</g>
    <g fill="currentColor" fontFamily="Alegreya Sans, sans-serif" fontWeight="700" fontSize="10.5" textAnchor="middle"><text letterSpacing="1"><textPath href="#mt-a" startOffset="50%">FLORES BONITAS</textPath></text><text letterSpacing="1"><textPath href="#mt-b" startOffset="50%">CON CARIÑO</textPath></text></g>
    <g fill="currentColor" fontFamily="Alegreya Sans, sans-serif" fontWeight="700" textAnchor="middle">{sello3(fecha).map((t, i) => <text key={i} x="48" y={[39, 53, 65][i]} fontSize={[11, 14, 11][i]}>{t}</text>)}</g>
  </svg>
)
// «25 de diciembre de 2026» → DIC, 25, 2026
const sello3 = f => { const m = (f || '').match(/^(\d{1,2}) de (\p{L}+) de (\d{4})$/u); return m ? [m[2].slice(0, 3).toUpperCase(), m[1], m[3]] : ['', '♥', ''] }

// Sobre con dos caras: dirección y sello. onAbierto se llama cuando la solapa termina de abrirse.
export function Sobre({ g, onAbierto, estatico }) {
  const [paso, setPaso] = useState(0), m = SOBRES[g.e.c][1], claro = ['blanco', 'kraft', 'rosa', 'lila'].includes(g.e.c)
  const inicial = inicialDe(g.l)
  const abre = () => { setPaso(2); setTimeout(() => onAbierto?.(), 1250) }
  return (
    <div className="sobre-zona">
      <div className={'sobre p' + paso} style={{ '--s': m, '--so': tono(m, -0.07), '--soo': tono(m, -0.13), '--sc': tono(m, 0.05), '--tinta': claro ? '#26356f' : '#fdf6e6' }}>
        <button className="cara frente" onClick={() => setPaso(1)} disabled={paso > 0} aria-label={`Sobre para ${g.l.para || 'ti'}. Dale la vuelta`}>
          <span className="estampilla"><Estampilla g={g} tipo={g.e.estampilla} /></span>
          <Matasellos fecha={g.l.fecha} />
          <span className="direccion" style={{ fontFamily: `"${LETRAS[g.l.letra][1]}", serif`, '--e': LETRAS[g.l.letra][2] > 25 ? 1.25 : 1 }}><small>Para</small>{g.l.para || 'ti'}</span>
        </button>
        <div className="cara dorso">
          <div className="interior" /><div className="papelito" />
          <div className="lado izq" /><div className="lado der" /><div className="abajo" />
          <div className="solapa"><div className="s-fuera" /><div className="s-dentro" /></div>
          <button className="lacre" onClick={abre} disabled={paso !== 1} aria-label="Romper el sello y abrir la carta"><Lacre color={g.e.s} inicial={inicial} estilo={g.e.lacre || 'clásico'} /></button>
        </div>
      </div>
      {!estatico && <p className="pista" aria-live="polite">{['Toca el sobre para darle la vuelta', 'Rompe el sello', ' '][paso]}</p>}
      {estatico && <button className="boton claro" onClick={() => setPaso(p => (p ? 0 : 1))}>{paso ? 'Ver la dirección' : 'Ver el sello'}</button>}
    </div>
  )
}
