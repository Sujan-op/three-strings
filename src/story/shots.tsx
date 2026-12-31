// The cut: one entry per shot. Times come from the narration (timeline.json), so re-timing the voice re-times the film.
import React from 'react';
import * as THREE from 'three';
import {Roblox, robloxPoint, type RobloxP} from '../engine/chars/roblox';
import {CLIPS} from '../library/animations/clips';
import {GodRays, FallingLeaves, DustMotes, GroundMist, ShockwaveRing, SparkBurst, ImpactBurst, Embers} from '../library/fx/fx';
import {Box, Ball, Bar, Guitar, Amp, Violin, Fiddler, Beam, std, glow, rnd, type V3} from './props';
import {Church, DrumKit, Moth, Wig} from './sets';
import T from './timeline.json';
import MOUTH from './mouth.json';

export const word = (line: number, k = 0) => T.words.filter((w) => w.l === line)[k];
const at = (line: number, k = 0) => word(line, k).s;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const mix3 = (a: V3, b: V3, u: number): V3 => [mix(a[0], b[0], u), mix(a[1], b[1], u), mix(a[2], b[2], u)];
const talk = (t: number) => (MOUTH as number[])[Math.floor(t * 30)] ?? 0;
const COLS = ['#4fe3ff', '#ff6ad5', '#ffd23f', '#7dff8a', '#b18cff', '#ff8a4a'];

export type Look = {tod: any; exposure: number; sun: number; hemi: number; fog: [string, number, number]; bg: string; bloom: number; dof: number; shadow: number};
export const LOOKS: Record<string, Look> = {
  town: {tod: 'golden', exposure: 1.0, sun: 1.0, hemi: 1.1, fog: ['#f2b98c', 18, 62], bg: '#ffd9a0', bloom: 0.5, dof: 1.4, shadow: 14},
  garage: {tod: 'rbxdayin', exposure: 0.7, sun: 0.35, hemi: 0.75, fog: ['#3a2a20', 9, 30], bg: '#2a1b12', bloom: 0.45, dof: 1.6, shadow: 5},
  dark: {tod: 'rbxnight', exposure: 0.55, sun: 0.12, hemi: 0.55, fog: ['#05081a', 4, 13], bg: '#05060f', bloom: 0.8, dof: 1.3, shadow: 6},
  stage: {tod: 'rbxnight', exposure: 0.72, sun: 0.22, hemi: 0.85, fog: ['#0a1030', 6, 17], bg: '#070a18', bloom: 0.55, dof: 1.4, shadow: 6},
  rock: {tod: 'rbxnight', exposure: 0.92, sun: 0.3, hemi: 1.05, fog: ['#180c28', 8, 20], bg: '#0c0818', bloom: 0.7, dof: 1.2, shadow: 6},
};
export type Shot = {
  at: number; set: 'town' | 'garage' | 'stage'; look: keyof typeof LOOKS; sign?: string[] | null;
  cam: [V3, V3]; to: [V3, V3]; fov: number; fov2?: number; roll?: number; shake?: number; flash?: boolean; tag?: string;
  act: (lt: number, u: number, t: number) => React.ReactNode;
};

/* ---- shared casts ---- */
const folk: [RobloxP['who'], number, number, number][] = [['maya', -1.35, 1.6, 0.25], ['nina', 1.35, 1.6, -0.25], ['dad', -1.55, -0.2, 0.2], ['mom', 1.55, -0.2, -0.2], ['sam', -1.4, -2.0, 0.15], ['shopkeeper', 1.4, -2.0, -0.15], ['teacher', -0.55, -3.0, 0], ['farmer', 0.65, -3.0, 0]];
const Band: React.FC<{t: number; expr?: any; skip?: string[]}> = ({t, expr = 'worried', skip = []}) => (<>
  {folk.filter((f) => !skip.includes(f[0])).map(([w, x, z, ry]) => <Fiddler key={w} bow={Math.sin(t * 5 + x) * 0.05} c={{who: w, p: [x, 0, z], ry, expr, t: t + x}} />)}</>);
/** Max holding the three-string guitar; strum = right-hand movement */
const Max: React.FC<{p: V3; ry?: number; expr?: any; t: number; strum?: number; nod?: number; tilt?: number; talk?: number; look?: number; g?: boolean}> =
  ({p, ry = 0, expr = 'worried', t, strum = 0, nod = 0, tilt = 0.06, look = 0, g = true}) => {
    const dy = Math.sin(t * 16) * 0.06 * strum;
    return (<>
      <Roblox c={{who: 'kid', p, ry, expr, t, nod, tilt, look, hands: g ? {l: [0.33, 0.88, 0.27], r: [-0.14, 0.7 + dy, 0.33]} : undefined}} />
      {g && <group position={p} rotation={[0, ry, 0]}><Guitar p={[-0.08, 0.74, 0.24]} r={[0, 0, 0.3]} /></group>}
    </>);
  };
const Grandpa: React.FC<{t: number; talk?: number; expr?: any}> = ({t, talk: m = 0, expr = 'smile'}) => (<>
  <Box s={[0.46, 0.4, 0.42]} p={[0.78, 0.2, -0.42]} m={std('#a2764a', 0.8)} />
  <Roblox c={{who: 'ollie', p: [0.78, 0, -0.36], ry: -0.4, sit: 1, sitFix: true, expr, look: -0.2, t, talk: m, nod: m * 0.08}} /></>);
