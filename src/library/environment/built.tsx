// Library environments — built sets: modern city, village, fantasy, sci-fi,
// historical torii path. Modular pieces {p, ry, scale?, color?} + composites.
// Fidelity upgrade: PBR canvas facades (brick/concrete/stone/paint), shared
// arch units (windows, doors, balconies, roofs, chimneys), glass shelter
// panels, signal visors, textured ground discs with roads/paths/plazas.
// Canvas signs use document-canvas textures (kit pattern, e.g. draw.ts).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {at, type PropP} from '../props/everyday';
import {StoneLantern, PineTree, Bush} from '../../engine/kits/forest/forest';
import {paintMat, glassMat, glowMat, woodMat, stoneMat, brickMat, concreteMat, asphaltMat, grassMat, soilMat, metalMat, paintedMetalMat, fabricMat, rep, stdMat, shade} from '../materials';
import {WindowUnit, DoorUnit, Balcony, GableRoof, Chimney, PicketFence, SidewalkCurb} from '../arch';

const texCache = new Map<string, THREE.CanvasTexture>();
const canvasTex = (key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
  if (texCache.has(key)) return texCache.get(key)!;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  texCache.set(key, t); return t;
};
const signMat = (text: string, bg: string, fg: string, sub?: string) => new THREE.MeshBasicMaterial({
  map: canvasTex('sign' + text + bg, 256, 160, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 ${sub ? 52 : 64}px Arial, sans-serif`;
    g.fillText(text, w / 2, sub ? h * 0.4 : h * 0.52);
    if (sub) { g.font = '700 30px Arial, sans-serif'; g.fillText(sub, w / 2, h * 0.7); }
  }),
});

/* ---------------- modern city ---------------- */

/** Glass office tower: concrete frame, spandrel bands, lit/dark window grid (front + side), entrance canopy, rooftop plant. Faces +z. */
export const OfficeTower: React.FC<PropP & {floors?: number; litSeed?: number}> = (P) => {
  const floors = P.floors ?? 6, H = floors * 1.05 + 0.6, W = 3.0;
  const frame = concreteMat(P.color ?? '#9fb2c4');
  const wins: React.ReactNode[] = [];
  for (let f = 0; f < floors; f++) for (let cxi = 0; cxi < 4; cxi++) {
    const lit = ((f * 7 + cxi * 3 + (P.litSeed ?? 1)) % 5) === 0;
    const wm = lit ? glowMat('#ffd98a', 0.9) : glassMat('#6f9fc4', 0.55);
    const y = 0.95 + f * 1.05;
    wins.push(<mesh key={`f${f}-${cxi}`} material={wm} position={[-W / 2 + 0.45 + cxi * 0.7, y, W / 2 + 0.02]}><planeGeometry args={[0.52, 0.66]} /></mesh>);
    wins.push(<mesh key={`s${f}-${cxi}`} material={wm} position={[W / 2 + 0.02, y, -W / 2 + 0.45 + cxi * 0.7]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.52, 0.66]} /></mesh>);
  }
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={frame} position={[0, H / 2, 0]}><boxGeometry args={[W, H, W]} /></mesh>
    {Array.from({length: floors}, (_, f) => (
      <mesh key={f} material={concreteMat(shade(P.color ?? '#9fb2c4', -0.12))} position={[0, 0.55 + f * 1.05, 0]}>
        <boxGeometry args={[W + 0.08, 0.16, W + 0.08]} /></mesh>))}
    <mesh castShadow material={concreteMat('#5d6a78')} position={[0, H + 0.12, 0]}><boxGeometry args={[W * 1.05, 0.24, W * 1.05]} /></mesh>
    {wins}
    {/* entrance: recessed doors + canopy */}
    <mesh material={glassMat('#22303c', 0.7)} position={[0, 0.75, W / 2 + 0.03]}><boxGeometry args={[1.15, 1.5, 0.08]} /></mesh>
    <mesh castShadow material={metalMat('#8a939c', 0.4)} position={[0, 1.62, W / 2 + 0.3]}><boxGeometry args={[1.6, 0.07, 0.6]} /></mesh>
    {/* rooftop plant */}
    <mesh castShadow material={metalMat('#7d858f', 0.5)} position={[-0.8, H + 0.45, -0.7]}><boxGeometry args={[0.9, 0.5, 0.7]} /></mesh>
    <mesh castShadow material={metalMat('#6e767f', 0.5)} position={[0.7, H + 0.35, 0.6]}><cylinderGeometry args={[0.22, 0.22, 0.5, 12]} /></mesh>
  </group>);
};

/** Brick apartment block: brick PBR facade, WindowUnits, arch Balconies, entrance door, parapet + chimneys. Faces +z. */
export const ApartmentBlock: React.FC<PropP & {floors?: number}> = (P) => {
  const floors = P.floors ?? 3, H = floors * 1.55 + 0.5, W = 4.4;
  const win = useMemo(() => WindowUnit({w: 0.95, h: 1.25, frame: '#e8e0cc'}), []);
  const balc = useMemo(() => Balcony({w: 1.7}), []);
  const door = useMemo(() => DoorUnit({w: 1.1, h: 2.2, color: '#4a3421'}), []);
  const chim1 = useMemo(() => Chimney({h: 0.9}), []);
  const chim2 = useMemo(() => Chimney({h: 0.9, color: '#8a4a3a'}), []);
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={brickMat(P.color ?? '#a05a40')} position={[0, H / 2, 0]}><boxGeometry args={[W, H, 2.3]} /></mesh>
    <mesh material={stoneMat('#a39a8a')} position={[0, 0.18, 0]}><boxGeometry args={[W + 0.06, 0.36, 2.36]} /></mesh>
    {Array.from({length: floors}, (_, f) => (
      <mesh key={`band${f}`} material={stoneMat('#b0a696')} position={[0, 0.5 + (f + 1) * 1.55, 0]}><boxGeometry args={[W + 0.1, 0.14, 2.4]} /></mesh>))}
    {Array.from({length: floors}, (_, f) => [-1.45, 0, 1.45].map((x) => (
      <group key={`${f}-${x}`} position={[x, 0.85 + f * 1.55, 1.16]}>
        <primitive object={win} />
        {f > 0 && <primitive object={balc} position={[0, -0.12, 0.02]} />}
      </group>)))}
    <group position={[0, 0, 1.16]}><primitive object={door} /></group>
    {/* parapet + chimneys */}
    <mesh castShadow material={concreteMat('#8f8a7c')} position={[0, H + 0.16, 0]}><boxGeometry args={[W * 1.03, 0.3, 2.5]} /></mesh>
    <group position={[-1.6, H + 0.25, -0.5]}><primitive object={chim1} /></group>
    <group position={[1.5, H + 0.25, 0.4]} scale={0.85}><primitive object={chim2} /></group>
  </group>);
};

/** Zebra crossing: asphalt pad (textured) + worn stripes + stop line. */
export const Crosswalk: React.FC<PropP & {length?: number}> = (P) => (
  <group {...at(P)}>
    <mesh receiveShadow material={rep(asphaltMat(), 2, 1)} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[P.length ?? 5, 4.6]} /></mesh>
    {Array.from({length: 5}, (_, i) => <mesh key={i} material={stdMat('#e9e4d4', 0.9)} position={[-1.9 + i * 0.95, 0.03, 0]}><boxGeometry args={[0.5, 0.012, 4.2]} /></mesh>)}
    <mesh material={stdMat('#e9e4d4', 0.9)} position={[0, 0.03, -2.05]}><boxGeometry args={[P.length ?? 5, 0.012, 0.35]} /></mesh>
  </group>);

/** Traffic light: enamelled pole with flange base, signal arm, 3-lamp head with visors (green lit). */
export const TrafficLight: React.FC<PropP> = (P) => {
  const im = paintedMetalMat('#3a3f46');
  const lamps: [string, number, number][] = [['#d0342c', 3.58, 0.06], ['#e8b84a', 3.28, 0.08], ['#2a9d5f', 2.98, 1.1]];
  return (<group {...at(P)}>
    <mesh castShadow material={im} position={[0, 0.14, 0]}><cylinderGeometry args={[0.19, 0.24, 0.28, 12]} /></mesh>
    <mesh castShadow material={im} position={[0, 1.95, 0]}><cylinderGeometry args={[0.055, 0.085, 3.7, 12]} /></mesh>
    <mesh castShadow material={im} position={[0.78, 3.72, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 1.65, 10]} /></mesh>
    <mesh castShadow material={paintedMetalMat('#23262b')} position={[1.5, 3.28, 0]}><boxGeometry args={[0.34, 0.95, 0.26]} /></mesh>
    {lamps.map(([c, y, lit]) => (<group key={c} position={[1.5, y, 0.14]}>
      <mesh material={glowMat(c, lit * 1.8)}><sphereGeometry args={[0.085, 12, 10]} /></mesh>
      <mesh material={paintedMetalMat('#23262b')} rotation={[0.7, 0, 0]} position={[0, 0.07, 0.05]}><coneGeometry args={[0.11, 0.13, 10, 1, true]} /></mesh>
    </group>))}
    <mesh material={im} position={[0, 2.6, 0]}><cylinderGeometry args={[0.1, 0.1, 0.12, 10]} /></mesh>
  </group>);
};

/** Bus stop: enamel posts, glass back + side screens, roof, slat bench, timetable panel, route sign. */
export const BusStop: React.FC<PropP> = (P) => {
  const sign = useMemo(() => signMat('BUS', '#2b6cb0', '#ffffff'), []);
  const im = paintedMetalMat('#3a3f46');
  const glass = glassMat('#a8c8d8', 0.3);
  return (<group {...at(P)}>
    {[-0.95, 0.95].map((x) => <mesh key={x} castShadow material={im} position={[x, 1.25, -0.4]}><boxGeometry args={[0.07, 2.5, 0.07]} /></mesh>)}
    <mesh material={glass} position={[0, 1.05, -0.42]}><boxGeometry args={[1.95, 1.5, 0.03]} /></mesh>
    <mesh material={glass} position={[-0.98, 1.05, -0.1]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.6, 1.5, 0.03]} /></mesh>
    <mesh castShadow material={paintedMetalMat('#7fa8c9')} position={[0, 2.56, -0.05]} rotation={[-0.1, 0, 0]}><boxGeometry args={[2.3, 0.07, 1.15]} /></mesh>
    <mesh material={im} position={[0, 1.82, -0.42]}><boxGeometry args={[2.0, 0.06, 0.06]} /></mesh>
    {/* bench slats */}
    {[-0.14, 0, 0.14].map((z) => <mesh key={z} castShadow material={woodMat('#8a5a32', 'oak')} position={[0.1, 0.55, -0.25 + z]}><boxGeometry args={[1.8, 0.045, 0.12]} /></mesh>)}
    {[-0.7, 0.9].map((x) => <mesh key={x} castShadow material={im} position={[x, 0.27, -0.25]}><boxGeometry args={[0.06, 0.54, 0.4]} /></mesh>)}
    {/* timetable panel */}
    <group position={[0.68, 1.1, -0.38]}>
      <mesh material={im}><boxGeometry args={[0.42, 0.62, 0.04]} /></mesh>
      <mesh position={[0, 0, 0.025]} material={stdMat('#f4f1ea', 0.8)}><planeGeometry args={[0.36, 0.54]} /></mesh>
    </group>
    <mesh castShadow material={im} position={[1.35, 1.5, 0.3]}><cylinderGeometry args={[0.04, 0.04, 3, 10]} /></mesh>
    <mesh position={[1.35, 2.78, 0.3]} material={sign}><planeGeometry args={[0.62, 0.4]} /></mesh>
    <mesh position={[1.35, 2.78, 0.3]} rotation={[0, Math.PI, 0]} material={sign}><planeGeometry args={[0.62, 0.4]} /></mesh>
  </group>);
};

/* ---------------- suburb (representative exterior piece) ---------------- */

/** Suburban siding house (representative piece of the kit's suburb street): painted siding, gabled roof rotated ridge-front, porch, shutters, dormer. */
export const SuburbanHouse: React.FC<PropP> = (P) => {
  const siding = P.color ?? '#d8e2ea';
  const roof = useMemo(() => GableRoof({w: 3.0, h: 1.5, d: 3.6, color: '#6e5a52'}), []);
  const doorU = useMemo(() => DoorUnit({w: 0.95, h: 2.1, color: '#3f5f9a'}), []);
  const winL = useMemo(() => WindowUnit({w: 0.85, h: 1.05, frame: '#f2ead8'}), []);
  const winR = useMemo(() => WindowUnit({w: 0.7, h: 0.95, frame: '#f2ead8'}), []);
  const chim = useMemo(() => Chimney({h: 1.1}), []);
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={paintMat(siding)} position={[0, 1.3, 0]}><boxGeometry args={[3.6, 2.6, 3]} /></mesh>
    <mesh material={stoneMat('#9a9284')} position={[0, 0.16, 0]}><boxGeometry args={[3.66, 0.32, 3.06]} /></mesh>
    <mesh material={paintMat('#f2ead8')} position={[0, 2.52, 0]}><boxGeometry args={[3.68, 0.14, 3.08]} /></mesh>
    <group position={[0, 2.62, 0]} rotation={[0, Math.PI / 2, 0]}><primitive object={roof} /></group>
    <group position={[0.85, 3.15, 0.9]}><primitive object={chim} /></group>
    {/* dormer on the front slope */}
    <group position={[-0.9, 3.05, 1.28]} rotation={[-0.55, 0, 0]}>
      <mesh castShadow material={paintMat(siding)}><boxGeometry args={[0.85, 0.75, 0.7]} /></mesh>
      <mesh castShadow material={paintMat('#6e5a52')} position={[0, 0.45, 0.05]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.95, 0.07, 0.85]} /></mesh>
      <mesh material={glassMat('#ffd98a', 0.45)} position={[0, 0.02, 0.36]}><planeGeometry args={[0.55, 0.5]} /></mesh>
    </group>
    <group position={[-1.1, 0.95, 1.53]}><primitive object={winL} /></group>
    <group position={[1.25, 1.05, 1.53]}><primitive object={winR} /></group>
    <group position={[-0.15, 0, 1.53]}><primitive object={doorU} /></group>
    {/* porch */}
    <mesh castShadow material={woodMat('#8a5a32', 'oak')} position={[0.55, 0.14, 2.15]}><boxGeometry args={[1.8, 0.28, 1.15]} /></mesh>
    {[0.05, 1.05].map((x) => <mesh key={x} castShadow material={paintMat('#f2ead8')} position={[x + 0.05, 1.45, 2.6]}><cylinderGeometry args={[0.045, 0.055, 2.3, 10]} /></mesh>)}
    <mesh castShadow material={paintMat('#6e5a52')} position={[0.55, 2.66, 2.12]} rotation={[-0.16, 0, 0]}><boxGeometry args={[1.95, 0.08, 1.3]} /></mesh>
    <mesh material={paintMat('#f2ead8')} position={[0.55, 0.42, 2.6]}><boxGeometry args={[1.9, 0.06, 0.08]} /></mesh>
    {/* mailbox + house number */}
    <mesh castShadow material={paintedMetalMat('#3a3f46')} position={[1.35, 0.85, 2.62]}><boxGeometry args={[0.3, 0.22, 0.4]} /></mesh>
    <mesh material={paintMat('#f2ead8')} position={[0.35, 1.75, 1.55]}><boxGeometry args={[0.3, 0.16, 0.04]} /></mesh>
  </group>);
};

/* ---------------- village ---------------- */

/** Timber-framed cottage: plaster walls, proud timber grid, stone plinth, flower boxes, vine, terracotta gable roof. Faces +z. */
export const VillageCottage: React.FC<PropP> = (P) => {
  const plaster = P.color ?? '#f0e2c8';
  const roof = useMemo(() => GableRoof({w: 2.6, h: 1.35, d: 3.2, color: '#b0563a'}), []);
  const doorU = useMemo(() => DoorUnit({w: 0.9, h: 1.95, color: '#5d4028'}), []);
  const win = useMemo(() => WindowUnit({w: 0.62, h: 0.72, frame: '#7a5230'}), []);
  const chim = useMemo(() => Chimney({h: 1.0, color: '#9a8d84'}), []);
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={paintMat(plaster)} position={[0, 1.15, 0]}><boxGeometry args={[3.2, 2.3, 2.6]} /></mesh>
    <mesh material={stoneMat('#8d8578')} position={[0, 0.2, 0]}><boxGeometry args={[3.26, 0.4, 2.66]} /></mesh>
    {/* timber frame proud of the plaster */}
    {[-1.55, -0.8, 0.8, 1.55].map((x) => <mesh key={x} material={woodMat('#5d4028', 'walnut')} position={[x, 1.3, 1.33]}><boxGeometry args={[0.15, 2.05, 0.07]} /></mesh>)}
    {[0.5, 1.15, 1.9, 2.28].map((y) => <mesh key={y} material={woodMat('#5d4028', 'walnut')} position={[0, y, 1.33]}><boxGeometry args={[3.22, 0.15, 0.07]} /></mesh>)}
    <mesh material={woodMat('#5d4028', 'walnut')} position={[0, 1.55, 1.33]} rotation={[0, 0, 0.55]}><boxGeometry args={[1.15, 0.13, 0.06]} /></mesh>
    <mesh material={woodMat('#5d4028', 'walnut')} position={[0, 1.55, 1.33]} rotation={[0, 0, -0.55]}><boxGeometry args={[1.15, 0.13, 0.06]} /></mesh>
    <group position={[0, 2.3, 0]} rotation={[0, Math.PI / 2, 0]}><primitive object={roof} /></group>
    <group position={[0.8, 2.9, 0.5]}><primitive object={chim} /></group>
    <group position={[0, 0, 1.33]}><primitive object={doorU} /></group>
    {[-1.05, 1.05].map((x) => (<group key={x} position={[x, 1.0, 1.33]}>
      <primitive object={win} />
      {/* flower box */}
      <mesh castShadow material={woodMat('#7a5230', 'oak')} position={[0, -0.08, 0.22]}><boxGeometry args={[0.7, 0.16, 0.2]} /></mesh>
      <mesh material={grassMat()} position={[0, 0.04, 0.22]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.3, 8, 6]} /></mesh>
      {[['#e85a7a', -0.2], ['#f4c84a', 0.05], ['#e85a7a', 0.22]].map(([c, fx], i) => (
        <mesh key={i} material={stdMat(c as string, 0.6)} position={[fx as number, 0.14, 0.26]}><sphereGeometry args={[0.05, 8, 6]} /></mesh>))}
    </group>))}
    {/* climbing vine at the corner */}
    {[0.9, 1.5, 2.1].map((y, i) => (
      <mesh key={i} castShadow material={grassMat()} position={[-1.62, y, 0.7 + i * 0.25]} scale={[1, 0.75, 1]}><icosahedronGeometry args={[0.32 - i * 0.04, 1]} /></mesh>))}
  </group>);
};

/** Stone well: stone ring with water glint, posts, shingled pitched roof, crank axle, rope + bucket. */
export const Well: React.FC<PropP> = (P) => {
  const sm = stoneMat('#8d8578');
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={sm} position={[0, 0.32, 0]}><cylinderGeometry args={[0.62, 0.68, 0.64, 14]} /></mesh>
    <mesh material={stoneMat('#9a9284')} position={[0, 0.68, 0]}><torusGeometry args={[0.6, 0.07, 8, 20]} /></mesh>
    <mesh material={paintedMetalMat('#1c2e3a')} position={[0, 0.5, 0]}><circleGeometry args={[0.5, 18]} /></mesh>
    {[-0.62, 0.62].map((x) => <mesh key={x} castShadow material={woodMat('#6b4423', 'walnut')} position={[x, 1.15, 0]}><boxGeometry args={[0.09, 1.5, 0.09]} /></mesh>)}
    {/* pitched shingle roof */}
    {[-1, 1].map((sx) => <mesh key={sx} castShadow material={paintMat('#7a4a36')} position={[sx * 0.42, 1.95, 0]} rotation={[0, 0, -sx * 0.62]}><boxGeometry args={[1.05, 0.06, 1.5]} /></mesh>)}
    <mesh material={stoneMat('#9a9284')} position={[0, 2.22, 0]}><boxGeometry args={[0.2, 0.1, 1.55]} /></mesh>
    {/* axle + crank */}
    <mesh castShadow material={woodMat('#8a5a32', 'oak')} position={[0, 1.62, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 1.45, 10]} /></mesh>
    <mesh material={metalMat('#3a3f46', 0.4)} position={[0.78, 1.62, 0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.26, 8]} /></mesh>
    <mesh material={woodMat('#5d4028', 'walnut')} position={[0.78, 1.62, 0.26]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.028, 0.028, 0.16, 8]} /></mesh>
    {/* rope + bucket */}
    <mesh material={stdMat('#a8905e', 1)} position={[0, 1.3, 0]}><cylinderGeometry args={[0.014, 0.014, 0.62, 6]} /></mesh>
    <group position={[0, 0.86, 0]}>
      <mesh castShadow material={woodMat('#7a5230', 'oak')}><cylinderGeometry args={[0.16, 0.12, 0.24, 12, 1, true]} /></mesh>
      <mesh material={paintedMetalMat('#3a3f46')} position={[0, 0.06, 0]}><torusGeometry args={[0.155, 0.012, 6, 18]} /></mesh>
      <mesh material={stdMat('#a8905e', 1)} position={[0, 0.15, 0]} rotation={[0, 0, 0.4]}><torusGeometry args={[0.13, 0.012, 6, 14, Math.PI]} /></mesh>
    </group>
  </group>);
};

/** Picket fence run along local +x (shared arch component). */
export const FenceRun: React.FC<PropP & {length?: number}> = (P) => {
  const fence = useMemo(() => PicketFence({len: P.length ?? 3.2, color: P.color ?? '#efe4cc'}), [P.length, P.color]);
  return (<group {...at(P)}><primitive object={fence} /></group>);
};

/* ---------------- fantasy ---------------- */

/** Castle gate: stone towers with arrow slits, crenellated wall, portcullis, banners, torch sconces. Faces +z. */
export const CastleGate: React.FC<PropP> = (P) => {
  const sm = stoneMat('#9a8d84');
  const dm = stoneMat('#7d746c');
  return (<group {...at(P)}>
    {[-2.1, 2.1].map((x) => (<group key={x} position={[x, 0, 0]}>
      <mesh castShadow receiveShadow material={sm} position={[0, 1.9, 0]}><cylinderGeometry args={[0.95, 1.12, 3.8, 14]} /></mesh>
      <mesh material={dm} position={[0, 0.45, 0]}><cylinderGeometry args={[1.14, 1.2, 0.5, 14]} /></mesh>
      <mesh castShadow material={dm} position={[0, 4.0, 0]}><cylinderGeometry args={[1.08, 0.98, 0.4, 14]} /></mesh>
      {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2; return (
        <mesh key={i} castShadow material={sm} position={[Math.cos(a) * 1.02, 4.42, Math.sin(a) * 1.02]}><boxGeometry args={[0.3, 0.45, 0.3]} /></mesh>); })}
      {/* arrow slits + small window */}
      <mesh material={stdMat('#171310', 1)} position={[0, 2.9, 1.02]}><boxGeometry args={[0.13, 0.55, 0.06]} /></mesh>
      <mesh material={glowMat('#ffb84d', 0.7)} position={[0, 3.5, 1.0]}><boxGeometry args={[0.2, 0.3, 0.05]} /></mesh>
      {/* banner */}
      <mesh castShadow material={fabricMat('#b03a2e')} position={[0, 2.2, 1.06]}><boxGeometry args={[0.55, 1.35, 0.04]} /></mesh>
      <mesh material={metalMat('#e8b84a', 0.3)} position={[0, 2.2, 1.09]}><boxGeometry args={[0.2, 0.45, 0.02]} /></mesh>
      {/* torch sconce */}
      <mesh material={paintedMetalMat('#3a3f46')} position={[0.8, 2.6, 0.55]}><cylinderGeometry args={[0.03, 0.05, 0.3, 8]} /></mesh>
      <mesh material={glowMat('#ff9a3a', 1.6)} position={[0.8, 2.85, 0.55]}><coneGeometry args={[0.09, 0.24, 8]} /></mesh>
    </group>))}
    <mesh castShadow receiveShadow material={sm} position={[0, 2.2, -0.25]}><boxGeometry args={[3.4, 4.4, 0.9]} /></mesh>
    <mesh castShadow material={dm} position={[0, 4.55, -0.25]}><boxGeometry args={[3.5, 0.3, 1.0]} /></mesh>
    {Array.from({length: 5}, (_, i) => <mesh key={i} castShadow material={sm} position={[-1.45 + i * 0.72, 4.9, -0.25]}><boxGeometry args={[0.4, 0.45, 0.95]} /></mesh>)}
    {/* arched opening + portcullis */}
    <mesh material={stdMat('#171310', 1)} position={[0, 1.3, 0.21]}><boxGeometry args={[1.7, 2.6, 0.06]} /></mesh>
    <mesh material={stdMat('#171310', 1)} position={[0, 2.62, 0.21]}><cylinderGeometry args={[0.85, 0.85, 0.06, 18, 1, false, 0, Math.PI]} /></mesh>
    {[-0.55, -0.18, 0.18, 0.55].map((x) => <mesh key={x} material={metalMat('#5d6a78', 0.45)} position={[x, 1.35, 0.27]}><boxGeometry args={[0.06, 2.5, 0.04]} /></mesh>)}
    {[0.55, 1.15, 1.75, 2.35].map((y) => <mesh key={y} material={metalMat('#5d6a78', 0.45)} position={[0, y, 0.27]}><boxGeometry args={[1.6, 0.06, 0.04]} /></mesh>)}
    <mesh material={stoneMat('#7d746c')} position={[0, 2.62, 0.22]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.88, 0.09, 8, 20, Math.PI]} /></mesh>
  </group>);
};

/** Glowing crystal cluster on a rocky base. */
export const CrystalCluster: React.FC<PropP> = (P) => {
  const cols = ['#9a6ae8', '#5ad8e8', '#c09aff', '#7ae8c9', '#9a6ae8'];
  const rock = stoneMat('#7d7f85');
  return (<group {...at(P)}>
    {[[0, 0, 0, 1.15, 0.1], [0.42, 0.1, 0.15, 0.8, 0.45], [-0.4, 0.05, 0.2, 0.65, -0.4], [0.15, -0.1, -0.35, 0.55, 0.2], [-0.2, 0.12, -0.25, 0.45, -0.55]].map(([x, y, z, s, tilt], i) => (
      <mesh key={i} castShadow material={glowMat(cols[i], 0.55)} position={[x, 0.45 * s + y, z]} rotation={[0, i, tilt]} scale={[0.32 * s, 1.05 * s, 0.32 * s]}>
        <octahedronGeometry args={[1, 0]} /></mesh>))}
    {[[0.7, 1.15, 0.4], [-0.6, 0.95, -0.4]].map(([x, y, z], i) => (
      <mesh key={`sp${i}`} material={glowMat(cols[i + 1], 1.2)} position={[x, y, z]}><octahedronGeometry args={[0.07, 0]} /></mesh>))}
    <mesh receiveShadow castShadow material={rock} position={[0, 0.1, 0]} scale={[1.25, 0.4, 1]}><icosahedronGeometry args={[0.58, 1]} /></mesh>
  </group>);
};

/* ---------------- sci-fi ---------------- */

/** Futuristic tower: brushed-metal tapered hull, panel bands, glowing rings, emissive slits, antenna beacon. */
export const SciFiTower: React.FC<PropP & {rings?: number}> = (P) => {
  const rings = P.rings ?? 3;
  const hull = metalMat(P.color ?? '#c8ced6', 0.35);
  return (<group {...at(P)}>
    <mesh castShadow material={concreteMat('#6e767f')} position={[0, 0.25, 0]}><cylinderGeometry args={[1.5, 1.7, 0.5, 14]} /></mesh>
    <mesh castShadow receiveShadow material={hull} position={[0, 2.6, 0]}><cylinderGeometry args={[0.85, 1.25, 5.2, 14]} /></mesh>
    {Array.from({length: rings}, (_, i) => (<React.Fragment key={i}>
      <mesh material={glowMat('#37c8e8', 1.4)} position={[0, 1.4 + i * 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.12 - i * 0.09, 0.045, 8, 30]} /></mesh>
      <mesh material={metalMat('#5d6a78', 0.4)} position={[0, 0.85 + i * 1.5, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.16 - i * 0.09, 0.03, 6, 30]} /></mesh>
    </React.Fragment>))}
    {[0.7, 2.2, 3.7].map((y, i) => (
      <mesh key={i} material={glowMat('#9fe8ff', 1.1)} position={[0, y, 1.08 - i * 0.12]}><boxGeometry args={[0.3, 0.12, 0.04]} /></mesh>))}
    <mesh material={metalMat('#3a3f46', 0.4)} position={[0, 5.5, 0]}><cylinderGeometry args={[0.03, 0.05, 0.7, 8]} /></mesh>
    <mesh material={glowMat('#ff5a42', 1.8)} position={[0, 5.92, 0]}><sphereGeometry args={[0.08, 10, 8]} /></mesh>
  </group>);
};

/** Holographic billboard on a pole (faces +z), with backlight edge strip. */
export const HoloBillboard: React.FC<PropP> = (P) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({
    map: canvasTex('holo', 512, 256, (g, w, h) => {
      g.fillStyle = '#0a1c2c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(80,220,255,0.5)'; g.lineWidth = 2;
      for (let x = 0; x <= w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y <= h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = '#7ae8ff'; g.font = '900 84px Arial'; g.textAlign = 'center';
      g.fillText('NEO CITY', w / 2, h * 0.52);
      g.font = '700 40px Arial'; g.fillStyle = '#ffb84d'; g.fillText('SKYPORT ▸ 2099', w / 2, h * 0.75);
    }), transparent: true, opacity: 0.92,
  }), []);
  return (<group {...at(P)}>
    <mesh castShadow material={metalMat('#3a4148', 0.45)} position={[0, 1.8, 0]}><cylinderGeometry args={[0.09, 0.15, 3.6, 12]} /></mesh>
    <mesh castShadow material={metalMat('#23262b', 0.4)} position={[0, 3.9, 0]}><boxGeometry args={[3.1, 1.65, 0.14]} /></mesh>
    <mesh position={[0, 3.9, 0.085]} material={glowMat('#37c8e8', 0.9)}><planeGeometry args={[3.0, 0.05]} /></mesh>
    <mesh position={[0, 3.9, 0.09]} material={mat}><planeGeometry args={[2.9, 1.45]} /></mesh>
    <mesh position={[0, 3.9, -0.09]} rotation={[0, Math.PI, 0]} material={mat}><planeGeometry args={[2.9, 1.45]} /></mesh>
  </group>);
};

/** Monorail pylon + guideway beam segment with glow strip and insulator caps. */
export const MonorailPylon: React.FC<PropP> = (P) => (
  <group {...at(P)}>
    <mesh castShadow receiveShadow material={concreteMat('#9aa2ac')} position={[0, 2.2, 0]}><boxGeometry args={[0.55, 4.4, 0.95]} /></mesh>
    <mesh material={concreteMat('#8a939c')} position={[0, 0.3, 0]}><boxGeometry args={[1.1, 0.6, 1.5]} /></mesh>
    <mesh castShadow material={concreteMat('#7d858f')} position={[0, 4.55, 0]}><boxGeometry args={[1.3, 0.35, 1.5]} /></mesh>
    <mesh castShadow material={metalMat('#5d6a78', 0.4)} position={[0, 4.88, 0]}><boxGeometry args={[5.2, 0.22, 0.72]} /></mesh>
    <mesh material={glowMat('#37c8e8', 1.1)} position={[0, 4.72, 0]}><boxGeometry args={[5.2, 0.05, 0.74]} /></mesh>
    {[-0.5, 0.5].map((x) => <mesh key={x} material={metalMat('#3a4148', 0.4)} position={[x, 4.45, 0]}><cylinderGeometry args={[0.07, 0.09, 0.22, 8]} /></mesh>)}
  </group>);

/* ---------------- historical torii path ---------------- */

/** Vermilion torii gate with stone footings and gold pillar bands (generic historical piece). ~5 m tall. */
export const ToriiGate: React.FC<PropP> = (P) => {
  const red = paintMat(P.color ?? '#c0392b');
  const dark = paintMat('#2b2118');
  return (<group {...at(P)}>
    {[-2.3, 2.3].map((x) => (<group key={x}>
      <mesh castShadow material={stoneMat('#8d8578')} position={[x, 0.14, 0]}><cylinderGeometry args={[0.42, 0.5, 0.28, 14]} /></mesh>
      <mesh castShadow material={red} position={[x, 2.15, 0]} rotation={[0, 0, x > 0 ? 0.045 : -0.045]}><cylinderGeometry args={[0.21, 0.26, 4.3, 14]} /></mesh>
      <mesh material={metalMat('#c9a24a', 0.35)} position={[x, 0.55, 0]}><torusGeometry args={[0.26, 0.035, 8, 18]} /></mesh>
    </group>))}
    <mesh castShadow material={red} position={[-2.85, 4.64, 0]} rotation={[0, 0, 0.045]}><boxGeometry args={[1.7, 0.3, 0.44]} /></mesh>
    <mesh castShadow material={red} position={[2.85, 4.64, 0]} rotation={[0, 0, -0.045]}><boxGeometry args={[1.7, 0.3, 0.44]} /></mesh>
    <mesh castShadow material={red} position={[0, 4.44, 0]}><boxGeometry args={[4.6, 0.34, 0.46]} /></mesh>
    <mesh castShadow material={dark} position={[0, 4.7, 0]}><boxGeometry args={[6.7, 0.15, 0.52]} /></mesh>
    <mesh castShadow material={red} position={[0, 3.55, 0]}><boxGeometry args={[5.1, 0.26, 0.38]} /></mesh>
    <mesh material={red} position={[0, 4.0, 0]}><boxGeometry args={[0.26, 0.62, 0.32]} /></mesh>
    <mesh material={paintMat('#2b2118')} position={[0, 4.0, 0.17]}><planeGeometry args={[0.18, 0.4]} /></mesh>
  </group>);
};

/** Big hanging paper lantern with a painted glyph (drawn twice so one faces +z). */
export const BigPaperLantern: React.FC<PropP & {glyph?: string}> = (P) => {
  const mat = useMemo(() => {
    const tex = canvasTex('biglantern' + (P.glyph ?? '忍'), 512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e85a3a'); gr.addColorStop(0.5, '#f2762e'); gr.addColorStop(1, '#d84a2c');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(120,30,10,0.35)'; g.lineWidth = 3;
      for (let y = 18; y < h; y += 26) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.fillStyle = '#2b1608'; g.font = '900 130px "Noto Serif CJK JP", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(P.glyph ?? '忍', w * 0.25, h * 0.52); g.fillText(P.glyph ?? '忍', w * 0.75, h * 0.52);
    });
    return new THREE.MeshStandardMaterial({map: tex, roughness: 0.6, emissive: '#ff7a3a', emissiveIntensity: 0.5, emissiveMap: tex});
  }, [P.glyph]);
  return (<group {...at(P)}>
    <mesh castShadow position={[0, 0, 0]} scale={[1, 1.12, 1]} material={mat}><sphereGeometry args={[0.62, 28, 20]} /></mesh>
    <mesh position={[0, 0.72, 0]} material={woodMat('#2b2118', 'walnut')}><cylinderGeometry args={[0.2, 0.24, 0.12, 14]} /></mesh>
    <mesh position={[0, -0.72, 0]} material={woodMat('#2b2118', 'walnut')}><cylinderGeometry args={[0.24, 0.2, 0.12, 14]} /></mesh>
    <mesh position={[0, -0.82, 0]} material={metalMat('#e8b84a', 0.35)}><sphereGeometry args={[0.045, 10, 8]} /></mesh>
    <mesh position={[0, -0.98, 0]} material={paintMat('#c0392b')}><coneGeometry args={[0.06, 0.26, 10]} /></mesh>
  </group>);
};

/** String of small paper lanterns sagging between two points, with visible wire segments. */
export const LanternString: React.FC<{a: [number, number, number]; b: [number, number, number]; sag?: number; count?: number}> =
  ({a, b, sag = 0.5, count = 7}) => {
    const items = Array.from({length: count}, (_, i) => {
      const u = (i + 0.5) / count;
      const x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u;
      const y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag;
      return {x, y, z, u};
    });
    const wirePts = [a, ...items.map((it) => [it.x, it.y + 0.22, it.z] as [number, number, number]), b];
    const wire = (p0: [number, number, number], p1: [number, number, number], i: number) => {
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
      const len = Math.hypot(dx, dy, dz);
      const angZ = Math.atan2(dy, Math.hypot(dx, dz));
      const yaw = Math.atan2(-dz, dx);
      return (<mesh key={i} position={[(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2]} rotation={[0, yaw, angZ]}>
        <cylinderGeometry args={[0.012, 0.012, len, 5]} />
        <meshStandardMaterial color="#2b2118" roughness={0.9} /></mesh>);
    };
    return (<group>
      {wirePts.slice(0, -1).map((p0, i) => wire(p0, wirePts[i + 1], i))}
      {items.map((it, i) => (<group key={i} position={[it.x, it.y, it.z]}>
        <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.015, 0.015, 0.22, 6]} /><meshStandardMaterial color="#2b2118" roughness={0.9} /></mesh>
        <mesh castShadow scale={[1, 1.1, 1]} material={glowMat(i % 2 ? '#f2762e' : '#e84a4a', 0.8)}>
          <sphereGeometry args={[0.19, 16, 12]} /></mesh>
        <mesh position={[0, -0.24, 0]}><coneGeometry args={[0.04, 0.14, 8]} /><meshStandardMaterial color="#e8b84a" roughness={0.7} /></mesh>
      </group>))}
    </group>);
  };

/* ---------------- composites ---------------- */

/** Modern city block diorama with textured ground, road strip and sidewalk/curb. */
export const ModernCityBlock: React.FC = () => {
  const walk = useMemo(() => SidewalkCurb({len: 16}), []);
  return (<>
    <mesh receiveShadow material={rep(concreteMat('#a8a294'), 4, 4)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><circleGeometry args={[13, 36]} /></mesh>
    <group position={[0, 0, 4.6]}><primitive object={walk} /></group>
    <OfficeTower p={[-3.6, 0, -3.4]} floors={7} litSeed={2} />
    <OfficeTower p={[3.8, 0, -4.2]} ry={-0.2} floors={5} litSeed={5} color="#b8c4d0" />
    <ApartmentBlock p={[-3.9, 0, 1.8]} ry={0.12} floors={3} />
    <ApartmentBlock p={[4.1, 0, 1.4]} ry={-0.1} floors={2} color="#c48a6a" />
    <Crosswalk p={[0, 0.01, 3.4]} length={5.4} />
    <TrafficLight p={[2.5, 0, 0.9]} ry={Math.PI} />
    <BusStop p={[-2.5, 0, 0.4]} ry={0.15} />
  </>);
};

/** Village square diorama: grass ground, soil plaza, cottages, well, fences. */
export const VillageSquare: React.FC = () => (<>
  <mesh receiveShadow material={rep(grassMat(), 4, 4)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><circleGeometry args={[12, 36]} /></mesh>
  <mesh receiveShadow material={rep(soilMat(), 3, 3)} rotation={[-Math.PI / 2, 0, 0]} position={[0.2, -0.005, -0.6]}><circleGeometry args={[3.4, 28]} /></mesh>
  <VillageCottage p={[-3.4, 0, -2.8]} ry={0.25} />
  <VillageCottage p={[3.6, 0, -2.4]} ry={-0.2} color="#e8d8b8" />
  <VillageCottage p={[-4.2, 0, 1.2]} ry={0.7} scale={0.9} color="#f0e2c8" />
  <Well p={[0.2, 0, -1.2]} />
  <FenceRun p={[2.9, 0, 1.6]} ry={0.5} length={3.4} />
  <FenceRun p={[-3.0, 0, 2.2]} ry={-0.3} length={2.8} />
  <StoneLantern p={[1.7, 0, -2.6]} ry={0.4} />
  <Bush p={[-2.0, 0, -3.4]} /><Bush p={[2.2, 0, -3.2]} scale={0.9} />
</>);

/** Fantasy gate diorama on gravel ground. */
export const FantasyGate: React.FC = () => (<>
  <mesh receiveShadow material={rep(soilMat(), 4, 4)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><circleGeometry args={[12, 36]} /></mesh>
  <mesh receiveShadow material={rep(stoneMat('#8d8578'), 3, 3)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.6]}><circleGeometry args={[3.2, 28]} /></mesh>
  <CastleGate p={[0, 0, -2.5]} />
  <CrystalCluster p={[-3.4, 0, -0.6]} />
  <CrystalCluster p={[3.6, 0, -0.4]} scale={0.8} />
  <PineTree p={[-4.6, 0, -3.4]} scale={1.2} /><PineTree p={[4.8, 0, -3.0]} scale={1.05} ry={1.2} />
  <Bush p={[-2.2, 0, 0.8]} /><Bush p={[2.4, 0, 1.1]} scale={1.15} />
</>);

/** Sci-fi plaza diorama: dark paved plaza with glow inlay ring. */
export const SciFiPlaza: React.FC = () => (<>
  <mesh receiveShadow material={rep(concreteMat('#5d6a78'), 4, 4)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><circleGeometry args={[12, 36]} /></mesh>
  <mesh material={glowMat('#37c8e8', 0.9)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1]}><ringGeometry args={[2.6, 2.78, 40]} /></mesh>
  <mesh material={rep(asphaltMat(), 3, 1)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 2.6]}><planeGeometry args={[12, 2.2]} /></mesh>
  <SciFiTower p={[-3.4, 0, -3]} rings={4} />
  <SciFiTower p={[3.6, 0, -3.6]} ry={0.7} rings={3} color="#d8dee6" scale={0.9} />
  <HoloBillboard p={[0, 0, -4.4]} />
  <MonorailPylon p={[-1.8, 0, -0.8]} />
  <MonorailPylon p={[1.9, 0, -0.8]} ry={0.1} />
  <OfficeTower p={[4.4, 0, 0.8]} ry={-0.5} floors={4} litSeed={9} color="#aebfd2" />
</>);

/** Torii path diorama: gate, big lantern, stone lanterns, pines, string lanterns, textured path. */
export const ToriiPath: React.FC = () => (<>
  <mesh receiveShadow material={rep(grassMat(), 4, 4)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><circleGeometry args={[13, 36]} /></mesh>
  <mesh receiveShadow material={rep(soilMat(), 1, 4)} position={[0, 0.015, -1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 13]} /></mesh>
  <ToriiGate p={[0, 0, -3.2]} />
  <BigPaperLantern p={[0, 3.35, -3.2]} scale={1.15} />
  <StoneLantern p={[-1.7, 0, -1.6]} ry={0.3} /><StoneLantern p={[1.7, 0, -1.6]} ry={-0.2} lit={0.5} />
  <StoneLantern p={[-1.8, 0, 1.2]} ry={-0.3} scale={0.9} /><StoneLantern p={[1.8, 0, 1.4]} ry={0.25} scale={0.9} lit={0.4} />
  <PineTree p={[-3.8, 0, -3.8]} scale={1.15} /><PineTree p={[3.9, 0, -3.4]} scale={1.0} ry={1.1} />
  <PineTree p={[-3.4, 0, 0.8]} scale={0.85} ry={2.0} /><PineTree p={[3.5, 0, 1.2]} scale={0.8} ry={0.4} />
  <LanternString a={[-3.2, 3.4, -0.4]} b={[3.2, 3.4, -0.4]} sag={0.45} />
  <Bush p={[-2.4, 0, -2.4]} /><Bush p={[2.5, 0, -2.2]} scale={0.9} />
</>);
