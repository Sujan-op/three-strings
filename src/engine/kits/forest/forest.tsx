// Forest kit pieces (React.FC, {p, ry, scale?, color?} props, cast/receive shadows).
// Fidelity upgrade: procedural PBR canvas textures from the library material
// system (bark / leaf / stone / soil / grass) replace the earlier flat colours;
// vegetation gained layered construction (branch stubs, tiered pine canopy,
// berry bushes, spotted toadstools, mossy logs). Component names and props are
// unchanged, so existing scenes and the library environment sets keep working.
import React from 'react';
import * as THREE from 'three';
import {barkMat, leafMat, stoneMat, grassMat, soilMat, woodMat, paintedMetalMat, glowMat, rep, stdMat} from '../../../library/materials';

type V3 = [number, number, number];
type PieceP = {p: V3; ry?: number; scale?: number; color?: string};

const hasX = (P: PieceP) => ({position: P.p, rotation: [0, P.ry ?? 0, 0] as [number, number, number], scale: P.scale ?? 1});
/** deterministic scatter hash (stable across renders, no Math.random in scene walk) */
const hash = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

const leafy = (c: string, k: number) => { const col = new THREE.Color(c); col.offsetHSL(0, 0, k); return '#' + col.getHexString(); };

/** Tall pine: bark-textured tapered trunk, root flare, four drooping canopy tiers + leader spike. ~5.3 m at scale 1. */
export const PineTree: React.FC<PieceP & {seed?: number}> = (P) => {
  const c1 = P.color ?? '#2e6b34';
  const tone = (k: number) => leafMat(leafy(c1, k));
  return (<group {...hasX(P)}>
    <mesh castShadow receiveShadow material={barkMat()} position={[0, 0.72, 0]}><cylinderGeometry args={[0.11, 0.2, 1.45, 9]} /></mesh>
    <mesh castShadow material={barkMat()} position={[0, 0.09, 0]}><cylinderGeometry args={[0.2, 0.3, 0.22, 9]} /></mesh>
    {[-0.9, 0.4, 1.8].map((a, i) => (
      <mesh key={i} castShadow material={barkMat()} position={[Math.cos(a) * 0.16, 1.28 - i * 0.12, Math.sin(a) * 0.16]} rotation={[Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7]}>
        <cylinderGeometry args={[0.03, 0.05, 0.55, 6]} /></mesh>))}
    <mesh castShadow material={tone(0)} position={[0, 2.05, 0]}><coneGeometry args={[1.22, 2.3, 10]} /></mesh>
    <mesh castShadow material={tone(0.035)} position={[0, 3.2, 0]}><coneGeometry args={[0.95, 2.0, 10]} /></mesh>
    <mesh castShadow material={tone(0.07)} position={[0, 4.2, 0]}><coneGeometry args={[0.68, 1.7, 9]} /></mesh>
    <mesh castShadow material={tone(0.1)} position={[0, 5.05, 0]}><coneGeometry args={[0.4, 1.15, 8]} /></mesh>
  </group>);
};

/** Round leafy tree: branching bark trunk + five clustered canopy blobs with varied leaf tones. ~4 m. */
export const LeafyTree: React.FC<PieceP> = (P) => {
  const c = P.color ?? '#4a8f3c';
  const tone = (k: number) => leafMat(leafy(c, k));
  return (<group {...hasX(P)}>
    <mesh castShadow receiveShadow material={barkMat()} position={[0, 0.85, 0]}><cylinderGeometry args={[0.13, 0.23, 1.7, 9]} /></mesh>
    <mesh castShadow material={barkMat()} position={[0.3, 1.95, 0.05]} rotation={[0.15, 0, -0.55]}><cylinderGeometry args={[0.045, 0.085, 1.15, 7]} /></mesh>
    <mesh castShadow material={barkMat()} position={[-0.28, 2.05, -0.08]} rotation={[-0.2, 0, 0.5]}><cylinderGeometry args={[0.04, 0.075, 1.05, 7]} /></mesh>
    <mesh castShadow material={barkMat()} position={[0.02, 2.15, 0.24]} rotation={[0.5, 0, -0.08]}><cylinderGeometry args={[0.035, 0.06, 0.9, 7]} /></mesh>
    <mesh castShadow material={tone(0)} position={[-0.55, 2.95, 0.15]} scale={[1, 0.85, 1]}><icosahedronGeometry args={[1.05, 1]} /></mesh>
    <mesh castShadow material={tone(0.04)} position={[0.55, 3.3, -0.2]} scale={[1, 0.9, 1]}><icosahedronGeometry args={[0.9, 1]} /></mesh>
    <mesh castShadow material={tone(0.08)} position={[0.05, 3.75, 0.35]} scale={[1, 0.85, 1]}><icosahedronGeometry args={[0.78, 1]} /></mesh>
    <mesh castShadow material={tone(-0.03)} position={[0.15, 2.8, 0.55]} scale={[1, 0.8, 1]}><icosahedronGeometry args={[0.62, 1]} /></mesh>
    <mesh castShadow material={tone(0.06)} position={[-0.35, 3.45, -0.4]} scale={[1, 0.85, 1]}><icosahedronGeometry args={[0.66, 1]} /></mesh>
  </group>);
};