const GarageAir: React.FC<{t: number}> = ({t}) => <DustMotes p={[0.3, 1.5, 0.2]} extent={[2, 1.8, 1.6]} count={70} t={t} size={0.016} />;
const conductor = (o: Partial<RobloxP> = {}): RobloxP => ({who: 'conductor', p: [0.08, 0, -0.3], ry: -0.08, expr: 'angry', t: 1, nod: 0.15, ...o});
const Baton: React.FC<{c: RobloxP; dir?: V3}> = ({c, dir = [-0.28, 0.48, 0.1]}) => { const h = robloxPoint(c, 'handR'); return <Bar a={h} b={[h[0] + dir[0], h[1] + dir[1], h[2] + dir[2]]} rad={0.016} m={glow('#f4f8ff', 3)} />; };
const Spot: React.FC<{i?: number; o?: number}> = ({i = 42, o = 0.07}) => (<>
  <Beam from={[0, 6.2, -1.2]} to={[0.08, 0, -0.3]} r={1.25} color="#9fc8ff" o={o} />
  <spotLight position={[0.6, 5, 1.2]} angle={0.42} penumbra={0.7} intensity={i} color="#cfe0ff" castShadow />
  <pointLight position={[-1.6, 2.2, -1.6]} intensity={22} color="#ff2a50" /><pointLight position={[1.7, 2.6, -1.5]} intensity={18} color="#4a7bff" />
</>);
const Warm: React.FC = () => (<><spotLight position={[0.8, 3.8, 2.4]} angle={0.55} penumbra={0.6} intensity={32} color="#ffe2b8" castShadow />
  <pointLight position={[-1.4, 1.8, -0.8]} intensity={14} color="#ff3a5a" /><pointLight position={[1.5, 2.0, -0.7]} intensity={14} color="#3a8cff" /></>);
/** orbs travelling from a to b (a stolen or returning voice) */
const Voice: React.FC<{a: V3; b: V3; u: number; color?: string; arc?: number; r?: number}> = ({a, b, u, color = '#ff6ad5', arc = 0.6, r = 0.07}) => (<>
  {Array.from({length: 12}, (_, k) => { const v = u - k * 0.035; if (v <= 0 || v >= 1) return null; const p = mix3(a, b, v);
    return <Ball key={k} rad={r * (1 - k / 14)} p={[p[0] + Math.sin(v * 14) * 0.04, p[1] + Math.sin(v * Math.PI) * arc, p[2]]} m={glow(color, 3)} />; })}</>);
const Jar: React.FC<{p: V3; color?: string; s?: number; full?: boolean}> = ({p, color = '#ff8a4a', s = 1, full = true}) => (<group position={p} scale={s}>
  {full && <Ball rad={0.1} p={[0, 0, 0]} m={glow(color, 2.6)} />}
  <mesh><cylinderGeometry args={[0.15, 0.15, 0.36, 24, 1, true]} /><meshStandardMaterial color="#cfeeff" transparent opacity={0.3} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} /></mesh>
  <mesh position={[0, 0.21, 0]} material={std('#e0b04a', 0.3, 0.7)}><cylinderGeometry args={[0.12, 0.12, 0.07, 24]} /></mesh></group>);
