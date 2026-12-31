// Library environments — furnished interior pieces: shop counters/shelves/till,
// classroom desks/blackboard, clinic + waiting-room furniture, wall dressing.
// Every piece: {p, ry, scale?, color?} group at floor origin, front faces +z.
// Built with the shared PBR material system (wood/fabric/leather/metal/glass).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {at, type PropP} from '../props/everyday';
import {woodMat, fabricMat, leatherMat, metalMat, paintedMetalMat, paintMat, plasticMat, glowMat, glassMat, stdMat, shade} from '../materials';
import {marbleTex} from '../../engine/kits/suburb/houseMats';
import {WindowUnit} from '../arch';

const texCache = new Map<string, THREE.CanvasTexture>();
const canvasTex = (key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  if (texCache.has(key)) return texCache.get(key)!;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(key, t); return t;
};
const hash = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

const marble = () => { const t = marbleTex(); const pr = (t.userData as {pbr?: {n: THREE.Texture; r: THREE.Texture}}).pbr; return new THREE.MeshStandardMaterial({map: t, normalMap: pr?.n, roughnessMap: pr?.r, roughness: 0.9}); };

/** Open-front room shell: floor, back wall, two side wall stubs, skirting. Origin floor centre; room extends -z. */
export const InteriorShell: React.FC<{p: [number, number, number]; ry?: number; w?: number; d?: number; h?: number; wall?: string; floor?: string; window?: boolean}> = (P) => {
  const w = P.w ?? 6, d = P.d ?? 4.5, h = P.h ?? 2.9;
  const win = useMemo(() => WindowUnit({w: 1.5, h: 1.7, frame: '#f2ead8'}), []);
  const wallM = paintMat(P.wall ?? '#e9e0cc');
  const floorM = woodMat(P.floor ?? '#a8763e', 'oak');
  return (<group position={P.p} rotation={[0, P.ry ?? 0, 0]}>
    <mesh receiveShadow material={floorM} position={[0, 0.03, 0]}><boxGeometry args={[w, 0.06, d]} /></mesh>
    <mesh receiveShadow material={wallM} position={[0, h / 2, -d / 2 - 0.05]}><boxGeometry args={[w, h, 0.1]} /></mesh>
    <mesh receiveShadow material={wallM} position={[-w / 2 - 0.05, h / 2, -d / 4]}><boxGeometry args={[0.1, h, d / 2]} /></mesh>
    <mesh receiveShadow material={wallM} position={[w / 2 + 0.05, h / 2, -d / 4]}><boxGeometry args={[0.1, h, d / 2]} /></mesh>
    {/* skirting + picture rail */}
    <mesh material={paintMat('#f4ead6')} position={[0, 0.09, -d / 2 + 0.012]}><boxGeometry args={[w, 0.12, 0.025]} /></mesh>
    <mesh material={paintMat('#f4ead6')} position={[0, h - 0.18, -d / 2 + 0.012]}><boxGeometry args={[w, 0.06, 0.025]} /></mesh>
    {/* ceiling beam edge (keeps the top of frame dressed) */}
    <mesh material={wallM} position={[0, h + 0.02, -d / 2 + 0.5]}><boxGeometry args={[w, 0.08, 1.1]} /></mesh>
    {P.window && <group position={[-w * 0.22, 0.95, -d / 2 + 0.02]}><primitive object={win} /></group>}
  </group>);
};

/** Shop counter: paneled wood body, marble top, foot rail, display inset. */
export const ShopCounter: React.FC<PropP & {w?: number}> = (P) => {
  const w = P.w ?? 2.4;
  const wm = woodMat(P.color ?? '#7a5230', 'walnut');
  const dm = woodMat(shade(P.color ?? '#7a5230', -0.18), 'walnut');
  const panels = Math.max(2, Math.round(w / 0.7));
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={wm} position={[0, 0.52, 0]}><boxGeometry args={[w, 1.04, 0.62]} /></mesh>
    <mesh castShadow material={marble()} position={[0, 1.07, 0.02]}><boxGeometry args={[w + 0.08, 0.06, 0.72]} /></mesh>
    {Array.from({length: panels}, (_, i) => (
      <mesh key={i} material={dm} position={[-w / 2 + (i + 0.5) * w / panels, 0.52, 0.32]}><boxGeometry args={[w / panels - 0.18, 0.72, 0.03]} /></mesh>))}
    <mesh material={metalMat('#8a939c', 0.35)} position={[0, 0.18, 0.36]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, w - 0.3, 10]} /></mesh>
    <mesh material={dm} position={[0, 0.05, 0]}><boxGeometry args={[w + 0.02, 0.1, 0.66]} /></mesh>
    {/* items on the counter: scale + paper bags */}
    <group position={[-w * 0.32, 1.1, 0]}>
      <mesh castShadow material={metalMat('#c9ced6', 0.3)}><boxGeometry args={[0.24, 0.05, 0.24]} /></mesh>
      <mesh material={metalMat('#9aa2ac', 0.35)} position={[0, 0.14, 0]}><cylinderGeometry args={[0.015, 0.015, 0.24, 8]} /></mesh>
      <mesh castShadow material={metalMat('#c9ced6', 0.3)} position={[0, 0.28, 0]}><cylinderGeometry args={[0.14, 0.15, 0.03, 16]} /></mesh>
    </group>
    {[0.18, 0.3].map((x, i) => (
      <mesh key={i} castShadow material={fabricMat('#c9a876', 'linen')} position={[w * 0.28 + x * 0.4, 1.2, -0.08 + i * 0.14]} rotation={[0, i * 0.5, 0.06]}>
        <boxGeometry args={[0.16, 0.22, 0.1]} /></mesh>))}
  </group>);
};

