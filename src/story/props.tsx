// Story props + sets for "Three Strings".
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Roblox, type RobloxP} from '../engine/chars/roblox';
import {woodMat as woodRaw, brickMat as brickRaw, rep as repRaw} from '../library/materials';
export type V3 = [number, number, number];
const CACHE = new Map<string, any>();
export const memo = <T,>(k: string, f: () => T): T => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k) as T; };
export const std = (color: string, rough = 0.7, metal = 0) => memo(`s${color}${rough}${metal}`, () => new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal}));
export const glow = (color: string, i = 2) => memo(`g${color}${i}`, () => new THREE.MeshStandardMaterial({color, emissive: color, emissiveIntensity: i}));
export const woodMat = (tone: string, fig: 'oak' | 'walnut' | 'pine' | 'teak') => memo(`w${tone}${fig}`, () => woodRaw(tone, fig));
export const brickMat = () => memo('brick', () => brickRaw());
export const rep = (m: THREE.MeshStandardMaterial, x: number, y: number) => memo(`r${m.uuid}${x}${y}`, () => repRaw(m, x, y));
export const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const Box: React.FC<{s: V3; p: V3; m: THREE.Material; r?: V3}> = ({s, p, m, r}) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>);
export const Ball: React.FC<{rad: number; p: V3; m: THREE.Material}> = ({rad, p, m}) => (
  <mesh position={p} material={m} castShadow><sphereGeometry args={[rad, 20, 14]} /></mesh>);
