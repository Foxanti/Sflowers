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

export function Lacre({ color, inicial }) {
  const m = LACRES[color][1]
  return (
    <svg viewBox="-60 -60 120 120" aria-hidden="true">
      <defs><radialGradient id={'lac' + color} cx=".35" cy=".3" r=".85"><stop offset="0" stopColor={tono(m, 0.16)} /><stop offset=".6" stopColor={m} /><stop offset="1" stopColor={tono(m, -0.12)} /></radialGradient></defs>
      <path d="M2-54C24-58 44-44 50-24C60-4 54 20 42 36C30 54 6 56-12 52C-36 52-52 34-52 12C-60-10-48-36-30-44C-20-52-10-52 2-54Z" fill={`url(#lac${color})`} />
      <circle r="36" fill={tono(m, -0.04)} stroke={tono(m, -0.14)} strokeWidth="3" /><circle r="36" cx="1" cy="1.6" fill="none" stroke={tono(m, 0.2)} strokeWidth="1.4" opacity=".8" />
      {inicial ? <text y="17" textAnchor="middle" fontFamily="Yeseva One, serif" fontSize="46" fill={tono(m, 0.2)} stroke={tono(m, -0.16)} strokeWidth=".8">{inicial}</text>
        : [0, 72, 144, 216, 288].map(a => <ellipse key={a} rx="8" ry="13" cy="-14" transform={`rotate(${a})`} fill={tono(m, 0.14)} stroke={tono(m, -0.14)} />)}
    </svg>
  )
}

// Sobre con dos caras: dirección y sello. onAbierto se llama cuando la solapa termina de abrirse.
export function Sobre({ g, onAbierto, estatico }) {
  const [paso, setPaso] = useState(0), m = SOBRES[g.e.c][1], claro = ['blanco', 'kraft', 'rosa', 'lila'].includes(g.e.c)
  const sello = especies(g.b)[0], inicial = [...g.l.de.trim()][0]?.toUpperCase()
  const abre = () => { setPaso(2); setTimeout(() => onAbierto?.(), 1250) }
  return (
    <div className="sobre-zona">
      <div className={'sobre p' + paso} style={{ '--s': m, '--so': tono(m, -0.07), '--soo': tono(m, -0.13), '--sc': tono(m, 0.05), '--tinta': claro ? '#26356f' : '#fdf6e6' }}>
        <button className="cara frente" onClick={() => setPaso(1)} disabled={paso > 0} aria-label={`Sobre para ${g.l.para || 'ti'}. Dale la vuelta`}>
          <span className="estampilla"><span>{sello && <Flor id={sello.id} col={sello.col} v={sello.v} px={74} />}</span></span>
          <svg className="matasello" viewBox="0 0 150 60" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="32" cy="30" r="25" /><circle cx="32" cy="30" r="17" />{[14, 24, 34, 44].map(y => <path key={y} d={`M60 ${y}q12-7 24 0t24 0t24 0`} />)}</g></svg>
          <span className="direccion" style={{ fontFamily: `"${LETRAS[g.l.letra][1]}", cursive` }}><small>Para</small>{g.l.para || 'ti'}</span>
        </button>
        <div className="cara dorso">
          <div className="interior" /><div className="papelito" />
          <div className="lado izq" /><div className="lado der" /><div className="abajo" />
          <div className="solapa"><div className="s-fuera" /><div className="s-dentro" /></div>
          <button className="lacre" onClick={abre} disabled={paso !== 1} aria-label="Romper el sello y abrir la carta"><Lacre color={g.e.s} inicial={inicial} /></button>
        </div>
      </div>
      {!estatico && <p className="pista" aria-live="polite">{['Toca el sobre para darle la vuelta', 'Rompe el sello', ' '][paso]}</p>}
      {estatico && <button className="boton claro" onClick={() => setPaso(p => (p ? 0 : 1))}>{paso ? 'Ver la dirección' : 'Ver el sello'}</button>}
    </div>
  )
}