/** Rock cluster: three squashed faceted stones with stone-block PBR texture. */
export const RockCluster: React.FC<PieceP> = (P) => {
  const c = P.color ?? '#8a8d90';
  return (<group {...hasX(P)}>
    <mesh castShadow receiveShadow material={stoneMat(c)} position={[0, 0.22, 0]} scale={[1.15, 0.55, 0.9]} rotation={[0, 0.4, 0]}><icosahedronGeometry args={[0.55, 1]} /></mesh>
    <mesh castShadow receiveShadow material={stoneMat(leafy(c, -0.06))} position={[0.55, 0.15, 0.25]} scale={[0.8, 0.45, 0.7]} rotation={[0, 1.2, 0]}><icosahedronGeometry args={[0.45, 1]} /></mesh>
    <mesh castShadow receiveShadow material={stoneMat(leafy(c, 0.05))} position={[-0.5, 0.12, 0.3]} scale={[0.7, 0.4, 0.6]} rotation={[0, 2.1, 0]}><icosahedronGeometry args={[0.4, 1]} /></mesh>
  </group>);
};

/** Low bush: three leaf blobs + a few red berries. */
export const Bush: React.FC<PieceP> = (P) => {
  const c = P.color ?? '#3d7a33';
  const berryM = stdMat('#c0392b', 0.35);
  return (<group {...hasX(P)}>
    <mesh castShadow material={leafMat(c)} position={[0, 0.35, 0]} scale={[1, 0.68, 1]}><icosahedronGeometry args={[0.55, 1]} /></mesh>
    <mesh castShadow material={leafMat(leafy(c, 0.05))} position={[0.45, 0.28, 0.15]} scale={[1, 0.62, 1]}><icosahedronGeometry args={[0.42, 1]} /></mesh>
    <mesh castShadow material={leafMat(leafy(c, -0.04))} position={[-0.4, 0.27, -0.12]} scale={[1, 0.6, 1]}><icosahedronGeometry args={[0.38, 1]} /></mesh>
    {[[0.2, 0.55, 0.42], [-0.3, 0.5, 0.3], [0.55, 0.42, -0.1], [0.05, 0.62, -0.3]].map(([x, y, z], i) => (
      <mesh key={i} material={berryM} position={[x, y, z]}><sphereGeometry args={[0.045, 8, 6]} /></mesh>))}
  </group>);
};