export const Bar: React.FC<{a: V3; b: V3; rad: number; m: THREE.Material}> = ({a, b, rad, m}) => {
  const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), mid = new THREE.Vector3(...a).addScaledVector(d, 0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={mid} quaternion={q} material={m} castShadow><cylinderGeometry args={[rad, rad, d.length(), 12]} /></mesh>;
};
function textTex(lines: string[], w: number, h: number, bg: string, fg: string, size: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(18, 18, w - 36, h - 36);
  g.fillStyle = fg; g.font = `900 ${size}px "Archivo Black", Arial Black, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.15, w - 70));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const Sign: React.FC<{lines: string[]; p: V3; w: number; h: number; bg?: string; fg?: string; size?: number; r?: V3}> = ({lines, p, w, h, bg = '#f4e7c8', fg = '#5a1f16', size = 110, r}) => {
  const t = useMemo(() => textTex(lines, 1024, Math.round(1024 * h / w), bg, fg, size), []);
  return <mesh position={p} rotation={r} castShadow><planeGeometry args={[w, h]} /><meshStandardMaterial map={t} roughness={0.8} side={THREE.DoubleSide} /></mesh>;
};

/* ---- instruments ---- */
/** electric guitar with THREE strings; local: body at origin, neck toward +x */
export const Guitar: React.FC<{p: V3; r?: V3; s?: number}> = ({p, r, s = 1}) => {
  const red = std('#c4302b', 0.25, 0.1), cream = std('#f1e6cc', 0.4), dark = std('#2a1a12', 0.5), wire = glow('#f4fbff', 0.9), peg = std('#d8dde4', 0.25, 0.8);
  const body = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(0.14, 0.06);
    sh.bezierCurveTo(0.2, 0.19, 0.04, 0.2, -0.02, 0.11); sh.bezierCurveTo(-0.08, 0.14, -0.25, 0.2, -0.25, 0.0);
    sh.bezierCurveTo(-0.25, -0.2, -0.06, -0.18, 0.0, -0.11); sh.bezierCurveTo(0.08, -0.17, 0.19, -0.12, 0.13, -0.04); sh.lineTo(0.14, 0.06);
    return new THREE.ExtrudeGeometry(sh, {depth: 0.06, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2}); }, []);
  return (<group position={p} rotation={r} scale={s}>
    <mesh geometry={body} material={red} position={[0, 0, -0.03]} castShadow />
    <Box s={[0.19, 0.13, 0.012]} p={[-0.05, -0.01, 0.047]} m={cream} />
    <Box s={[0.48, 0.062, 0.035]} p={[0.36, 0.005, 0.03]} m={dark} />
    {Array.from({length: 8}, (_, i) => <Box key={i} s={[0.006, 0.062, 0.006]} p={[0.17 + i * 0.053, 0.005, 0.05]} m={peg} />)}
    <Box s={[0.13, 0.095, 0.035]} p={[0.655, 0.02, 0.028]} m={red} r={[0, 0, 0.1]} />
    {[-1, 0, 1].map((k) => <React.Fragment key={k}>
      <Bar a={[-0.14, k * 0.022, 0.066]} b={[0.64, k * 0.022 + 0.005, 0.056]} rad={0.0042} m={wire} />
      <Ball rad={0.017} p={[0.63 + (k + 1) * 0.028, 0.082, 0.028]} m={peg} />
      <Bar a={[0.63 + (k + 1) * 0.028, 0.05, 0.028]} b={[0.63 + (k + 1) * 0.028, 0.082, 0.028]} rad={0.005} m={peg} />
    </React.Fragment>)}
    <Box s={[0.035, 0.09, 0.03]} p={[-0.14, 0, 0.05]} m={peg} />
    <Ball rad={0.018} p={[-0.11, -0.085, 0.05]} m={cream} />
  </group>);
};
export const Amp: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <Box s={[0.62, 0.6, 0.34]} p={[0, 0.31, 0]} m={std('#1d1a19', 0.8)} />
    <Box s={[0.54, 0.38, 0.02]} p={[0, 0.25, 0.175]} m={std('#8d7a58', 0.95)} />
    {Array.from({length: 9}, (_, i) => <Box key={i} s={[0.54, 0.008, 0.01]} p={[0, 0.09 + i * 0.04, 0.19]} m={std('#3a3128', 0.9)} />)}
    <Box s={[0.54, 0.1, 0.02]} p={[0, 0.52, 0.175]} m={std('#c9ced6', 0.3, 0.8)} />
    {[-0.18, -0.06, 0.06].map((x) => <Bar key={x} a={[x, 0.52, 0.18]} b={[x, 0.52, 0.23]} rad={0.028} m={std('#111', 0.4)} />)}
    <Ball rad={0.026} p={[0.19, 0.52, 0.2]} m={glow('#ff2a1a', 4)} />
    <Sign lines={['LOUD']} p={[0.1, 0.33, 0.205]} w={0.26} h={0.12} bg="#f6d21f" fg="#111111" size={260} r={[0, 0, -0.12]} />
    <Box s={[0.24, 0.03, 0.05]} p={[0, 0.64, 0]} m={std('#0e0d0d', 0.6)} />
  </group>);
export const Violin: React.FC<{p: V3; r?: V3}> = ({p, r}) => (
  <group position={p} rotation={r}>
    <mesh position={[-0.05, 0, 0]} scale={[1, 0.8, 0.4]} material={std('#a8551f', 0.3)}><sphereGeometry args={[0.085, 16, 12]} /></mesh>
    <mesh position={[0.06, 0, 0]} scale={[1, 0.8, 0.45]} material={std('#a8551f', 0.3)}><sphereGeometry args={[0.065, 16, 12]} /></mesh>
    <Box s={[0.2, 0.022, 0.025]} p={[0.19, 0, 0.02]} m={std('#1c100a', 0.5)} />
    <Ball rad={0.025} p={[0.3, 0, 0.02]} m={std('#6a3414', 0.4)} />
  </group>);
const fiddleHands = {l: [0.36, 0.98, 0.27] as V3, r: [-0.1, 0.86, 0.32] as V3};
/** a townsperson playing violin */
export const Fiddler: React.FC<{c: RobloxP; bow?: number}> = ({c, bow = 0}) => (<>
  <Roblox c={{...c, hands: fiddleHands, tilt: 0.14}} />
  <group position={c.p} rotation={[0, c.ry, 0]}>
    <group position={[0.22, 0.99, 0.28]} scale={1.15}><Violin p={[0, 0, 0]} r={[0, -0.25, 0.22]} /></group>
    <Bar a={[-0.14 + bow, 0.83 + bow * 0.6, 0.34]} b={[0.3 + bow, 1.08 + bow * 0.6, 0.29]} rad={0.008} m={std('#e8dcc0', 0.6)} />
  </group></>);

/* ---- set pieces ---- */
export const Cobbles: React.FC<{w: number; z0: number; z1: number; cols?: string[]; size?: number}> = ({w, z0, z1, cols = ['#b9a58e', '#a8937c', '#c8b59b', '#99877a'], size = 0.42}) => {
  const mesh = useMemo(() => { const nx = Math.ceil(w / size), nz = Math.ceil((z1 - z0) / size), r = rnd(5);
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(size * 0.9, 0.08, size * 0.9), std('#ffffff', 0.92), nx * nz), o = new THREE.Object3D();
    let k = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { o.position.set(-w / 2 + i * size + (j % 2) * size / 2, -0.045 + r() * 0.012, z0 + j * size);
      o.rotation.y = (r() - 0.5) * 0.12; o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, new THREE.Color(cols[Math.floor(r() * cols.length)])); k++; }
    im.receiveShadow = true; return im; }, []);
  return (<><primitive object={mesh} /><Box s={[w + 14, 0.1, z1 - z0 + 14]} p={[0, -0.12, (z0 + z1) / 2]} m={std('#6f6256', 1)} /></>);
};
export const Sky: React.FC<{stops: [number, string][]}> = ({stops}) => {
  const t = useMemo(() => { const c = document.createElement('canvas'); c.width = 8; c.height = 512; const g = c.getContext('2d')!, gr = g.createLinearGradient(0, 0, 0, 512);
    stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
    const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }, []);
  return <mesh><sphereGeometry args={[90, 32, 24]} /><meshBasicMaterial map={t} side={THREE.BackSide} fog={false} toneMapped={false} /></mesh>;
};
export const Bunting: React.FC<{y: number; z: number; w: number}> = ({y, z, w}) => (<>
  {Array.from({length: 17}, (_, i) => { const u = i / 16, x = -w / 2 + u * w, yy = y - Math.sin(u * Math.PI) * 0.35;
    return <mesh key={i} position={[x, yy, z]} rotation={[Math.PI, 0, 0]} material={std(['#c8402f', '#e8b84a', '#2f7f86', '#f4ead6'][i % 4], 0.8)}><coneGeometry args={[0.13, 0.3, 3]} /></mesh>; })}
  <Bar a={[-w / 2, y + 0.16, z]} b={[0, y - 0.2, z]} rad={0.012} m={std('#3a2a1a')} /><Bar a={[0, y - 0.2, z]} b={[w / 2, y + 0.16, z]} rad={0.012} m={std('#3a2a1a')} />
</>);

/* ---- concert stage ---- */
export const Stage: React.FC<{sign?: boolean}> = ({sign = true}) => {
  const velvet = std('#6a1420', 0.75), velvet2 = std('#4c0d18', 0.8);
  return (<>
    <color attach="background" args={['#070a18']} />
    {Array.from({length: 24}, (_, i) => <Box key={i} s={[0.33, 0.12, 9]} p={[-3.9 + i * 0.34, -0.06, 0]} m={woodMat(['#5a3a26', '#4d3120', '#66432b'][i % 3], 'walnut')} />)}
    {Array.from({length: 30}, (_, i) => <mesh key={i} position={[-4.35 + i * 0.3, 2.8, -3.2 + (i % 2) * 0.1]} material={i % 2 ? velvet : velvet2} receiveShadow><cylinderGeometry args={[0.17, 0.21, 5.8, 12]} /></mesh>)}
    {sign && <Sign lines={['SPRING CONCERT']} p={[0, 3.45, -2.9]} w={3.0} h={0.52} size={100} />}
    {[-1.9, -1.15, 1.15, 1.9].map((x) => <React.Fragment key={x}><Bar a={[x, 0, -2.4]} b={[x, 1.0, -2.4]} rad={0.022} m={std('#22242c', 0.4, 0.6)} /><Box s={[0.34, 0.24, 0.03]} p={[x, 1.08, -2.4]} m={std('#22242c', 0.4, 0.6)} r={[-0.4, 0, 0]} /></React.Fragment>)}
    {Array.from({length: 11}, (_, i) => <Ball key={i} rad={0.06} p={[-1.8 + i * 0.36, 0.05, 1.9]} m={glow('#ffca7a', 2.4)} />)}
  </>);
};
export const Beam: React.FC<{from: V3; to: V3; r: number; color: string; o?: number}> = ({from, to, r, color, o = 0.08}) => {
  const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)), mid = new THREE.Vector3(...from).addScaledVector(d, 0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
  return <mesh position={mid} quaternion={q}><coneGeometry args={[r, d.length(), 24, 1, true]} /><meshBasicMaterial color={color} transparent opacity={o} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>;
};

