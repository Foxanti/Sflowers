import { useState } from 'react'
import { LETRAS, TINTAS, SOBRES, LACRES } from '../datos.js'
import { especies } from '../arte/ramo.js'
import { tono } from '../arte/pincel.js'
import { Flor } from './Escena.jsx'

const letra = l => { const [, f, s, h] = LETRAS[l.letra]; return { fontFamily: `"${f}", cursive`, fontSize: s, lineHeight: h } }

export function Hoja({ l, ramo, ejemplo }) {
  const [, f, s, h] = LETRAS[l.letra], tinta = l.hoja === 'noche' ? (l.tinta === 'blanca' ? TINTAS.blanca[1] : '#f7e6b8') : l.tinta === 'blanca' && l.hoja !== 'kraft' ? '#8a8478' : TINTAS[l.tinta][1]
  const flor = especies(ramo)[0]
  return (
    <article className={'hoja ' + l.hoja} style={{ ...letra(l), color: tinta, '--ren': Math.round(s * h) + 'px' }}>
      <div className="pliego" style={{ lineHeight: Math.round(s * h) + 'px' }}>
        {l.fecha && <p className="fecha">{l.fecha}</p>}
        {(l.para || ejemplo) && <p>{l.para || 'Para quien sea'}:</p>}
        <div className={'texto' + (!l.text && ejemplo ? ' vacio' : '')}>{l.text || (ejemplo ? 'Aquí irá apareciendo tu carta mientras la escribes.' : '')}</div>
        {l.de && <p className="firma" style={{ fontFamily: `"${f}", cursive` }}>{l.de}</p>}
      </div>
      {flor && <span className="prensada"><Flor id={flor.id} col={flor.col} v={flor.v} px={92} /></span>}
    </article>
  )
}

export function Lacre({ color, inicial, estilo = 'clásico' }) {
  const m = LACRES[color][1]
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden="true">
      <defs><radialGradient id={'lac' + color} cx=".35" cy=".3" r=".85"><stop offset="0" stopColor={tono(m, 0.16)} /><stop offset=".6" stopColor={m} /><stop offset="1" stopColor={tono(m, -0.12)} /></radialGradient></defs>
      <path d="M2-54C24-58 44-44 50-24C60-4 54 20 42 36C30 54 6 56-12 52C-36 52-52 34-52 12C-60-10-48-36-30-44C-20-52-10-52 2-54Z" fill={`url(#lac${color})`} />
      <circle r="36" fill={tono(m, -0.04)} stroke={tono(m, -0.14)} strokeWidth="3" /><circle r="36" cx="1" cy="1.6" fill="none" stroke={tono(m, 0.2)} strokeWidth="1.4" opacity=".8" />
      {estilo === 'corazón' && <path d="M0 20C-8 13-29-2-29-18C-29-34-10-38 0-24C10-38 29-34 29-18C29-2 8 13 0 20Z" fill={tono(m, 0.18)} stroke={tono(m, -0.14)} strokeWidth="2" />}
      {estilo === 'estrella' && <path d="M0-27L7-9L27-8L11 5L16 25L0 14L-16 25L-11 5L-27-8L-7-9Z" fill={tono(m, 0.18)} stroke={tono(m, -0.14)} strokeWidth="2" />}
      {estilo === 'floral' && [0, 72, 144, 216, 288].map(a => <ellipse key={a} rx="8" ry="13" cy="-14" transform={`rotate(${a})`} fill={tono(m, 0.14)} stroke={tono(m, -0.14)} />)}
      {estilo === 'real' && <><path d="M-23 13L-18-15L-7-1L0-18L8-1L19-15L23 13Z" fill={tono(m, 0.18)} stroke={tono(m, -0.14)} strokeWidth="2" /><rect x="-23" y="13" width="46" height="8" rx="4" fill={tono(m, 0.12)} /></>}
      {estilo === 'clásico' && (inicial ? <text y="17" textAnchor="middle" fontFamily="Yeseva One, serif" fontSize="46" fill={tono(m, 0.2)} stroke={tono(m, -0.16)} strokeWidth=".8">{inicial}</text>
        : [0, 72, 144, 216, 288].map(a => <ellipse key={a} rx="8" ry="13" cy="-14" transform={`rotate(${a})`} fill={tono(m, 0.14)} stroke={tono(m, -0.14)} />))}
    </svg>
  )
}

// Sobre con dos caras: dirección y sello. onAbierto se llama cuando la solapa termina de abrirse.
export function Sobre({ g, onAbierto, estatico }) {
  const [paso, setPaso] = useState(0), m = SOBRES[g.e.c][1], claro = ['blanco', 'kraft', 'rosa', 'lila'].includes(g.e.c)
  const sello = especies(g.b)[0], inicial = [...g.l.de.trim()][0]?.toUpperCase()
  const estampilla = g.e.estampilla || 'ramo'
  const Estampilla = () => {
    if (estampilla === 'corazón') return <svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M0 34C-13 23-42 5-42-17C-42-36-21-43-8-29L0-19L8-29C21-43 42-36 42-17C42 5 13 23 0 34Z" fill="#fff5f5" stroke="#a8182c" strokeWidth="5" /></svg>
    if (estampilla === 'sol') return <svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="20" fill="#f4c62e" /><g stroke="#d49a16" strokeWidth="6">{[0,45,90,135,180,225,270,315].map(a => <path key={a} d="M0-31V-43" transform={`rotate(${a})`} />)}</g></svg>
    if (estampilla === 'estrella') return <svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M0-42L12-14L42-12L18 6L26 36L0 20L-26 36L-18 6L-42-12L-12-14Z" fill="#fff8dc" stroke="#b58b2c" strokeWidth="4" /></svg>
    if (estampilla === 'inicial') return <span className="sello-inicial">{inicial || '♥'}</span>
    return sello && <Flor id={sello.id} col={sello.col} v={sello.v} px={74} />
  }
  const abre = () => { setPaso(2); setTimeout(() => onAbierto?.(), 1250) }
  return (
    <div className="sobre-zona">
      <div className={'sobre p' + paso} style={{ '--s': m, '--so': tono(m, -0.07), '--soo': tono(m, -0.13), '--sc': tono(m, 0.05), '--tinta': claro ? '#26356f' : '#fdf6e6' }}>
        <button className="cara frente" onClick={() => setPaso(1)} disabled={paso > 0} aria-label={`Sobre para ${g.l.para || 'ti'}. Dale la vuelta`}>
          <span className={`estampilla estampilla-${estampilla}`}><span><Estampilla /></span></span>
          <svg className="matasello" viewBox="0 0 150 60" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="32" cy="30" r="25" /><circle cx="32" cy="30" r="17" />{[14, 24, 34, 44].map(y => <path key={y} d={`M60 ${y}q12-7 24 0t24 0t24 0`} />)}</g></svg>
          <span className="direccion" style={{ fontFamily: `"${LETRAS[g.l.letra][1]}", cursive` }}><small>Para</small>{g.l.para || 'ti'}</span>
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