const Jagged: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => (<group position={p} rotation={[t * 3, t * 4, t * 2]} scale={s}>
  <mesh material={glow('#ffb020', 2.2)}><icosahedronGeometry args={[0.11, 0]} /></mesh>
  {[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((d, i) => <Bar key={i} a={[0, 0, 0]} b={[d[0] * 0.2, d[1] * 0.2, d[2] * 0.2]} rad={0.018} m={glow('#ff5030', 2.4)} />)}</group>);

/* ---- headbang rig (used by three shots) ---- */
const bang = (t: number) => Math.max(0, Math.sin((t - at(28, 2) + 0.1) * Math.PI * 2 * 2.2));
const Rocker: React.FC<{t: number; amp?: number; wig?: boolean}> = ({t, amp = 1, wig = false}) => { const b = bang(t) * amp;
  return <Roblox c={{who: wig ? 'conductor' : 'conductorBald', p: [0.05, 0, -0.4], ry: 0.12, expr: 'laugh', t, lean: 0.12 + b * 0.28, nod: -0.02 + b * 0.36, tilt: -0.22 * amp + Math.sin(t * 7) * 0.12 * amp,
    hands: {r: [-0.9, 2.0 + b * 0.25, 0.45], l: [0.9, 1.85 + (1 - b) * 0.25 * amp, 0.45]}}} />; };
const Party: React.FC<{t: number}> = ({t}) => (<>
  <Max p={[0.48, 0, 1.0]} ry={-0.5} expr="grin" t={t} strum={1} tilt={0.2 * bang(t)} nod={bang(t) * 0.25} />
  <Roblox c={{who: 'leo', p: [-0.82, 0, 0.35], ry: 0.35, t, ...CLIPS.cheer.fn(t), expr: 'laugh'}} />
  <Roblox c={{who: 'maya', p: [1.05, 0, -1.2], ry: -0.3, t: t + 1, ...CLIPS.cheer.fn(t + 0.5), expr: 'laugh'}} />
  <Roblox c={{who: 'ollie', p: [-1.1, 0, -1.3], ry: 0.3, t: t + 2, ...CLIPS.cheer.fn(t + 0.9), expr: 'grin'}} />
  <Beam from={[-2.2, 5.6, -1.6]} to={[0.3 + Math.sin(t * 2) * 0.5, 0, 0]} r={0.8} color="#ff6ad5" o={0.09} /><Beam from={[2.2, 5.6, -1.6]} to={[-0.3 - Math.sin(t * 2) * 0.5, 0, 0]} r={0.8} color="#4fe3ff" o={0.09} />
  <Embers p={[0, 0.2, 0]} extent={[3, 3.4, 2]} count={90} t={t} size={0.03} color="#ffd060" />
  <spotLight position={[0.4, 4.8, 3]} angle={0.55} penumbra={0.6} intensity={62} color="#ffe6c4" castShadow />
  <pointLight position={[-1.6, 2.2, -1.2]} intensity={22} color="#ff3ab0" /><pointLight position={[1.7, 2.4, -1.2]} intensity={22} color="#2ad0ff" />
</>);

const SIGN = ['EVERY SONG', 'MUST BE', 'PERFECT'];
const town = {set: 'town' as const, look: 'town' as const};
const gar = {set: 'garage' as const, look: 'garage' as const};
const stg = {set: 'stage' as const, look: 'stage' as const};

export const SHOTS: Shot[] = [
  // ---- the rule
  {...town, at: 0, sign: SIGN, cam: [[0.4, 7.0, 15.5], [0, 2.6, -2]], to: [[0.05, 3.9, 10.2], [0, 2.7, -3]], fov: 46, act: (lt, u, t) => (<>
    <Band t={t} /><Max p={[0.05, 0, 3.4]} ry={Math.PI + 0.35} t={t} g={false} look={0.9} />
    <GodRays p={[-1.2, 4.4, -2]} intensity={0.025} shafts={3} height={9} /><FallingLeaves p={[0, 0.3, 1]} extent={[6, 5.5, 8]} count={70} t={t} /></>)},
  {...town, at: at(1) - 0.2, sign: SIGN, tag: 'MAX, 11', cam: [[0.35, 1.45, 4.6], [0, 1.1, 2]], to: [[0.1, 1.3, 3.8], [0, 1.15, 2]], fov: 34, act: (lt, u, t) => (<>
    <Band t={t} /><Max p={[0, 0, 2]} ry={0.08} t={t} expr={u < 0.45 ? 'worried' : 'smile'} /></>)},
  {...town, at: at(2) - 0.12, sign: SIGN, cam: [[-0.2, 1.15, 4.4], [0, 0.98, 2.1]], to: [[0.25, 1.05, 3.9], [0.05, 0.98, 2.1]], fov: 34, shake: 0.03, roll: 0.1, act: (lt, u, t) => (<>
    <Max p={[0, 0, 2]} ry={0.08} t={t} strum={Math.max(0, 1 - lt)} expr="scared" />
    <ShockwaveRing p={[0, 0.05, 2]} t={Math.min(lt, 1.55)} maxRadius={2.2} color="#ff5a3a" /><Band t={t} expr="wow" /></>)},
  // ---- the price
  {...town, at: at(3) - 0.2, look: 'stage', cam: [[0.3, 1.0, 5.4], [0, 1.6, 0]], to: [[-0.1, 1.3, 4.6], [0, 1.9, 0]], fov: 46, act: (lt, u, t) => { const steal = cl((t - at(3, 4)) / 1.6); return (<>
    <Roblox c={{who: 'sam', p: [0.55, 0, 1.2], ry: -0.35, t, expr: steal > 0.1 ? 'scared' : 'laugh', talk: steal > 0.1 ? 0 : 0.5 + 0.5 * Math.sin(t * 11)}} />
    <Roblox c={conductor({p: [-0.75, 0, -1.0], ry: 0.45, hands: {r: [-0.5, 2.2, 0.5], l: [0.62, 2.0, 0.45]}})} />
    <Jar p={[-0.28, 2.0, -0.35]} s={1.4} full={steal > 0.9} color="#4fe3ff" />
    <Voice a={[0.55, 1.2, 1.35]} b={[-0.28, 2.0, -0.35]} u={steal} color="#4fe3ff" />
    <GroundMist p={[0, 0.12, 0]} width={8} depth={8} intensity={0.5} color="#8fa6d8" t={t} />
    <pointLight position={[1.4, 2, 2.4]} intensity={8} color="#cfe0ff" /></>); }},
  {...town, at: word(3, 8).s - 0.1, look: 'dark', cam: [[0.3, 1.25, 2.9], [0.55, 1.18, 1.2]], to: [[0.48, 1.22, 2.2], [0.55, 1.2, 1.2]], fov: 30, act: (lt, u, t) => (<>
    <Roblox c={{who: 'sam', p: [0.55, 0, 1.2], ry: -0.1, t, expr: 'wow'}} />
    <pointLight position={[1.4, 1.9, 2.4]} intensity={9} color="#9fbfff" /><pointLight position={[-0.6, 1.4, 0.3]} intensity={7} color="#ff3050" /></>)},
  // ---- the town adapts
  {...town, at: at(4) - 0.15, sign: SIGN, cam: [[-1.4, 1.2, 6.2], [0, 0.8, 1.5]], to: [[0.6, 1.3, 5.2], [0.2, 0.85, 0.5]], fov: 44, act: (lt, u, t) => (<>
    {[['mom', -0.9, 2.4], ['dad', 0.1, 1.2], ['nina', 1.0, 2.0], ['farmer', -0.3, -0.4]].map(([w, x, z], i) => <Roblox key={w as string} c={{who: w as any, p: [(x as number) + lt * 0.14, 0, z as number], ry: Math.PI / 2, t: t + i, expr: 'worried', walk: lt * 0.9 + i * 0.3, stride: 0.45, lean: 0.12, look: -0.8, hands: {r: [-0.02, 1.12, 0.3]}}} />)}</>)},
  {...town, at: at(5) - 0.15, sign: null, cam: [[0.2, 1.4, 4.4], [0, 1.05, 1.2]], to: [[-0.05, 1.35, 3.4], [0, 1.15, 1.2]], fov: 34, act: (lt, u, t) => { const hum = cl((t - at(5, 2)) / 0.3); return (<>
    <Roblox c={{who: 'shopkeeper', p: [0, 0, 1.2], ry: 0.1, t, expr: hum ? 'worried' : 'neutral', talk: hum ? 0.25 : 0, hands: {l: [0.28, 0.95, 0.34], r: [-0.28, 0.95, 0.34]}}} />
    <mesh position={[0, 0.95, 1.6]} rotation={[0, 0, Math.PI / 2]} material={std('#8a5426', 1)} castShadow><capsuleGeometry args={[0.095, 0.42, 6, 14]} /></mesh>
    {hum > 0 && <group position={[0.25, 1.62 + lt * 0.07, 1.45]} scale={hum}><Ball rad={0.065} p={[0, 0, 0]} m={glow('#ffd23f', 2)} /><Bar a={[0.055, 0, 0]} b={[0.055, 0.27, 0]} rad={0.012} m={glow('#ffd23f', 2)} /></group>}
    <Box s={[1.5, 0.7, 0.45]} p={[0, 0.35, 1.75]} m={std('#8a5a33', 0.8)} /></>); }},
  {...town, at: at(6) - 0.15, sign: null, cam: [[0.6, 1.2, 8.2], [0, 3.0, 0]], to: [[0.2, 2.6, 6.4], [0, 4.0, 0]], fov: 42, act: (lt, u, t) => (<>
    <Church p={[0, 0, -0.6]} t={t} /><Roblox c={{who: 'ollie', p: [1.4, 0, 1.0], ry: -0.5, t, expr: 'neutral'}} />
    <GodRays p={[-1.2, 4.6, -1]} intensity={0.03} shafts={3} height={8} /></>)},
  {...town, at: at(7) - 0.2, sign: SIGN, cam: [[0.5, 1.4, 5.0], [0, 1.05, 1.4]], to: [[0.15, 1.35, 3.9], [0, 1.2, 1.4]], fov: 36, act: (lt, u, t) => { const wind = cl((t - at(7, 2) + 0.2) / 0.5), hit = cl((t - at(7, 6)) / 0.15); return (<>
    <Roblox c={{who: 'mrsgreen', p: [0, 0, 1.4], ry: 0.1, t, expr: hit ? 'sad' : wind ? 'wow' : 'smile', lean: -0.22 * wind * (1 - hit) + 0.45 * hit * cl(1 - (t - at(7, 6) - 0.4)), nod: -0.3 * wind * (1 - hit) + 0.35 * hit * cl(1 - (t - at(7, 6) - 0.4))}} />
    <FallingLeaves p={[0, 0.3, 1]} extent={[4, 4, 3]} count={20} t={t} /></>); }},
  {...town, at: at(7, 8) - 0.15, sign: SIGN, cam: [[0.3, 1.3, 3.2], [0, 1.15, 1.4]], to: [[0.05, 1.28, 2.7], [0, 1.18, 1.4]], fov: 34, act: (lt, u, t) => { const k = cl((t - at(7, 10) + 0.25) / 0.2), s = (k * (1 - cl((t - at(7, 10) - 0.35) / 0.5))); return (<>
    <Roblox c={{who: 'mrsgreen', p: [0, 0, 1.4], ry: 0.1, t, expr: s > 0.2 ? 'wow' : 'sad', lean: s * 0.45, nod: s * 0.4 - (1 - k) * 0.25}} />
    {s > 0.05 && [0, 1, 2, 3, 4].map((i) => <Bar key={i} a={[(i - 2) * 0.12, 1.1, 1.75]} b={[(i - 2) * (0.12 + s * 0.25), 1.1 - Math.abs(i - 2) * 0.03, 1.75 + s * 0.25]} rad={0.012} m={glow('#ffffff', 1.4)} />)}
    <Box s={[0.34, 0.34, 0.03]} p={[0.55, 1.75, 1.3]} m={std('#f4e7c8')} /><Bar a={[0.43, 1.63, 1.34]} b={[0.67, 1.87, 1.34]} rad={0.022} m={std('#c4302b')} /><Bar a={[0.47, 1.72, 1.33]} b={[0.6, 1.78, 1.33]} rad={0.03} m={std('#2a1a12')} /></>); }},
  // ---- the weak hero
  {...gar, at: at(8) - 0.2, cam: [[0.55, 1.4, 5.1], [0.13, 1.0, 0]], to: [[0.0, 1.32, 4.3], [0.1, 1.0, 0]], fov: 39, act: (lt, u, t) => (<>
    <Max p={[-0.02, 0, 0.35]} ry={0.05} t={t} tilt={0.1} strum={t < at(8, 4) ? 0.4 : 0} />
    <Amp p={[-0.55, 0, 0.45]} ry={0.4} /><Grandpa t={t} /><GarageAir t={t} /></>)},
  {...gar, at: at(8, 7) - 0.12, cam: [[0.05, 0.95, 2.3], [-0.5, 0.45, 0.45]], to: [[-0.2, 0.68, 1.55], [-0.52, 0.48, 0.45]], fov: 36, roll: -0.08, shake: 0.012, act: (lt, u, t) => (<>
    <Amp p={[-0.55, 0, 0.45]} ry={0.4} /><Max p={[0.1, 0, 0.2]} ry={0.05} t={t} />
    {[0.3, 0.45, 0.6].map((r, i) => <mesh key={r} position={[-0.45, 0.34, 0.75]} rotation={[0, 0.4, 0]} scale={0.3 + ((lt * 1.6 + i * 0.33) % 1)}><torusGeometry args={[0.35, 0.008, 8, 48]} /><meshBasicMaterial color="#ffd060" transparent opacity={0.5} /></mesh>)}</>)},
  {...gar, at: at(9) - 0.2, cam: [[-0.4, 1.3, 4.4], [0.1, 1.1, 0]], to: [[0.4, 1.35, 4.2], [0.15, 1.05, 0]], fov: 42, shake: 0.008, act: (lt, u, t) => { const r = rnd(9); return (<>
    <Max p={[-0.02, 0, 0.35]} ry={0.05} t={t} strum={1} expr="sad" /><Amp p={[-0.55, 0, 0.45]} ry={0.4} />
    <Box s={[0.46, 0.4, 0.42]} p={[0.78, 0.2, -0.42]} m={std('#a2764a', 0.8)} /><Roblox c={{who: 'ollie', p: [0.78, 0, -0.36], ry: -0.4, sit: 1, sitFix: true, expr: 'worried', t, hands: {l: 'ear', r: 'ear'}}} />
    {Array.from({length: 16}, (_, i) => { const x = -0.9 + r() * 1.9, z = -0.2 + r() * 1.0, y = 3.2 - ((lt * (1.1 + r() * 0.5) + r() * 2) % 3.1), a = r() * 6 + lt * 4;
      return <group key={i} position={[x, y, z]} rotation={[0, 0, a]}><Box s={[0.022, 0.2, 0.012]} p={[0, -0.04, 0]} m={std('#d8dde4', 0.25, 0.8)} />{[-0.028, 0, 0.028].map((d) => <Box key={d} s={[0.01, 0.08, 0.012]} p={[d, 0.09, 0]} m={std('#d8dde4', 0.25, 0.8)} />)}<Box s={[0.07, 0.015, 0.014]} p={[0, 0.055, 0]} m={std('#d8dde4', 0.25, 0.8)} /></group>; })}</>); }},
  {...gar, at: at(10) - 0.2, cam: [[0.2, 3.1, 2.8], [0, 0.5, 0.45]], to: [[-0.1, 2.4, 3.3], [0, 0.7, 0.35]], fov: 40, act: (lt, u, t) => { const pull = cl((t - at(10, 6) + 0.2) / 0.5); return (<>
    <Max p={[-0.02, 0, 0.35]} ry={0.05} t={t} strum={0.25} expr="neutral" /><Amp p={[-0.55, 0, 0.45]} ry={0.4} />
    <Bar a={[-0.2, 0.03, 0.85]} b={[-0.55 - pull * 0.35, 0.03, 0.75 + pull * 0.45]} rad={0.012} m={std('#101010')} />
    <Grandpa t={t} /><GarageAir t={t} /></>); }},
  {...gar, at: at(11) - 0.2, cam: [[-0.2, 1.35, 3.1], [0.68, 1.02, -0.4]], to: [[0.15, 1.28, 2.45], [0.74, 1.1, -0.4]], fov: 36, act: (lt, u, t) => (<>
    <Max p={[-0.3, 0, 0.55]} ry={1.9} t={t} />
    <Grandpa t={t} talk={t > at(11, 2) ? talk(t) : 0} /><GarageAir t={t} /></>)},
  // ---- the concert
  {...stg, at: at(12) - 0.3, look: 'rock', cam: [[0, 1.5, 4.2], [0, 1.6, -1]], to: [[0, 2.1, 7.0], [0, 1.8, -1]], fov: 46, act: (lt, u, t) => (<>
    <Fiddler bow={Math.sin(t * 5) * 0.06} c={{who: 'maya', p: [0, 0, -0.2], ry: 0, expr: 'smile', t}} />
    {[['nina', -1.25], ['sam', 1.25]].map(([w, x]) => <Roblox key={w as string} c={{who: w as any, p: [x as number, 0, -1.2], ry: 0, t, expr: 'smile'}} />)}
    <Max p={[-1.25, 0, 0.7]} ry={0.45} t={t} /><Spot i={30} /><Warm /></>)},
  {...stg, at: at(13) - 0.2, look: 'rock', cam: [[-1.5, 1.35, 2.6], [0, 1.05, -0.2]], to: [[1.1, 1.3, 2.4], [0, 1.1, -0.2]], fov: 36, act: (lt, u, t) => (<>
    <Fiddler bow={Math.sin(t * 7) * 0.08} c={{who: 'maya', p: [0, 0, -0.2], ry: 0, expr: 'smile', t}} />
    <DustMotes p={[0, 1.6, 0.2]} extent={[2.4, 2, 1.6]} count={80} t={t} size={0.02} /><Spot i={30} /><Warm /></>)},
  {...stg, at: at(14) - 0.2, look: 'rock', cam: [[0.3, 1.3, 1.9], [0, 1.22, -0.2]], to: [[0.05, 1.27, 0.95], [0, 1.24, -0.1]], fov: 32, act: (lt, u, t) => { const fly = cl(lt / 1.4), m = mix3([0.55, 1.75, 0.5], [0.0, 1.22, 0.02], fly * fly * (3 - 2 * fly)); return (<>
    <Fiddler bow={fly < 1 ? Math.sin(t * 7) * 0.08 : 0} c={{who: 'maya', p: [0, 0, -0.2], ry: 0, expr: fly < 0.95 ? 'smile' : 'worried', t}} />
    <group position={[m[0] + (1 - fly) * Math.sin(t * 9) * 0.07, m[1] - 0.085 + (1 - fly) * Math.cos(t * 7) * 0.06, m[2] + 0.02]} scale={0.6}><Moth p={[0, 0, 0]} t={t} /></group><Warm /></>); }},
  {...stg, at: at(15) - 0.08, look: 'rock', flash: true, shake: 0.05, roll: 0.18, cam: [[0.1, 1.2, 1.55], [0, 1.18, -0.2]], to: [[0.0, 1.22, 1.85], [0, 1.18, -0.2]], fov: 36, act: (lt, u, t) => (<>
    <Fiddler bow={0.14} c={{who: 'maya', p: [0, 0, -0.2], ry: 0, expr: 'wow', t, tilt: -0.2}} />
    {Array.from({length: 9}, (_, i) => { const a = i * 0.7; return <Bar key={i} a={[Math.cos(a) * 0.38, 1.15 + Math.sin(a) * 0.38, 0.1]} b={[Math.cos(a) * 0.65, 1.15 + Math.sin(a) * 0.65, 0.1]} rad={0.012} m={glow('#ffe060', 2)} />; })}<Warm /></>)},
  {...stg, at: at(16) - 0.25, look: 'dark', cam: [[0, 1.0, 5.2], [0, 1.4, -0.3]], to: [[0, 0.9, 4.0], [0, 1.6, -0.3]], fov: 46, act: (lt, u, t) => { const on = t > at(16, 4); return (<>
    {on && <><Roblox c={conductor({expr: 'blank', p: [0, 0, -0.9]})} /><Beam from={[0, 6.2, -2.6]} to={[0, 0, -0.9]} r={1.3} color="#9fc8ff" o={0.12} />
      <pointLight position={[0, 3, -2.2]} intensity={40} color="#9fc8ff" /></>}
    {!on && <><Fiddler c={{who: 'maya', p: [0.6, 0, -0.2], ry: -0.2, expr: 'scared', t}} /><pointLight position={[0.6, 2.4, 1]} intensity={mix(14, 0, cl(lt / 0.8))} color="#ffe2b8" /></>}
    <Roblox c={{who: 'kid', p: [-0.7, 0, 1.3], ry: Math.PI - 0.4, expr: 'scared', t}} />
    <GroundMist p={[0, 0.14, -0.2]} width={6} depth={5} intensity={0.55} color="#8fa6d8" t={t} /></>); }},
  {...stg, at: at(17) - 0.2, cam: [[0.5, 0.35, 2.6], [0.08, 0.35, -0.3]], to: [[-0.2, 1.7, 2.9], [0.08, 2.15, -0.3]], fov: 40, roll: -0.03, act: (lt, u, t) => (<>
    <Roblox c={conductor({nod: 0.12})} /><Spot i={38} />
    <pointLight position={[-0.5, 2.3, 1.0]} intensity={1} distance={4} color="#e6edff" />
    <GroundMist p={[0, 0.14, -0.2]} width={6} depth={5} intensity={0.55} color="#8fa6d8" t={t} /></>)},
  {...stg, at: at(18) - 0.2, cam: [[-0.55, 1.35, 1.7], [0.0, 1.38, -0.3]], to: [[0.55, 1.35, 1.6], [0.1, 1.42, -0.3]], fov: 34, act: (lt, u, t) => (<>
    <Roblox c={conductor({nod: 0.2})} /><Spot i={24} o={0.04} />
    <pointLight position={[0.3, 1.5, 1.0]} intensity={1.6} distance={3} color="#e6edff" /></>)},
  {...stg, at: at(19) - 0.2, cam: [[-0.3, 1.0, 5.2], [0.05, 1.7, -0.3]], to: [[-0.15, 1.15, 4.4], [0.05, 1.75, -0.3]], fov: 45, roll: -0.03, act: (lt, u, t) => { const flick = cl((t - at(19, 1) + 0.15) / 0.3), steal = cl((t - at(19, 4)) / 2.0);
    const c = conductor({hands: {r: [mix(-0.55, -0.72, flick), mix(1.6, 2.3, flick), 0.35]}}); return (<>
    <Roblox c={c} /><Baton c={c} />
    <Roblox c={{who: 'maya', p: [1.0, 0, -0.7], ry: -0.55, expr: steal > 0.05 ? 'wow' : 'scared', t, hands: steal > 0.6 ? {l: 'ear', r: 'ear'} : undefined}} />
    <Voice a={[0.93, 1.2, -0.5]} b={[0.32, 1.5, 0.05]} u={steal} arc={1.0} />
    <Roblox c={{who: 'kid', p: [-0.66, -0.08, 1.55], ry: Math.PI - 0.55, expr: 'scared', t, look: -0.5}} />
    <Spot /><pointLight position={[-1.15, 1.7, 0.7]} intensity={5} distance={3} color="#ff6a80" />
    <GroundMist p={[0, 0.14, -0.2]} width={6} depth={5} intensity={0.55} color="#8fa6d8" t={t} /></>); }},
  {...stg, at: at(20) - 0.2, cam: [[-0.8, 1.55, 6.0], [0, 1.05, 0]], to: [[0.6, 1.45, 5.3], [0, 1.1, 0]], fov: 43, act: (lt, u, t) => { const crack = t > at(20, 8), gone = cl((t - at(20, 9)) / 0.7); return (<>
    {[['teacher', -0.95], ['nina', -0.32], ['sam', 0.32], ['skater', 0.95]].map(([w, x], i) => <Roblox key={w as string} c={{who: w as any, p: [x as number, 0, 0], ry: -(x as number) * 0.12, t: t + i, expr: crack ? (i === 2 ? 'sad' : 'scared') : 'wow', talk: crack ? 0 : 0.4 + 0.5 * Math.abs(Math.sin(t * 8 + i))}} />)}
    {crack && <><ImpactBurst p={[0.32, 1.75, 0.1]} scale={0.45} t={t} intensity={cl(1 - gone * 2)} /><Voice a={[0.32, 1.2, 0.2]} b={[0.9, 3.0, -0.6]} u={gone} color="#ffd23f" arc={0.2} /></>}
    <Spot i={26} o={0.04} /><Warm /></>); }},
  {...stg, at: at(21) - 0.2, flash: false, shake: 0.03, cam: [[0.15, 1.15, 2.6], [0, 0.98, 0.3]], to: [[0.0, 1.05, 1.65], [0, 0.98, 0.3]], fov: 36, roll: 0.09, act: (lt, u, t) => { const s = t > at(21, 4); return (<>
    <Roblox c={{who: 'leo', p: [0, 0, 0.3], ry: 0.05, t, expr: s ? 'wow' : 'scared', talk: s ? 1 : 0, hands: s ? {l: 'ear', r: 'ear'} : undefined}} />
    <pointLight position={[0.8, 1.8, 1.6]} intensity={9} color="#cfe0ff" /><pointLight position={[-1.0, 1.2, -0.5]} intensity={12} color="#ff2a50" /></>); }},
  {...stg, at: at(22) - 0.25, cam: [[0, 0.8, 3.4], [0, 1.9, -0.3]], to: [[0, 0.95, 6.0], [0, 1.6, -0.3]], fov: 56, fov2: 34, act: (lt, u, t) => { const turn = cl((t - at(22, 3) + 0.4) / 0.8); return (<>
    <Roblox c={conductor({ry: mix(-1.35, 0.25, turn * turn * (3 - 2 * turn)), nod: 0.2})} />
    <Roblox c={{who: 'leo', p: [0.75, 0, 1.3], ry: Math.PI + 0.45, expr: 'scared', t}} /><Spot /><GroundMist p={[0, 0.14, -0.2]} width={6} depth={5} intensity={0.6} color="#8fa6d8" t={t} /></>); }},
  // ---- the noise
  {...stg, at: at(23) - 0.25, cam: [[0.5, 1.35, 4.3], [-0.28, 0.72, 0]], to: [[0.15, 1.15, 3.5], [-0.3, 0.72, 0]], fov: 40, act: (lt, u, t) => { const plug = cl((t - at(23, 3)) / (at(23, 7) - at(23, 3) + 0.2)); return (<>
    <Amp p={[-0.62, 0, -0.15]} ry={0.32} s={1.25} /><Max p={[0.14, 0, -0.15]} ry={-0.35} t={t} expr="angry" />
    <Bar a={[mix(0.05, -0.3, plug), mix(0.6, 0.66, plug), mix(0.5, 0.12, plug)]} b={[mix(0.13, -0.18, plug), mix(0.58, 0.62, plug), mix(0.56, 0.24, plug)]} rad={0.042} m={std('#f2c14e', 0.25, 0.8)} />
    <Bar a={[mix(0.13, -0.18, plug), mix(0.58, 0.62, plug), mix(0.56, 0.24, plug)]} b={[0.1, 0.02, 1.0]} rad={0.016} m={std('#101010')} />
    {plug >= 1 && <SparkBurst p={[-0.3, 0.66, 0.15]} t={t - at(23, 7) + 0.15} count={50} size={0.025} />}<Warm /></>); }},
  {...stg, at: at(24) - 0.08, look: 'stage', flash: true, shake: 0.075, roll: 0.14, cam: [[0.3, 1.0, 4.8], [-0.06, 0.85, 0]], to: [[0.12, 0.72, 3.0], [-0.06, 0.82, 0]], fov: 45, act: (lt, u, t) => (<>
    <Max p={[0, 0, 0.3]} ry={0.12} t={t} expr="angry" strum={1} tilt={-0.14} nod={0.08} />
    <Amp p={[-0.62, 0, -0.15]} ry={0.32} s={1.25} /><Amp p={[0.72, 0, -0.55]} ry={-0.35} />
    <ShockwaveRing p={[0, 0.06, 0.3]} t={lt * 1.6} maxRadius={2.6} color="#ffd060" /><ShockwaveRing p={[0, 0.07, 0.3]} t={lt * 1.6 + 0.5} maxRadius={2.6} color="#ff5a3a" />
    {[0, 1, 2].map((i) => <mesh key={i} position={[-0.6, 0.5, 0.15 + i * 0.04]} rotation={[0, 0.32, 0]} scale={0.4 + ((lt * 2 + i * 0.33) % 1)}><torusGeometry args={[0.55, 0.014, 8, 56]} /><meshBasicMaterial color={['#fff2b0', '#ffc040', '#ff6030'][i]} transparent opacity={0.8} /></mesh>)}
    <SparkBurst p={[-0.18, 0.68, 0.66]} t={lt} count={110} size={0.028} />
    {Array.from({length: 46}, (_, i) => { const a = (i / 46) * Math.PI * 2 + (i % 3) * 0.04, r0 = 0.95 + ((i + Math.floor(t * 12)) % 5) * 0.12, len = 0.55 + (i % 4) * 0.22, m = r0 + len / 2;
      return <mesh key={i} position={[Math.cos(a) * m, 0.95 + Math.sin(a) * m * 1.25, -0.9]} rotation={[0, 0, Math.atan2(Math.sin(a) * 1.25, Math.cos(a)) + Math.PI / 2]}><coneGeometry args={[0.012, len, 5]} /><meshBasicMaterial color="#fff2d0" transparent opacity={0.6} depthWrite={false} /></mesh>; })}
    <Warm /></>)},
  {...stg, at: at(25) - 0.25, cam: [[0.3, 1.5, 2.9], [0.05, 1.95, -0.3]], to: [[0.05, 1.7, 2.2], [0.05, 2.05, -0.3]], fov: 36, act: (lt, u, t) => (<>
    <Roblox c={conductor({nod: 0.05 + Math.sin(t * 2) * 0.04, talk: talk(t), expr: 'angry'})} /><Spot i={30} />
    <pointLight position={[0.4, 2.2, 1.2]} intensity={2} distance={3} color="#e6edff" /></>)},
  {...stg, at: at(25, 3) - 0.15, cam: [[0.5, 1.4, 4.6], [0, 1.45, 0]], to: [[0.1, 1.55, 3.6], [-0.3, 1.8, 0]], fov: 44, act: (lt, u, t) => { const k = cl((t - at(25, 4)) / 1.6), j: V3 = [-0.55, 2.15, 0.25]; const c = conductor({hands: {r: [-0.62, 1.95, 0.55], l: [0.55, 1.2, 0.3]}}); return (<>
    <Roblox c={c} /><Jar p={j} s={1.5} full={false} />
    <Jagged p={[mix(0.4, j[0], k), mix(0.8, j[1], k) + Math.sin(k * Math.PI) * 0.7, mix(1.2, j[2], k)]} t={t} s={mix(1.5, 0.8, k)} />
    <Max p={[0.75, 0, 1.0]} ry={-0.6} t={t} expr="wow" /><Spot i={30} /><Warm /></>); }},
  {...stg, at: at(26) - 0.2, cam: [[0.0, 2.15, 3.0], [-0.45, 2.1, 0.75]], to: [[-0.4, 2.15, 2.25], [-0.53, 2.13, 0.75]], fov: 36, shake: 0.018, act: (lt, u, t) => { const a = 0.01 + u * 0.05, j: V3 = [-0.55 + Math.sin(t * 47) * a, 2.15 + Math.cos(t * 53) * a * 0.5, 0.75]; return (<>
    <Roblox c={conductor({expr: 'wow', hands: {r: [-0.62, 1.95, 0.55]}})} />
    <group position={j} rotation={[0, 0, Math.sin(t * 31) * a * 4]}><Jar p={[0, 0, 0]} s={1.5} full={false} /><Jagged p={[0, 0, 0]} t={t * (1 + u)} s={0.6 + 0.15 * Math.sin(t * 20)} /></group>
    <Spot i={10} o={0.02} /></>); }},
  {...stg, at: at(27) - 0.25, look: 'dark', cam: [[0.8, 0.55, 3.2], [0.05, 0.5, -0.3]], to: [[0.3, 0.45, 2.6], [0.05, 0.48, -0.3]], fov: 40, act: (lt, u, t) => { const tap = cl((t - at(27, 2)) / 0.3), s = Math.abs(Math.sin(t * Math.PI * 1.8)) * tap; return (<>
    <Roblox c={conductor({expr: 'wow', walk: tap ? (Math.sin(t * Math.PI * 3.6) * 0.12 + 0.15) : 0, stride: tap * 0.22, hands: {r: [-0.55, 1.5, 0.4]}})} />
    <ShockwaveRing p={[0.3, 0.04, -0.1]} t={(t * 1.8) % 1.6} maxRadius={0.5} color="#ffd060" intensity={0.6 * tap} />
    <pointLight position={[0.2, 0.6, 0.8]} intensity={1.5 + s * 1.5} distance={3} color="#ffe2b8" /><pointLight position={[-1.2, 1.2, 0.8]} intensity={4} distance={4} color="#4a7bff" /><pointLight position={[1.3, 1.0, -0.8]} intensity={6} distance={4} color="#ff2a50" /></>); }},
  {...stg, at: at(27, 5) - 0.15, look: 'rock', cam: [[-0.4, 1.3, 4.2], [0, 1.55, -0.3]], to: [[0.2, 1.45, 3.4], [0, 1.75, -0.3]], fov: 40, act: (lt, u, t) => { const head = cl((t - at(27, 8)) / 0.2), s = Math.sin(t * Math.PI * 4.4); return (<>
    <Roblox c={conductor({expr: head ? 'laugh' : 'wow', sway: 2, lean: s * 0.06 + head * Math.abs(s) * 0.2, nod: head * Math.abs(s) * 0.35, hands: {r: [-0.65, 1.3 + s * 0.22, 0.4], l: [0.65, 1.3 - s * 0.22, 0.4]}})} /><Spot i={30} /><Warm /></>); }},
  {...stg, at: at(28) - 0.2, look: 'rock', shake: 0.022, cam: [[-0.9, 1.15, 4.9], [0.02, 1.45, -0.2]], to: [[0.9, 1.2, 4.7], [0.02, 1.45, -0.2]], fov: 44, roll: -0.08, act: (lt, u, t) => (<><Rocker t={t} wig={t < at(28, 2)} /><Party t={t} /></>)},
  {...stg, at: at(29) - 0.2, look: 'rock', shake: 0.015, cam: [[0.3, 1.5, 3.6], [-0.1, 1.9, -0.3]], to: [[-0.3, 1.7, 3.8], [-0.4, 2.4, -0.2]], fov: 46, act: (lt, u, t) => { const k = cl((t - at(29, 1)) / 1.3); return (<>
    <Rocker t={t} /><Wig p={[mix(0.0, -0.85, k), mix(2.35, 2.9, k) + Math.sin(k * Math.PI) * 0.45, mix(-0.3, 0.6, k)]} r={[0.15 + Math.sin(k * 6) * 0.25, k * 1.2, k * 0.8]} /><Party t={t} /></>); }},
  {...stg, at: at(29, 4) - 0.12, look: 'rock', flash: true, shake: 0.04, cam: [[0.1, 1.4, 2.6], [0.05, 1.45, -0.4]], to: [[0.0, 1.5, 4.2], [0.05, 1.7, -0.4]], fov: 46, act: (lt, u, t) => { const r = rnd(41), k = cl((t - at(29, 6) + 0.1) / 1.0); return (<>
    <Rocker t={t} amp={0.6} />
    {Array.from({length: 90}, (_, i) => { const a = r() * 6.28, sp = 0.3 + r() * 1.5; return <mesh key={i} position={[0.05 + Math.cos(a) * sp * k, 1.4 + Math.sin(a) * sp * k - k * k * 0.9 + (r() - 0.5) * 0.5, 0.1 + r() * 0.8 * k]} rotation={[r() * 6 + t * 3, r() * 6, r() * 6]}><tetrahedronGeometry args={[0.02 + r() * 0.04]} /><meshStandardMaterial color="#e6f8ff" roughness={0.05} metalness={0.6} emissive="#5a90a8" /></mesh>; })}
    {COLS.map((col, i) => <Voice key={col} a={[0.05, 1.45, 0.1]} b={[(i - 2.5) * 1.0, 3.6, 0.5]} u={cl((t - at(29, 6)) / 1.1 - i * 0.04)} color={col} arc={0.3} r={0.045} />)}<Party t={t} /></>); }},
  {...town, at: at(29, 8) - 0.15, sign: SIGN, look: 'town', cam: [[0.3, 3.2, 8.5], [0, 2.0, -1]], to: [[0, 8.0, 15], [0, 1.5, -3]], fov: 50, act: (lt, u, t) => (<>
    {folk.map(([w, x, z, ry], i) => <React.Fragment key={w}><Roblox c={{who: w, p: [x, 0, z], ry, t: t + i, ...(lt > 0.9 ? CLIPS.cheer.fn(t + i * 0.3) : {}), expr: lt > 0.9 ? 'laugh' : 'sad'}} />
      <Voice a={[x * 0.3, 8, z - 3]} b={[x, 1.25, z]} u={cl(lt / 1.2 - i * 0.04)} color={COLS[i % 6]} arc={0.8} r={0.14} /></React.Fragment>)}</>)},
  // ---- new rule
  {...town, at: at(30) - 0.2, sign: ['ONE WRONG', 'NOTE IN', 'EVERY SONG'], cam: [[-1.2, 2.2, 9.5], [0, 2.3, -3]], to: [[0.3, 3.0, 10.5], [0, 2.6, -3]], fov: 46, act: (lt, u, t) => (<>
    <Band t={t} expr="laugh" /><Max p={[0, 0, 2.8]} ry={0} t={t} strum={1} expr="grin" nod={Math.abs(Math.sin(t * 6)) * 0.2} />
    <FallingLeaves p={[0, 0.3, 1]} extent={[6, 5.5, 8]} count={90} t={t} /><GodRays p={[-1.2, 4.4, -2]} intensity={0.025} shafts={3} height={9} /></>)},
  {...gar, at: at(31) - 0.2, cam: [[0.6, 1.5, 3.6], [0.25, 0.95, -0.4]], to: [[-0.1, 1.6, 4.6], [0.15, 1.0, -0.3]], fov: 44, shake: 0.008, act: (lt, u, t) => { const s = Math.sin(t * 13); return (<>
    <Box s={[0.5, 0.42, 0.45]} p={[0.35, 0.21, -0.85]} m={std('#a2764a', 0.8)} />
    <Roblox c={{who: 'conductorBald', p: [0.35, -0.25, -0.8], ry: -0.05, sit: 1, sitFix: true, t, expr: 'laugh', nod: Math.abs(Math.sin(t * 6.5)) * 0.25, tilt: s * 0.1, hands: {r: [-0.42, 1.0 + Math.max(0, s) * 0.35, 0.5], l: [0.42, 1.0 + Math.max(0, -s) * 0.35, 0.5]}}} />
    <DrumKit p={[0.35, 0, -0.25]} hit={t} /><Max p={[-0.6, 0, 0.4]} ry={0.35} t={t} strum={1} expr="grin" /><GarageAir t={t} /></>); }},
];
export const shotIndex = (t: number) => { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (t >= SHOTS[k].at - 1e-6) i = k; return i; };