/** Toadstool: tapered stem with ring skirt, domed spotted cap and cream gills. */
export const Mushroom: React.FC<PieceP> = (P) => {
  const cap = P.color ?? '#c0392b';
  const spotM = stdMat('#f6efe0', 0.8);
  return (<group {...hasX(P)}>
    <mesh castShadow material={stdMat('#efe3cc', 0.9)} position={[0, 0.15, 0]}><cylinderGeometry args={[0.075, 0.115, 0.3, 10]} /></mesh>
    <mesh material={stdMat('#e2d2b2', 0.9)} position={[0, 0.24, 0]}><coneGeometry args={[0.13, 0.09, 10]} /></mesh>
    <mesh castShadow material={stdMat(cap, 0.55)} position={[0, 0.3, 0]} scale={[1, 0.62, 1]}><sphereGeometry args={[0.26, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh material={stdMat('#f2e6cc', 0.95)} position={[0, 0.295, 0]}><cylinderGeometry args={[0.24, 0.24, 0.015, 14]} /></mesh>
    {[[0.1, 0.44, 0.05], [-0.13, 0.4, 0.1], [0.02, 0.47, -0.12], [-0.05, 0.42, -0.16]].map(([x, y, z], i) => (
      <mesh key={i} material={spotM} position={[x, y, z]} scale={[1, 0.35, 1]} rotation={[z * 2, 0, -x * 2]}><sphereGeometry args={[0.045, 8, 6]} /></mesh>))}
  </group>);
};

/** Stone lantern (toro): stone base, pillar, framed firebox with glowing pane, pyramid roof, finial. ~1.6 m. */
export const StoneLantern: React.FC<PieceP & {lit?: number}> = (P) => {
  const lit = P.lit ?? 0.35;
  const sm = stoneMat('#9aa0a3'), dm = stoneMat('#7d8387');
  return (<group {...hasX(P)}>
    <mesh castShadow receiveShadow material={sm} position={[0, 0.09, 0]}><boxGeometry args={[0.52, 0.18, 0.52]} /></mesh>
    <mesh castShadow material={dm} position={[0, 0.48, 0]}><cylinderGeometry args={[0.09, 0.12, 0.62, 10]} /></mesh>
    <mesh castShadow material={sm} position={[0, 0.82, 0]}><boxGeometry args={[0.48, 0.1, 0.48]} /></mesh>
    {/* firebox: corner posts + glowing core pane */}
    {[[0.15, 0.15], [-0.15, 0.15], [0.15, -0.15], [-0.15, -0.15]].map(([x, z], i) => (
      <mesh key={i} castShadow material={dm} position={[x, 1.02, z]}><boxGeometry args={[0.07, 0.3, 0.07]} /></mesh>))}
    <mesh material={glowMat('#ffd98a', lit * 2.2)} position={[0, 1.02, 0]}><boxGeometry args={[0.26, 0.24, 0.26]} /></mesh>
    <mesh castShadow material={sm} position={[0, 1.2, 0]}><boxGeometry args={[0.46, 0.07, 0.46]} /></mesh>
    <mesh castShadow material={dm} position={[0, 1.4, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.54, 0.34, 4]} /></mesh>
    <mesh castShadow material={sm} position={[0, 1.66, 0]}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
  </group>);
};

/** Park bench: wood-grain slats on shaped iron sides with armrests. Length 1.8 m, seat 0.46 m. */
export const ParkBench: React.FC<PieceP> = (P) => {
  const wm = woodMat(P.color ?? '#8a5a32', 'oak'), im = paintedMetalMat('#2f3336');
  const slat = (y: number, z: number, rx = 0, key = '') => (
    <mesh key={key} castShadow receiveShadow material={wm} position={[0, y, z]} rotation={[rx, 0, 0]}><boxGeometry args={[1.8, 0.045, 0.13]} /></mesh>);
  return (<group {...hasX(P)}>
    {slat(0.46, -0.18, 0, 's0')}{slat(0.46, -0.02, 0, 's1')}{slat(0.46, 0.14, 0, 's2')}
    {slat(0.7, -0.27, -0.22, 'b0')}{slat(0.9, -0.32, -0.22, 'b1')}{slat(1.1, -0.37, -0.22, 'b2')}
    {[-0.78, 0.78].map((x) => (<group key={x}>
      <mesh castShadow material={im} position={[x, 0.23, -0.05]}><boxGeometry args={[0.08, 0.46, 0.55]} /></mesh>
      <mesh castShadow material={im} position={[x, 0.82, -0.3]} rotation={[-0.22, 0, 0]}><boxGeometry args={[0.08, 0.75, 0.08]} /></mesh>
      <mesh castShadow material={wm} position={[x, 0.68, 0.0]}><boxGeometry args={[0.09, 0.05, 0.58]} /></mesh>
      <mesh castShadow material={im} position={[x, 0.55, 0.16]}><boxGeometry args={[0.08, 0.3, 0.08]} /></mesh>
    </group>))}
  </group>);
};

/** Park lamp post: enamelled iron pole with collar rings, hex lantern head, cap + finial. `lit` 0..1 glow. ~3.2 m. */
export const ParkLamp: React.FC<PieceP & {lit?: number}> = (P) => {
  const lit = P.lit ?? 0;
  const im = paintedMetalMat('#2e3b33');
  return (<group {...hasX(P)}>
    <mesh castShadow material={im} position={[0, 0.14, 0]}><cylinderGeometry args={[0.17, 0.24, 0.28, 12]} /></mesh>
    <mesh castShadow material={im} position={[0, 1.5, 0]}><cylinderGeometry args={[0.045, 0.075, 2.5, 10]} /></mesh>
    <mesh castShadow material={im} position={[0, 0.85, 0]}><cylinderGeometry args={[0.09, 0.09, 0.1, 10]} /></mesh>
    <mesh castShadow material={im} position={[0, 2.72, 0]}><cylinderGeometry args={[0.1, 0.07, 0.14, 10]} /></mesh>
    <mesh material={lit > 0.02 ? glowMat('#fff3cf', lit * 1.9) : stdMat('#dfe8e4', 0.3)} position={[0, 2.98, 0]}><cylinderGeometry args={[0.13, 0.18, 0.36, 6]} /></mesh>
    <mesh castShadow material={im} position={[0, 3.26, 0]}><coneGeometry args={[0.26, 0.22, 6]} /></mesh>
    <mesh material={im} position={[0, 3.42, 0]}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
  </group>);
};

/** Clearing ground: textured grass disc, meandering soil path with stepping stones, leaf litter + grass tufts. */
export const ClearingGround: React.FC<{p: V3; ry?: number; radius?: number; grass?: string; dirt?: string}> = (P) => {
  const r = P.radius ?? 11;
  const gm = P.grass ? stdMat(P.grass, 1) : rep(grassMat(), Math.max(2, r / 3), Math.max(2, r / 3));
  const dm = P.dirt ? stdMat(P.dirt, 1) : rep(soilMat(), 1, r / 2);
  const pathSegs = [-0.85, -0.55, -0.25, 0, 0.25, 0.5, 0.78];
  const stones = [-3.2, -1.7, -0.4, 1.0, 2.4, 3.9];
  const litter = Array.from({length: 26}, (_, i) => i);
  const tufts = Array.from({length: 20}, (_, i) => i);
  const leafM = [stdMat('#b0793a', 1), stdMat('#a35a2c', 1), stdMat('#c49a4a', 1)];
  return (<group position={P.p} rotation={[0, P.ry ?? 0, 0]}>
    <mesh receiveShadow material={gm} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><circleGeometry args={[r, 40]} /></mesh>
    {pathSegs.map((f, i) => (
      <mesh key={i} receiveShadow material={dm} rotation={[-Math.PI / 2, 0, i * 0.4]} position={[Math.sin(f * 5.2) * 0.35, 0.012, f * r * 1.7]}>
        <planeGeometry args={[1.5, r * 0.62]} /></mesh>))}
    {stones.map((z, i) => (
      <mesh key={`st${i}`} receiveShadow castShadow material={stoneMat('#9aa0a3')} rotation={[0, i * 0.7, 0]} position={[Math.sin(z * 1.4) * 0.3 + (i % 2 ? 0.14 : -0.12), 0.025, z]}>
        <cylinderGeometry args={[0.26, 0.31, 0.05, 8]} /></mesh>))}
    {litter.map((i) => {
      const a = hash(i, 1) * Math.PI * 2, rad = (0.25 + hash(i, 2) * 0.7) * r;
      return (<mesh key={`lt${i}`} receiveShadow material={leafM[i % 3]} rotation={[-Math.PI / 2, 0, hash(i, 3) * 3]} position={[Math.cos(a) * rad, 0.015, Math.sin(a) * rad]}>
        <boxGeometry args={[0.16, 0.12, 0.012]} /></mesh>);
    })}
    {tufts.map((i) => {
      const a = hash(i, 5) * Math.PI * 2, rad = (0.15 + hash(i, 6) * 0.8) * r;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      if (Math.abs(x - Math.sin(z * 0.45) * 0.3) < 0.9) return null;
      return (<group key={`tf${i}`} position={[x, 0, z]}>
        {[0, 1, 2].map((k) => (
          <mesh key={k} castShadow material={leafMat('#55883a')} position={[(hash(i * 3 + k, 7) - 0.5) * 0.14, 0.14, (hash(i * 3 + k, 8) - 0.5) * 0.14]} rotation={[(hash(k, 9) - 0.5) * 0.5, 0, (hash(k, 4) - 0.5) * 0.5]}>
            <coneGeometry args={[0.045, 0.3, 5]} /></mesh>))}
      </group>);
    })}
  </group>);
};

/** Fallen log: bark trunk with cut end-grain faces, branch stubs and a moss patch. */
export const FallenLog: React.FC<PieceP> = (P) => (
  <group {...hasX(P)}>
    <mesh castShadow receiveShadow material={barkMat(P.color ?? '#7a5636')} position={[0, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.26, 0.3, 2.4, 11]} /></mesh>
    <mesh material={woodMat('#c9a876', 'oak')} position={[-1.21, 0.28, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.26, 14]} /></mesh>
    <mesh material={woodMat('#bfa06e', 'oak')} position={[1.21, 0.28, 0]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.29, 14]} /></mesh>
    <mesh castShadow material={barkMat('#6e4e30')} position={[0.5, 0.62, 0.1]} rotation={[0.4, 0, -0.5]}><cylinderGeometry args={[0.04, 0.07, 0.5, 7]} /></mesh>
    <mesh castShadow material={barkMat('#6e4e30')} position={[-0.6, 0.58, -0.08]} rotation={[-0.3, 0, 0.6]}><cylinderGeometry args={[0.035, 0.06, 0.42, 7]} /></mesh>
    <mesh material={leafMat('#5a7c34')} position={[-0.2, 0.52, 0.05]} scale={[1.4, 0.35, 0.8]}><sphereGeometry args={[0.3, 10, 8]} /></mesh>
  </group>
);

/** Composite sample environment: a clearing arranged for one hero shot (kid at origin facing +z/camera). */
export const ForestClearing: React.FC = () => (<>
  <ClearingGround p={[0, 0, -0.5]} radius={26} />
  {/* distant tree line (hides the ground-disc horizon) */}
  <PineTree p={[-9, 0, -13]} ry={0.3} scale={2.0} />
  <PineTree p={[-2, 0, -15]} ry={1.1} scale={2.3} />
  <PineTree p={[5, 0, -14]} ry={2.0} scale={2.1} />
  <PineTree p={[11, 0, -11]} ry={0.8} scale={1.9} />
  <PineTree p={[-13, 0, -8]} ry={1.7} scale={1.8} />
  <LeafyTree p={[8.5, 0, -9]} ry={1.0} scale={1.5} />
  <LeafyTree p={[-11, 0, -5]} ry={2.2} scale={1.4} />
  {/* back row of pines */}
  <PineTree p={[-4.2, 0, -5.4]} ry={0.4} scale={1.15} />
  <PineTree p={[-1.7, 0, -6.6]} ry={1.2} scale={1.3} />
  <PineTree p={[1.5, 0, -6.2]} ry={2.1} scale={1.2} />
  <PineTree p={[4.1, 0, -5.2]} ry={0.9} scale={1.05} />
  <LeafyTree p={[-3.9, 0, -3.6]} ry={0.7} scale={0.95} />
  <LeafyTree p={[4.3, 0, -3.4]} ry={1.9} scale={0.9} />
  <PineTree p={[-3.1, 0, -3.2]} ry={2.6} scale={0.75} />
  <PineTree p={[3.0, 0, -3.9]} ry={0.2} scale={0.8} />
  {/* midground dressing (kept inside the narrow vertical frame at the sample's start framing) */}
  <StoneLantern p={[0.62, 0, -2.0]} ry={0.25} scale={1.0} lit={0.45} />
  <StoneLantern p={[-1.45, 0, 1.55]} ry={-0.3} scale={0.9} lit={0.3} />
  <ParkBench p={[-1.68, 0, -1.3]} ry={Math.PI / 2 - 0.32} />
  <ParkLamp p={[-2.55, 0, -2.7]} ry={0} lit={0} />
  <RockCluster p={[-2.6, 0, -3.1]} ry={0.5} scale={0.9} />
  <RockCluster p={[2.2, 0, 1.1]} ry={1.4} scale={0.75} />
  <Bush p={[-1.3, 0, -2.7]} /><Bush p={[1.85, 0, -2.2]} scale={0.85} />
  <Mushroom p={[0.8, 0, -0.6]} /><Mushroom p={[0.98, 0, -0.45]} scale={0.7} color="#c98a2e" />
  <FallenLog p={[-3.1, 0, 0.7]} ry={0.5} />
</>);