/** Shelving unit stocked with goods (boxes, cans, bottles) in deterministic rows. */
export const ShelfUnit: React.FC<PropP & {w?: number; h?: number; seed?: number}> = (P) => {
  const w = P.w ?? 2.2, h = P.h ?? 2.1, seed = P.seed ?? 1;
  const wm = woodMat(P.color ?? '#8a6a3e', 'pine');
  const goods = ['#c0392b', '#2b6cb0', '#e8b84a', '#2a9d8f', '#e8712a', '#7a9a4a', '#8a5aa0'];
  const mats = goods.map((c) => plasticMat(c));
  const tin = metalMat('#c9ced6', 0.4);
  const rows = [0.45, 0.95, 1.45];
  const items: React.ReactNode[] = [];
  rows.forEach((y, r) => {
    let x = -w / 2 + 0.18;
    let i = 0;
    while (x < w / 2 - 0.2 && i < 9) {
      const kind = (i * 3 + r * 2 + seed) % 3;
      const iw = 0.16 + hash(i * 7 + r, seed) * 0.08;
      const ih = 0.24 + hash(i * 11 + r, seed + 2) * 0.12;
      if (kind === 0) items.push(<mesh key={`${r}-${i}`} castShadow material={mats[(i + r) % mats.length]} position={[x + iw / 2, y + ih / 2 - 0.2, 0.02]}><boxGeometry args={[iw, ih, 0.16]} /></mesh>);
      else if (kind === 1) items.push(<mesh key={`${r}-${i}`} castShadow material={tin} position={[x + iw / 2, y + ih / 2 - 0.2, 0.02]}><cylinderGeometry args={[iw * 0.32, iw * 0.32, ih, 12]} /></mesh>);
      else items.push(<group key={`${r}-${i}`} position={[x + iw / 2, y - 0.2, 0.02]}>
        <mesh castShadow material={plasticMat(goods[(i * 2 + r) % goods.length])} position={[0, ih * 0.32, 0]}><cylinderGeometry args={[iw * 0.3, iw * 0.34, ih * 0.64, 10]} /></mesh>
        <mesh material={plasticMat('#f4ead6')} position={[0, ih * 0.72, 0]}><cylinderGeometry args={[iw * 0.16, iw * 0.2, ih * 0.18, 8]} /></mesh>
      </group>);
      x += iw + 0.05; i++;
    }
  });
  return (<group {...at(P)}>
    <mesh castShadow material={wm} position={[0, h / 2, -0.16]}><boxGeometry args={[w, h, 0.05]} /></mesh>
    {[-w / 2 + 0.03, w / 2 - 0.03].map((x) => <mesh key={x} castShadow material={wm} position={[x, h / 2, 0]}><boxGeometry args={[0.06, h, 0.36]} /></mesh>)}
    {[0.06, 0.55, 1.05, 1.55, h - 0.04].map((y) => <mesh key={y} castShadow material={wm} position={[0, y, 0]}><boxGeometry args={[w, 0.05, 0.36]} /></mesh>)}
    {/* price-tag strip */}
    <mesh material={stdMat('#f4ead6', 0.9)} position={[0, 0.52, 0.19]}><boxGeometry args={[w - 0.2, 0.05, 0.01]} /></mesh>
    {items}
    {/* top: stacked crates */}
    <mesh castShadow material={woodMat(shade(P.color ?? '#8a6a3e', -0.1), 'pine')} position={[-w * 0.28, h + 0.14, 0]}><boxGeometry args={[0.5, 0.28, 0.34]} /></mesh>
    <mesh castShadow material={woodMat(shade(P.color ?? '#8a6a3e', 0.06), 'pine')} position={[-w * 0.28, h + 0.4, 0]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.44, 0.24, 0.3]} /></mesh>
  </group>);
};

/** Cash register / till: sloped key deck, display, drawer, receipt. Sits on a counter (origin at counter top). */
export const CashRegister: React.FC<PropP> = (P) => {
  const bm = paintedMetalMat(P.color ?? '#3a4148');
  return (<group {...at(P)}>
    <mesh castShadow material={bm} position={[0, 0.14, 0]}><boxGeometry args={[0.42, 0.28, 0.38]} /></mesh>
    <mesh material={bm} position={[0, 0.3, 0.08]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.4, 0.06, 0.26]} /></mesh>
    {Array.from({length: 12}, (_, i) => (
      <mesh key={i} material={stdMat(i % 4 === 3 ? '#d0342c' : '#e8e4da', 0.6)} position={[-0.15 + (i % 4) * 0.1, 0.325 + Math.floor(i / 4) * 0.045, 0.13 - Math.floor(i / 4) * 0.055]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.07, 0.02, 0.04]} /></mesh>))}
    <mesh material={glowMat('#b8e8c8', 0.8)} position={[0, 0.42, -0.1]} rotation={[-0.35, 0, 0]}><boxGeometry args={[0.3, 0.16, 0.03]} /></mesh>
    <mesh material={bm} position={[0, 0.36, -0.14]} rotation={[-0.35, 0, 0]}><boxGeometry args={[0.34, 0.22, 0.03]} /></mesh>
    <mesh position={[0.12, 0.4, -0.02]} rotation={[0.3, 0, 0.15]} material={stdMat('#ffffff', 0.95)}><boxGeometry args={[0.09, 0.2, 0.005]} /></mesh>
    <mesh material={metalMat('#8a939c', 0.35)} position={[0, 0.09, 0.2]}><boxGeometry args={[0.3, 0.03, 0.02]} /></mesh>
  </group>);
};

/** Glass display case with trays of small goods (pastries / wares). */
export const DisplayCase: React.FC<PropP & {w?: number}> = (P) => {
  const w = P.w ?? 1.8;
  const wm = woodMat(P.color ?? '#6b4423', 'walnut');
  const gm = glassMat('#cfe4ea', 0.22);
  const trayCols = ['#e8a04a', '#d96a4a', '#f4d98a', '#a03a5a'];
  return (<group {...at(P)}>
    <mesh castShadow material={wm} position={[0, 0.45, 0]}><boxGeometry args={[w, 0.9, 0.55]} /></mesh>
    <mesh material={metalMat('#c9a24a', 0.35)} position={[0, 0.92, 0]}><boxGeometry args={[w + 0.04, 0.04, 0.6]} /></mesh>
    <mesh material={gm} position={[0, 1.13, 0.26]}><boxGeometry args={[w - 0.06, 0.42, 0.02]} /></mesh>
    <mesh material={gm} position={[0, 1.36, 0]}><boxGeometry args={[w - 0.06, 0.02, 0.5]} /></mesh>
    {[-1, 1].map((sx) => <mesh key={sx} material={gm} position={[sx * (w / 2 - 0.03), 1.13, 0]}><boxGeometry args={[0.02, 0.42, 0.52]} /></mesh>)}
    <mesh material={stdMat('#f4ead6', 0.7)} position={[0, 0.95, 0]}><boxGeometry args={[w - 0.14, 0.02, 0.46]} /></mesh>
    {Array.from({length: 4}, (_, i) => (
      <group key={i} position={[-w / 2 + 0.32 + i * (w - 0.6) / 3, 0.98, 0.02]}>
        <mesh material={metalMat('#c9ced6', 0.4)}><cylinderGeometry args={[0.12, 0.13, 0.02, 14]} /></mesh>
        {[0, 1, 2].map((k) => <mesh key={k} castShadow material={plasticMat(trayCols[i])} position={[(k % 2 - 0.5) * 0.09, 0.045, (Math.floor(k / 2) - 0.25) * 0.1]}>
          <sphereGeometry args={[0.045, 10, 8]} /></mesh>)}
      </group>))}
    {/* top dressing: cake stand + jars */}
    <mesh material={metalMat('#c9ced6', 0.3)} position={[-w * 0.28, 1.44, 0]}><cylinderGeometry args={[0.05, 0.09, 0.1, 12]} /></mesh>
    <mesh material={plasticMat('#f4b8c8')} position={[-w * 0.28, 1.56, 0]}><cylinderGeometry args={[0.16, 0.16, 0.12, 16]} /></mesh>
    {[0.15, 0.34].map((x, i) => (<group key={i} position={[w * 0.2 + x, 1.46, 0]}>
      <mesh material={glassMat('#d8c8a8', 0.5)}><cylinderGeometry args={[0.06, 0.065, 0.16, 12]} /></mesh>
      <mesh material={woodMat('#8a6a3e', 'pine')} position={[0, 0.1, 0]}><cylinderGeometry args={[0.065, 0.065, 0.03, 12]} /></mesh>
    </group>))}
  </group>);
};

/** School desk (kid scale): sloped-edge top, under-shelf, book + pencil on top, side bag hooks. */
export const SchoolDesk: React.FC<PropP> = (P) => {
  const topM = woodMat(P.color ?? '#c9a06a', 'pine');
  const legM = metalMat('#7d858f', 0.45);
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={topM} position={[0, 0.6, 0]}><boxGeometry args={[0.62, 0.04, 0.46]} /></mesh>
    <mesh material={woodMat(shade(P.color ?? '#c9a06a', -0.14), 'pine')} position={[0, 0.48, 0]}><boxGeometry args={[0.54, 0.03, 0.38]} /></mesh>
    {([[-0.27, -0.19], [0.27, -0.19], [-0.27, 0.19], [0.27, 0.19]] as const).map(([x, z]) => (
      <mesh key={`${x}${z}`} castShadow material={legM} position={[x, 0.3, z]}><boxGeometry args={[0.035, 0.6, 0.035]} /></mesh>))}
    <mesh material={metalMat('#9aa2ac', 0.4)} position={[0, 0.16, 0.19]}><boxGeometry args={[0.56, 0.025, 0.025]} /></mesh>
    {/* book + pencil + ruler */}
    <mesh castShadow material={leatherMat('#2b6cb0')} position={[-0.08, 0.635, 0.02]} rotation={[0, 0.25, 0]}><boxGeometry args={[0.22, 0.03, 0.16]} /></mesh>
    <mesh material={stdMat('#f4ead6', 0.9)} position={[-0.08, 0.652, 0.02]} rotation={[0, 0.25, 0]}><boxGeometry args={[0.2, 0.008, 0.14]} /></mesh>
    <mesh material={stdMat('#e8b84a', 0.6)} position={[0.16, 0.628, -0.08]} rotation={[0, -0.4, 0]}><boxGeometry args={[0.18, 0.012, 0.025]} /></mesh>
    <mesh material={stdMat('#d0342c', 0.6)} position={[0.1, 0.63, 0.1]} rotation={[0, 0.7, 0]}><cylinderGeometry args={[0.007, 0.007, 0.16, 6]} /></mesh>
  </group>);
};

/** Classroom blackboard with chalk writing (canvas texture), wood frame + chalk tray. Wall piece (origin bottom centre). */
export const Blackboard: React.FC<PropP & {w?: number; h?: number}> = (P) => {
  const w = P.w ?? 2.6, h = P.h ?? 1.3;
  const tex = useMemo(() => canvasTex('blackboard', 512, 256, (g, cw, ch) => {
    g.fillStyle = '#24423a'; g.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + hash(i, 3) * 0.03})`; g.fillRect(hash(i, 1) * cw, hash(i, 2) * ch, 40 + hash(i, 4) * 80, 6 + hash(i, 5) * 14); }
    g.fillStyle = 'rgba(245,250,245,0.92)'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.font = '700 44px "Comic Sans MS", cursive, sans-serif';
    g.fillText('Today: fractions', 34, 66);
    g.font = '400 34px "Comic Sans MS", cursive, sans-serif';
    g.fillText('1/2 + 1/4 = ?', 40, 128);
    g.fillText('a b c d e', 40, 182);
    g.strokeStyle = 'rgba(245,250,245,0.9)'; g.lineWidth = 3;
    g.beginPath(); g.arc(420, 80, 34, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(420, 114); g.lineTo(420, 160); g.moveTo(396, 138); g.lineTo(444, 138); g.stroke();
    g.font = '700 30px "Comic Sans MS", cursive, sans-serif';
    g.fillStyle = 'rgba(255,210,120,0.95)'; g.fillText('★ star words', 300, 205);
  }), []);
  const wm = woodMat('#8a5a32', 'oak');
  return (<group {...at(P)}>
    <mesh castShadow material={wm} position={[0, h / 2, -0.02]}><boxGeometry args={[w + 0.14, h + 0.14, 0.05]} /></mesh>
    <mesh material={new THREE.MeshStandardMaterial({map: tex, roughness: 0.95})} position={[0, h / 2, 0.012]}><planeGeometry args={[w, h]} /></mesh>
    <mesh material={wm} position={[0, -0.03, 0.07]}><boxGeometry args={[w, 0.04, 0.1]} /></mesh>
    <mesh material={stdMat('#ffffff', 0.95)} position={[-w * 0.3, 0.005, 0.08]}><boxGeometry args={[0.09, 0.025, 0.025]} /></mesh>
    <mesh material={stdMat('#8a5a7a', 0.9)} position={[w * 0.42, 0.002, 0.08]}><boxGeometry args={[0.12, 0.03, 0.045]} /></mesh>
  </group>);
};

/** Clinic exam table: vinyl mattress, paper sheet, raised head section, side rails, under-shelf. */
export const ExamTable: React.FC<PropP> = (P) => {
  const vinyl = leatherMat(P.color ?? '#7fb8c9');
  const steel = metalMat('#9aa2ac', 0.35);
  return (<group {...at(P)}>
    <mesh castShadow material={vinyl} position={[0, 0.78, 0]}><boxGeometry args={[0.68, 0.14, 1.85]} /></mesh>
    <mesh castShadow material={vinyl} position={[0, 1.02, -0.72]} rotation={[0.55, 0, 0]}><boxGeometry args={[0.68, 0.12, 0.55]} /></mesh>
    <mesh material={stdMat('#fbfaf6', 0.95)} position={[0, 0.86, 0.25]}><boxGeometry args={[0.66, 0.015, 1.1]} /></mesh>
    <mesh material={stdMat('#fbfaf6', 0.95)} position={[0, 0.97, -0.78]} rotation={[0.55, 0, 0]}><boxGeometry args={[0.66, 0.015, 0.45]} /></mesh>
    {([-0.5, 0.5] as const).map((x) => <mesh key={x} material={steel} position={[x, 0.92, 0.15]}><boxGeometry args={[0.03, 0.03, 1.2]} /></mesh>)}
    {([[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.8], [0.3, 0.8]] as const).map(([x, z]) => (
      <mesh key={`${x}${z}`} castShadow material={steel} position={[x, 0.35, z]}><boxGeometry args={[0.045, 0.7, 0.045]} /></mesh>))}
    <mesh material={steel} position={[0, 0.22, 0]}><boxGeometry args={[0.62, 0.03, 1.6]} /></mesh>
    <mesh castShadow material={leatherMat('#a8d8c8')} position={[0.12, 0.3, 0.4]}><boxGeometry args={[0.3, 0.12, 0.4]} /></mesh>
  </group>);
};

/** Wall medicine cabinet with glass door and stocked bottles/shelves (origin bottom centre). */
export const MedicineCabinet: React.FC<PropP & {w?: number}> = (P) => {
  const w = P.w ?? 1.0;
  const wm = paintedMetalMat(P.color ?? '#dfe8e4');
  const cols = ['#d0342c', '#2b6cb0', '#e8b84a', '#2a9d8f', '#f4ead6'];
  return (<group {...at(P)}>
    <mesh castShadow material={wm} position={[0, 0.5, -0.06]}><boxGeometry args={[w, 1.0, 0.16]} /></mesh>
    <mesh material={glassMat('#cfe4e2', 0.25)} position={[0, 0.5, 0.03]}><boxGeometry args={[w - 0.08, 0.92, 0.02]} /></mesh>
    {[0.18, 0.5, 0.82].map((y) => <mesh key={y} material={wm} position={[0, y, -0.03]}><boxGeometry args={[w - 0.1, 0.025, 0.12]} /></mesh>)}
    {[0.28, 0.6, 0.92].map((sy, r) => Array.from({length: 4}, (_, i) => (
      <mesh key={`${r}-${i}`} material={plasticMat(cols[(i + r * 2) % cols.length])} position={[-w / 2 + 0.18 + i * (w - 0.36) / 3, sy, -0.03]}>
        <cylinderGeometry args={[0.045, 0.05, 0.16, 10]} /></mesh>)))}
    <mesh material={metalMat('#8a939c', 0.35)} position={[w / 2 - 0.06, 0.5, 0.06]}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
  </group>);
};

/** Waiting-room beam seats: 4 moulded seats with backs on a steel beam. */
export const WaitingBench: React.FC<PropP & {seats?: number}> = (P) => {
  const n = P.seats ?? 4;
  const shell = plasticMat(P.color ?? '#3f7a9a');
  const steel = metalMat('#6e767f', 0.45);
  const seatW = 0.55, total = n * seatW + (n - 1) * 0.04;
  return (<group {...at(P)}>
    <mesh castShadow material={steel} position={[0, 0.42, 0]}><boxGeometry args={[total, 0.07, 0.1]} /></mesh>
    {[-total / 2 + 0.15, total / 2 - 0.15].map((x) => (<React.Fragment key={x}>
      <mesh castShadow material={steel} position={[x, 0.21, 0]}><boxGeometry args={[0.06, 0.42, 0.5]} /></mesh>
      <mesh material={steel} position={[x, 0.03, 0]}><boxGeometry args={[0.16, 0.05, 0.56]} /></mesh>
    </React.Fragment>))}
    {Array.from({length: n}, (_, i) => {
      const x = -total / 2 + seatW / 2 + i * (seatW + 0.04);
      return (<group key={i} position={[x, 0, 0]}>
        <mesh castShadow material={shell} position={[0, 0.47, 0.02]} rotation={[0.06, 0, 0]}><boxGeometry args={[seatW - 0.04, 0.05, 0.48]} /></mesh>
        <mesh castShadow material={shell} position={[0, 0.74, -0.22]} rotation={[-0.16, 0, 0]}><boxGeometry args={[seatW - 0.04, 0.5, 0.05]} /></mesh>
        <mesh material={steel} position={[0, 0.6, -0.16]} rotation={[-0.16, 0, 0]}><boxGeometry args={[0.05, 0.3, 0.04]} /></mesh>
      </group>);
    })}
  </group>);
};

/** Wall clock showing ~10:10 (origin centre of face). */
export const WallClock: React.FC<PropP & {r?: number}> = (P) => {
  const r = P.r ?? 0.3;
  return (<group {...at(P)}>
    <mesh castShadow material={paintedMetalMat(P.color ?? '#3a4148')}><cylinderGeometry args={[r, r, 0.05, 28]} /></mesh>
    <mesh position={[0, 0, 0.028]} material={stdMat('#fbf8f0', 0.7)}><circleGeometry args={[r * 0.88, 28]} /></mesh>
    {Array.from({length: 12}, (_, i) => { const a = (i / 12) * Math.PI * 2;
      return <mesh key={i} position={[Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.78, 0.032]} rotation={[0, 0, -a]} material={stdMat('#2b2118', 0.8)}><boxGeometry args={[0.012, r * 0.14, 0.004]} /></mesh>; })}
    <mesh position={[Math.sin(5.24) * r * 0.28, Math.cos(5.24) * r * 0.28, 0.034]} rotation={[0, 0, -5.24 + Math.PI]} material={stdMat('#2b2118', 0.8)}><boxGeometry args={[0.02, r * 0.55, 0.005]} /></mesh>
    <mesh position={[Math.sin(1.05) * r * 0.36, Math.cos(1.05) * r * 0.36, 0.034]} rotation={[0, 0, -1.05 + Math.PI]} material={stdMat('#2b2118', 0.8)}><boxGeometry args={[0.014, r * 0.72, 0.005]} /></mesh>
    <mesh position={[0, 0, 0.036]} material={stdMat('#c0392b', 0.6)}><sphereGeometry args={[0.016, 8, 6]} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}><cylinderGeometry args={[r * 0.1, r * 0.1, 0.06, 10]} /></mesh>
  </group>);
};

/** Framed wall poster with canvas art (eye chart / alphabet / market prices are drawn per kind). */
export const WallPoster: React.FC<PropP & {w?: number; h?: number; kind?: 'eye' | 'alphabet' | 'prices' | 'team'}> = (P) => {
  const w = P.w ?? 0.9, h = P.h ?? 1.2, kind = P.kind ?? 'eye';
  const tex = useMemo(() => canvasTex('poster' + kind, 256, 340, (g, cw, ch) => {
    g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, cw, ch);
    g.strokeStyle = '#2b2118'; g.lineWidth = 6; g.strokeRect(6, 6, cw - 12, ch - 12);
    g.fillStyle = '#2b2118'; g.textAlign = 'center';
    if (kind === 'eye') {
      g.font = '900 44px Arial'; g.fillText('E', cw / 2, 60);
      g.font = '900 34px Arial'; g.fillText('F P', cw / 2, 115);
      g.font = '900 26px Arial'; g.fillText('T O Z', cw / 2, 165);
      g.font = '700 20px Arial'; g.fillText('L P E D', cw / 2, 210);
      g.font = '700 16px Arial'; g.fillText('P E C F D', cw / 2, 250);
      g.font = '700 13px Arial'; g.fillText('E D F Z P', cw / 2, 285);
      g.font = '700 18px Arial'; g.fillStyle = '#c0392b'; g.fillText('EYE TEST', cw / 2, 322);
    } else if (kind === 'alphabet') {
      g.font = '900 40px Arial';
      const lets = 'ABCDEFGHIJ';
      for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#2b6cb0' : '#c0392b'; g.fillText(lets[i], 45 + (i % 3) * 80, 80 + Math.floor(i / 3) * 72); }
      g.font = '700 20px Arial'; g.fillStyle = '#2b2118'; g.fillText('ABC SONG', cw / 2, 322);
    } else if (kind === 'prices') {
      g.font = '900 34px Arial'; g.fillText('MARKET', cw / 2, 56);
      g.font = '700 24px Arial'; g.textAlign = 'left';
      const rows: [string, string][] = [['Apples', '2.50'], ['Bread', '1.80'], ['Eggs', '3.20'], ['Honey', '6.00'], ['Tea', '4.50']];
      rows.forEach(([a, b], i) => { g.fillText(a, 30, 120 + i * 42); g.textAlign = 'right'; g.fillText(b, cw - 30, 120 + i * 42); g.textAlign = 'left'; });
      g.strokeStyle = '#b09a72'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(28, 132 + i * 42); g.lineTo(cw - 28, 132 + i * 42); g.stroke(); }
    } else {
      g.fillStyle = '#2a9d8f'; g.fillRect(20, 20, cw - 40, 150);
      g.fillStyle = '#ffffff'; g.font = '900 52px Arial'; g.fillText('GO!', cw / 2, 110);
      g.font = '700 26px Arial'; g.fillStyle = '#2b2118'; g.fillText('TEAMWORK', cw / 2, 230);
      g.font = '400 20px Arial'; g.fillText('every day counts', cw / 2, 268);
    }
  }), [kind]);
  return (<group {...at(P)}>
    <mesh castShadow material={woodMat('#5d4028', 'walnut')}><boxGeometry args={[w + 0.07, h + 0.07, 0.035]} /></mesh>
    <mesh position={[0, 0, 0.02]} material={new THREE.MeshStandardMaterial({map: tex, roughness: 0.85})}><planeGeometry args={[w, h]} /></mesh>
  </group>);
};

/** Potted floor plant: terracotta pot, soil, leafy crown. */
export const FloorPlant: React.FC<PropP> = (P) => (
  <group {...at(P)}>
    <mesh castShadow material={paintedMetalMat(P.color ?? '#a85a3a')} position={[0, 0.2, 0]}><cylinderGeometry args={[0.19, 0.14, 0.4, 14]} /></mesh>
    <mesh material={paintedMetalMat(shade(P.color ?? '#a85a3a', -0.12))} position={[0, 0.4, 0]}><torusGeometry args={[0.19, 0.025, 8, 18]} /></mesh>
    <mesh material={stdMat('#4a3421', 1)} position={[0, 0.4, 0]}><cylinderGeometry args={[0.17, 0.17, 0.03, 14]} /></mesh>
    <mesh castShadow material={woodMat('#6b4a2f', 'walnut')} position={[0, 0.55, 0]}><cylinderGeometry args={[0.025, 0.04, 0.35, 8]} /></mesh>
    {[[0, 0.95, 0, 0.34], [0.18, 0.8, 0.1, 0.26], [-0.16, 0.82, -0.08, 0.28], [0.05, 1.08, -0.12, 0.24]].map(([x, y, z, r], i) => (
      <mesh key={i} castShadow material={fabricMat(i % 2 ? '#4a7c3a' : '#55883f', 'linen')} position={[x, y, z]} scale={[1, 0.8, 1]}><icosahedronGeometry args={[r, 1]} /></mesh>))}
  </group>);

export const INTERIOR_PIECES = ['InteriorShell', 'ShopCounter', 'ShelfUnit', 'CashRegister', 'DisplayCase', 'SchoolDesk', 'Blackboard', 'ExamTable', 'MedicineCabinet', 'WaitingBench', 'WallClock', 'WallPoster', 'FloorPlant', 'MarketStall'];

/* ---------------- scene composites ---------------- */
import {Awning, DoorUnit, PicketFence} from '../arch';
import {Chair} from '../props/furniture';
import {AppleCrate, Barrel, Sack} from '../props/everyday';
import {PineTree, LeafyTree, Bush} from '../../engine/kits/forest/forest';
import {brickMat, grassMat, soilMat, stoneMat, asphaltMat, rep} from '../materials';

const signTex2 = (text: string, bg: string, fg: string) => canvasTex('scsign' + text, 512, 128, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = fg; g.font = '900 62px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 4);
});

/** Market stall: timber posts + counter, striped awning, stocked crates and fruit piles. Faces +z. */
export const MarketStall: React.FC<PropP & {awning?: [string, string]}> = (P) => {
  const awn = useMemo(() => Awning({w: 2.6, a: P.awning?.[0] ?? '#b03a2e', b: P.awning?.[1] ?? '#f4ead6'}), [P.awning]);
  const wm = woodMat('#8a6a42', 'pine');
  return (<group {...at(P)}>
    {[[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.55], [1.2, 0.55]].map(([x, z], i) => (
      <mesh key={i} castShadow material={wm} position={[x, 1.05, z]}><boxGeometry args={[0.09, 2.1, 0.09]} /></mesh>))}
    <mesh castShadow material={wm} position={[0, 0.95, 0.1]}><boxGeometry args={[2.5, 0.07, 0.95]} /></mesh>
    <mesh material={wm} position={[0, 0.5, 0.5]}><boxGeometry args={[2.5, 0.85, 0.05]} /></mesh>
    <group position={[0, 2.12, -0.45]} rotation={[0.12, 0, 0]}><primitive object={awn} /></group>
    {/* goods: fruit piles in shallow trays + jars */}
    {[-0.8, 0, 0.8].map((x, i) => (<group key={i} position={[x, 0.99, 0.18]}>
      <mesh material={woodMat('#a8763e', 'pine')}><cylinderGeometry args={[0.3, 0.26, 0.07, 14]} /></mesh>
      {[['#e8712a', -0.1, 0.1], ['#c0392b', 0.1, 0.08], ['#e8b84a', 0, -0.1]].map(([c, fx, fz], k) => (
        <mesh key={k} castShadow material={plasticMat(c as string)} position={[fx as number, 0.08, fz as number]}><sphereGeometry args={[0.085, 10, 8]} /></mesh>))}
    </group>))}
    <group position={[-1.45, 0, 0.5]}><AppleCrate p={[0, 0, 0]} /></group>
    <group position={[1.5, 0, 0.45]} rotation={[0, 0.4, 0]}><Sack p={[0, 0, 0]} /></group>
  </group>);
};

/** School exterior: brick schoolhouse with sign + flag, entrance steps, fenced yard with benches/trees/lamps. */
export const SchoolScene: React.FC = () => {
  const sign = useMemo(() => new THREE.MeshBasicMaterial({map: signTex2('SCHOOL', '#f4ead6', '#8a3324')}), []);
  const doorU = useMemo(() => DoorUnit({w: 1.3, h: 2.4, color: '#6b3a22'}), []);
  const win = useMemo(() => WindowUnit({w: 1.1, h: 1.4, frame: '#e8e0cc'}), []);
  const fence = useMemo(() => PicketFence({len: 7, color: '#7a8a6a'}), []);
  return (<>
    <mesh receiveShadow material={rep(grassMat(), 5, 5)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 1]}><circleGeometry args={[13, 36]} /></mesh>
    <mesh receiveShadow material={rep(asphaltMat(), 3, 2)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0.6]}><planeGeometry args={[9, 3.4]} /></mesh>
    {/* main block */}
    <group position={[0, 0, -4]}>
      <mesh castShadow receiveShadow material={brickMat('#9a5a48')} position={[0, 1.9, 0]}><boxGeometry args={[8.4, 3.8, 2.4]} /></mesh>
      <mesh castShadow material={paintMat('#5d6a78')} position={[0, 4.15, 0]}><boxGeometry args={[8.6, 0.5, 2.7]} /></mesh>
      <mesh castShadow material={paintMat('#4a545e')} position={[0, 4.55, 0]}><boxGeometry args={[7.6, 0.35, 2.1]} /></mesh>
      <mesh position={[0, 3.35, 1.22]} material={sign}><planeGeometry args={[3.4, 0.85]} /></mesh>
      <group position={[0, 0, 1.22]}><primitive object={doorU} /></group>
      <mesh material={stoneMat('#a39a8a')} position={[0, 0.09, 1.6]}><boxGeometry args={[2.1, 0.18, 0.7]} /></mesh>
      {[-3.2, -1.9, 1.9, 3.2].map((x) => <group key={x} position={[x, 1.1, 1.22]}><primitive object={win} /></group>)}
      {[-2.55, -1.25, 1.25, 2.55].map((x) => <group key={x} position={[x, 2.45, 1.22]} scale={0.8}><primitive object={win} /></group>)}
    </group>
    {/* flag pole with waving flag */}
    <group position={[2.6, 0, -0.6]}>
      <mesh castShadow material={metalMat('#c9ced6', 0.35)} position={[0, 2.6, 0]}><cylinderGeometry args={[0.03, 0.05, 5.2, 10]} /></mesh>
      <mesh material={metalMat('#e8b84a', 0.3)} position={[0, 5.3, 0]}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
      <mesh castShadow position={[0.62, 4.85, 0]} rotation={[0, 0.25, 0.02]} material={fabricMat('#2b6cb0')}><planeGeometry args={[1.2, 0.75]} /></mesh>
      <mesh position={[0.62, 4.85, 0]} rotation={[0, 0.25, 0.02]} material={stdMat('#f4ead6', 0.9)}><circleGeometry args={[0.16, 16]} /></mesh>
    </group>
    <group position={[-3.4, 0, 1.4]}><primitive object={fence} /></group>
    <group position={[3.6, 0, 1.6]} rotation={[0, -0.4, 0]}><primitive object={fence} /></group>
    <LeafyTree p={[-4.6, 0, -1.6]} scale={1.1} />
    <PineTree p={[5.0, 0, -1.8]} scale={1.0} ry={1.1} />
    <Bush p={[-3.9, 0, -2.4]} /><Bush p={[4.2, 0, -2.5]} scale={0.9} />
  </>);
};

/** Classroom interior (open-front diorama): blackboard, teacher desk, pupil desk rows, bookcase, globe, posters. */
export const Classroom: React.FC<{p?: [number, number, number]}> = (P) => (
  <group position={P.p ?? [0, 0, 0]}>
    <InteriorShell p={[0, 0, 1.6]} w={7.4} d={5} h={3} wall="#e5dcc4" window />
    <group position={[0, 0.95, -0.82]}><Blackboard p={[0, 0, 0]} w={3.4} h={1.45} /></group>
    <group position={[-2.4, 0, -0.4]} rotation={[0, 0.15, 0]}><SchoolDesk p={[0, 0, 0]} color="#a8763e" /></group>
    {/* globe on teacher desk */}
    <group position={[-2.4, 0.62, -0.4]}>
      <mesh material={woodMat('#6b4423', 'walnut')} position={[0, 0.05, 0]}><cylinderGeometry args={[0.09, 0.11, 0.08, 12]} /></mesh>
      <mesh castShadow position={[0, 0.32, 0]} rotation={[0.4, 0, 0]} material={plasticMat('#3f7ab0')}><sphereGeometry args={[0.19, 16, 12]} /></mesh>
      <mesh material={plasticMat('#7cb342')} position={[0.06, 0.38, 0.1]} scale={[0.55, 0.4, 0.3]}><sphereGeometry args={[0.14, 10, 8]} /></mesh>
    </group>
    {[-1.9, 0, 1.9].map((x) => [-0.1, 1.15].map((z) => (
      <group key={`${x}${z}`} position={[x, 0, z + 0.4]}>
        <SchoolDesk p={[0, 0, 0]} />
        <group position={[0, 0, 0.48]} rotation={[0, Math.PI, 0]}><Chair p={[0, 0, 0]} color={x < 0 ? '#7a9a4a' : '#4a7ab0'} /></group>
      </group>)))}
    <group position={[3.15, 0, -0.6]} rotation={[0, -Math.PI / 2, 0]}><ShelfUnit p={[0, 0, 0]} w={2.2} h={1.9} seed={7} color="#7a5230" /></group>
    <group position={[2.2, 2.0, -0.84]}><WallPoster p={[0, 0, 0]} kind="alphabet" w={0.85} h={1.1} /></group>
    <group position={[-2.9, 2.0, -0.84]}><WallPoster p={[0, 0, 0]} kind="team" w={0.85} h={1.1} /></group>
    <group position={[3.3, 2.2, -0.84]}><WallClock p={[0, 0, 0]} /></group>
    <group position={[-3.3, 0, 1.9]}><FloorPlant p={[0, 0, 0]} /></group>
  </group>);

/** Clinic exterior: white block with red-cross sign, entrance canopy, garden path. */
export const ClinicScene: React.FC = () => {
  const sign = useMemo(() => new THREE.MeshBasicMaterial({map: signTex2('CLINIC', '#ffffff', '#c0392b')}), []);
  const doorU = useMemo(() => DoorUnit({w: 1.2, h: 2.3, color: '#3f7a8a'}), []);
  const win = useMemo(() => WindowUnit({w: 1.05, h: 1.3, frame: '#dfe8e4'}), []);
  return (<>
    <mesh receiveShadow material={rep(grassMat(), 5, 5)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 1]}><circleGeometry args={[13, 36]} /></mesh>
    <mesh receiveShadow material={rep(soilMat(), 1, 3)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 1.2]}><planeGeometry args={[2.2, 6]} /></mesh>
    <group position={[0, 0, -3.6]}>
      <mesh castShadow receiveShadow material={paintMat('#f2f4f0')} position={[0, 1.8, 0]}><boxGeometry args={[7.6, 3.6, 2.4]} /></mesh>
      <mesh castShadow material={paintMat('#7fb8c9')} position={[0, 3.8, 0]}><boxGeometry args={[7.8, 0.4, 2.6]} /></mesh>
      <mesh position={[0, 3.1, 1.22]} material={sign}><planeGeometry args={[3.0, 0.75]} /></mesh>
      {/* red cross emblem */}
      <group position={[-3.1, 3.05, 1.24]}>
        <mesh material={paintMat('#c0392b')}><boxGeometry args={[0.62, 0.2, 0.04]} /></mesh>
        <mesh material={paintMat('#c0392b')} position={[0, 0.02, 0]}><boxGeometry args={[0.2, 0.62, 0.04]} /></mesh>
      </group>
      <group position={[0, 0, 1.22]}><primitive object={doorU} /></group>
      <mesh castShadow material={paintMat('#7fb8c9')} position={[0, 2.5, 1.55]} rotation={[-0.18, 0, 0]}><boxGeometry args={[2.0, 0.07, 0.9]} /></mesh>
      {[-2.9, -1.7, 1.7, 2.9].map((x) => <group key={x} position={[x, 1.05, 1.22]}><primitive object={win} /></group>)}
      {[-2.3, 2.3].map((x) => <group key={x} position={[x, 2.35, 1.22]} scale={0.75}><primitive object={win} /></group>)}
    </group>
    <LeafyTree p={[-4.4, 0, -1.4]} scale={1.05} />
    <LeafyTree p={[4.5, 0, -1.2]} ry={1.3} scale={0.95} />
    <Bush p={[-2.6, 0, -2.0]} /><Bush p={[2.7, 0, -2.1]} scale={0.9} />
    <group position={[-1.8, 0, 1.8]}><FloorPlant p={[0, 0, 0]} /></group>
    <group position={[1.8, 0, 1.8]}><FloorPlant p={[0, 0, 0]} color="#b0703a" /></group>
  </>);
};

/** Waiting room interior (open-front): bench rows, reception counter, cabinet, posters, clock. */
export const WaitingRoom: React.FC<{p?: [number, number, number]}> = (P) => (
  <group position={P.p ?? [0, 0, 0]}>
    <InteriorShell p={[0, 0, 1.4]} w={7} d={4.6} h={2.9} wall="#dfe9e4" window />
    <group position={[-1.6, 0, 1.15]}><WaitingBench p={[0, 0, 0]} seats={4} /></group>
    <group position={[1.7, 0, 1.15]} rotation={[0, 0.06, 0]}><WaitingBench p={[0, 0, 0]} seats={3} color="#c96a7a" /></group>
    <group position={[-2.2, 0, -0.55]}><ShopCounter p={[0, 0, 0]} w={2.0} color="#8a9a94" /></group>
    <group position={[-2.5, 0.55, -0.85]}><MedicineCabinet p={[0, 0, 0]} w={1.1} /></group>
    <group position={[0.4, 1.95, -0.84]}><WallPoster p={[0, 0, 0]} kind="eye" w={0.8} h={1.05} /></group>
    <group position={[2.3, 1.9, -0.84]}><WallClock p={[0, 0, 0]} r={0.26} /></group>
    <group position={[3.1, 0, 1.7]}><FloorPlant p={[0, 0, 0]} /></group>
    <group position={[-3.15, 0, 1.9]}><FloorPlant p={[0, 0, 0]} color="#7a9a5a" /></group>
    {/* clipboard + tissue box on counter */}
    <group position={[-2.0, 1.12, -0.5]} rotation={[0, 0.4, 0]}>
      <mesh material={woodMat('#a8763e', 'pine')}><boxGeometry args={[0.24, 0.015, 0.32]} /></mesh>
      <mesh material={stdMat('#ffffff', 0.9)} position={[0, 0.012, 0]}><boxGeometry args={[0.21, 0.008, 0.29]} /></mesh>
    </group>
  </group>);

/** Shop interior (open-front corner shop): stocked shelves, counter with till, display case, crates/sacks/barrels. */
export const ShopInterior: React.FC<{p?: [number, number, number]}> = (P) => (
  <group position={P.p ?? [0, 0, 0]}>
    <InteriorShell p={[0, 0, 1.2]} w={7.2} d={4.4} h={2.9} wall="#ead9b8" />
    <group position={[-2.5, 0, -0.7]}><ShelfUnit p={[0, 0, 0]} w={2.4} h={2.1} seed={2} /></group>
    <group position={[-0.1, 0, -0.7]}><ShelfUnit p={[0, 0, 0]} w={2.2} h={2.1} seed={5} color="#7a5230" /></group>
    <group position={[2.3, 0, -0.5]} rotation={[0, -0.2, 0]}><ShopCounter p={[0, 0, 0]} w={2.0} /></group>
    <group position={[2.3, 1.1, -0.42]} rotation={[0, -0.2, 0]}><CashRegister p={[0, 0, 0]} /></group>
    <group position={[-2.6, 0, 1.3]} rotation={[0, 0.15, 0]}><DisplayCase p={[0, 0, 0]} w={1.9} /></group>
    <group position={[0.3, 0, 1.5]}><AppleCrate p={[0, 0, 0]} /></group>
    <group position={[0.85, 0, 1.35]} rotation={[0, 0.5, 0]}><Sack p={[0, 0, 0]} /></group>
    <group position={[3.3, 0, 1.2]}><Barrel p={[0, 0, 0]} /></group>
    <group position={[-3.2, 1.9, -0.84]}><WallPoster p={[0, 0, 0]} kind="prices" w={0.85} h={1.1} /></group>
    <group position={[1.1, 2.0, -0.84]}><WallClock p={[0, 0, 0]} r={0.24} /></group>
  </group>);

/** Market street: cobbled ground, two rows of stocked stalls with striped awnings, crates and barrels. */
export const MarketStreet: React.FC = () => (
  <>
    <mesh receiveShadow material={rep(stoneMat('#9a8d78'), 6, 6)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><circleGeometry args={[13, 36]} /></mesh>
    <mesh receiveShadow material={rep(soilMat(), 1, 5)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]}><planeGeometry args={[3.0, 13]} /></mesh>
    <group position={[-3.1, 0, -2.6]} rotation={[0, 0.35, 0]}><MarketStall p={[0, 0, 0]} awning={['#b03a2e', '#f4ead6']} /></group>
    <group position={[-3.3, 0, 0.6]} rotation={[0, 0.15, 0]}><MarketStall p={[0, 0, 0]} awning={['#2b6cb0', '#f4ead6']} /></group>
    <group position={[-3.0, 0, 3.6]} rotation={[0, -0.1, 0]}><MarketStall p={[0, 0, 0]} awning={['#2a9d8f', '#f4ead6']} /></group>
    <group position={[3.1, 0, -2.4]} rotation={[0, -0.3, 0]}><MarketStall p={[0, 0, 0]} awning={['#e8a03a', '#f4ead6']} /></group>
    <group position={[3.3, 0, 0.8]} rotation={[0, -0.12, 0]}><MarketStall p={[0, 0, 0]} awning={['#7a4a9a', '#f4ead6']} /></group>
    <group position={[2.9, 0, 3.8]} rotation={[0, 0.08, 0]}><MarketStall p={[0, 0, 0]} awning={['#c0392b', '#e8dcc4']} /></group>
    <group position={[-2.0, 0, -4.4]}><Barrel p={[0, 0, 0]} /></group>
    <group position={[2.1, 0, -4.2]} rotation={[0, 0.6, 0]}><Sack p={[0, 0, 0]} /></group>
    <group position={[0, 0, 5.2]}><AppleCrate p={[0, 0, 0]} /></group>
  </>);
