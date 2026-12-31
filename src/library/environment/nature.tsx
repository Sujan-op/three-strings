// Library environments — nature sets: mountain pass, lake shore, beach.
// Modular pieces {p, ry, scale?, color?} in kit convention; composites at the bottom.
// Fidelity upgrade: PBR stone/snow/wood/water/sand materials, layered peaks with
// scree + ledge snow, rope bridge with hangers, notched lily pads with a petalled
// flower, braced pier with end lanterns, fully-railed lifeguard tower with stairs.
import React from 'react';
import {at, type PropP} from '../props/everyday';
import {RockCluster, Bush, FallenLog, PineTree, LeafyTree} from '../../engine/kits/forest/forest';
import {stoneMat, woodMat, waterMat, sandMat, grassMat, soilMat, leafMat, fabricMat, paintedMetalMat, paintMat, glowMat, tyreMat, rep, stdMat, shade} from '../materials';

/* ---------------- mountain ---------------- */

/** Rocky peak: large faceted stone mass, shoulder boulder, snow cap + ledge snow patches, scree base. ~3.2 m at scale 1. */
export const RockyPeak: React.FC<PropP> = (P) => {
  const rock = stoneMat(P.color ?? '#7d7f85');
  const rock2 = stoneMat(shade(P.color ?? '#7d7f85', 0.06));
  const snow = stdMat('#f4f7fa', 0.85);
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={rock} position={[0, 0.9, 0]} scale={[1.15, 1.35, 1]} rotation={[0, 0.4, 0]}><icosahedronGeometry args={[1.25, 1]} /></mesh>
    <mesh castShadow material={rock2} position={[0.6, 0.45, 0.3]} scale={[0.8, 0.7, 0.75]} rotation={[0, 1.3, 0]}><icosahedronGeometry args={[0.8, 1]} /></mesh>
    <mesh castShadow material={snow} position={[0.02, 2.3, -0.05]} scale={[0.6, 0.5, 0.55]} rotation={[0, 0.9, 0]}><icosahedronGeometry args={[0.85, 1]} /></mesh>
    <mesh material={snow} position={[-0.55, 1.55, 0.35]} scale={[0.5, 0.16, 0.4]}><sphereGeometry args={[0.55, 10, 8]} /></mesh>
    <mesh material={snow} position={[0.5, 1.15, -0.3]} scale={[0.4, 0.13, 0.34]}><sphereGeometry args={[0.5, 10, 8]} /></mesh>
    {[[0.9, 0.75], [-0.8, 0.55], [0.2, -0.95]].map(([x, z], i) => (
      <mesh key={i} castShadow material={rock2} position={[x, 0.14, z]} scale={[0.42, 0.3, 0.36]} rotation={[0, i * 1.4, 0]}><icosahedronGeometry args={[0.5, 1]} /></mesh>))}
  </group>);
};

/** Snowy ridge row (3 peaks) for mountain backdrops. */
export const SnowyRidge: React.FC<PropP> = (P) => (
  <group {...at(P)}>
    <RockyPeak p={[-2.2, 0, 0]} scale={1.15} />
    <RockyPeak p={[0.4, 0, -0.7]} scale={1.5} />
    <RockyPeak p={[2.9, 0, 0.2]} scale={1.0} ry={1.2} />
  </group>);

/** Rope bridge: timber posts with rope wraps, sagging planks, double rope rails with vertical hangers. Length along +x. */
export const RopeBridge: React.FC<PropP & {length?: number; sag?: number}> = (P) => {
  const len = P.length ?? 6, sag = P.sag ?? 0.55, n = 13;
  const yAt = (u: number) => 1.05 - Math.sin(u * Math.PI) * sag;
  const postM = woodMat('#6b4a2f', 'walnut');
  const plankA = woodMat('#a8763e', 'oak'), plankB = woodMat('#9a6a36', 'oak');
  const ropeM = stdMat('#8a6a3a', 1);
  const seg = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r: number, key: string) => {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l = Math.hypot(dx, dy, dz);
    const yaw = Math.atan2(-dz, dx), pitch = Math.atan2(dy, Math.hypot(dx, dz));
    return (<mesh key={key} castShadow material={ropeM} position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} rotation={[0, yaw, pitch]}>
      <cylinderGeometry args={[r, r, l, 6]} /></mesh>);
  };
  return (<group {...at(P)}>
    {[-len / 2, len / 2].map((x) => (<group key={x}>
      {[-0.62, 0.62].map((z) => (<React.Fragment key={z}>
        <mesh castShadow material={postM} position={[x, 0.72, z]}><cylinderGeometry args={[0.09, 0.14, 1.5, 9]} /></mesh>
        <mesh material={ropeM} position={[x, 1.32, z]}><torusGeometry args={[0.11, 0.03, 6, 12]} /></mesh>
      </React.Fragment>))}
      <mesh castShadow material={postM} position={[x, 1.42, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 1.4, 8]} /></mesh>
    </group>))}
    {Array.from({length: n}, (_, i) => { const u = i / (n - 1), x = -len / 2 + u * len; return (
      <mesh key={i} castShadow receiveShadow material={i % 2 ? plankB : plankA} position={[x, yAt(u), 0]} rotation={[0, 0, Math.cos(u * Math.PI) * sag * 0.4]}>
        <boxGeometry args={[len / n * 0.94, 0.055, 0.95]} /></mesh>); })}
    {[-0.5, 0.5].map((z) => (<React.Fragment key={z}>
      {Array.from({length: n - 1}, (_, i) => { const u1 = i / (n - 1), u2 = (i + 1) / (n - 1);
        return (<React.Fragment key={i}>
          {seg(-len / 2 + u1 * len, yAt(u1) + 0.55, z * 1.05, -len / 2 + u2 * len, yAt(u2) + 0.55, z * 1.05, 0.028, `r${z}-${i}`)}
          {seg(-len / 2 + u1 * len, yAt(u1) + 0.28, z * 1.02, -len / 2 + u2 * len, yAt(u2) + 0.28, z * 1.02, 0.02, `r2${z}-${i}`)}
          {i % 2 === 0 && seg(-len / 2 + u1 * len, yAt(u1) + 0.02, z, -len / 2 + u1 * len, yAt(u1) + 0.55, z * 1.08, 0.014, `h${z}-${i}`)}
        </React.Fragment>); })}
    </React.Fragment>))}
  </group>);
};

/* ---------------- lake ---------------- */

/** Lake water disc with ripple texture + soft foam edge ring. */
export const LakeWater: React.FC<PropP & {radius?: number}> = (P) => {
  const r = P.radius ?? 7;
  return (<group {...at(P)}>
    <mesh receiveShadow material={rep(waterMat(P.color ?? '#3f7fb8'), r / 2, r / 2)} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[r, 40]} /></mesh>
    <mesh material={stdMat('#eef7f2', 0.6)} position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[r - 0.28, r - 0.05, 40]} /></mesh>
  </group>);
};

/** Wooden dock reaching into water (+z local): plank deck, side beams, posts, tyre bumpers. */
export const Dock: React.FC<PropP & {length?: number}> = (P) => {
  const len = P.length ?? 3.4;
  const deckA = woodMat('#a8763e', 'oak'), deckB = woodMat('#9a6a36', 'oak');
  const postM = woodMat('#6b4a2f', 'walnut');
  return (<group {...at(P)}>
    {Array.from({length: Math.max(4, Math.floor(len / 0.5))}, (_, i) => (
      <mesh key={i} castShadow receiveShadow material={i % 2 ? deckB : deckA} position={[0, 0.44, 0.25 + i * 0.5]}><boxGeometry args={[1.15, 0.06, 0.44]} /></mesh>))}
    {[-0.5, 0.5].map((x) => <mesh key={x} castShadow material={postM} position={[x, 0.36, len / 2]}><boxGeometry args={[0.09, 0.09, len]} /></mesh>)}
    {[0.3, len * 0.55, len - 0.2].map((z) => [-0.48, 0.48].map((x) => (
      <React.Fragment key={`${x}${z}`}>
        <mesh castShadow material={postM} position={[x, 0.2, z]}><cylinderGeometry args={[0.07, 0.09, 0.48, 9]} /></mesh>
        <mesh material={postM} position={[x, 0.46, z]}><cylinderGeometry args={[0.085, 0.085, 0.04, 9]} /></mesh>
      </React.Fragment>)))}
    {[-0.62, 0.62].map((x) => (<mesh key={`t${x}`} castShadow material={tyreMat()} position={[x, 0.28, len - 0.5]} rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.16, 0.055, 8, 18]} /></mesh>))}
  </group>);
};

/** Reed clump: tapered blades, cattail heads, seed fluff. */
export const Reeds: React.FC<PropP> = (P) => {
  const blade = leafMat('#4a7a3a');
  const blade2 = leafMat('#5a8a42');
  const head = stdMat('#7a5636', 0.95);
  return (<group {...at(P)}>
    {[[0, 0, 0, 0], [0.16, 0.02, -0.05, 0.18], [-0.15, -0.02, 0.08, -0.14], [0.05, 0.04, 0.13, 0.3], [-0.08, 0.03, -0.14, -0.26], [0.2, -0.03, 0.12, 0.42]].map(([x, y, z, tilt], i) => (
      <group key={i} position={[x, y, z]} rotation={[tilt * 0.6, i, tilt]}>
        <mesh castShadow material={i % 2 ? blade2 : blade} position={[0, 0.52, 0]}><coneGeometry args={[0.035, 1.05, 5]} /></mesh>
        {i % 2 === 0 && <mesh castShadow material={head} position={[0, 0.92, 0]}><cylinderGeometry args={[0.032, 0.036, 0.24, 8]} /></mesh>}
        {i === 3 && <mesh material={stdMat('#e8dcc0', 1)} position={[0, 1.08, 0]}><sphereGeometry args={[0.045, 8, 6]} /></mesh>}
      </group>))}
    <mesh material={leafMat('#3f8a4a')} position={[0, 0.06, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.3, 10, 8]} /></mesh>
  </group>);
};

/** Lily pads (notched discs) with one petalled pink flower. */
export const LilyPads: React.FC<PropP> = (P) => (
  <group {...at(P)}>
    {[[0, 0, 0.3], [0.35, 0.15, 0.22], [-0.3, 0.2, 0.26], [0.1, -0.35, 0.2]].map(([x, z, r], i) => (
      <mesh key={i} receiveShadow material={leafMat(i % 2 ? '#3f8a4a' : '#479463')} position={[x, 0.05, z]} rotation={[-Math.PI / 2, 0, i * 1.3]}>
        <circleGeometry args={[r, 16, 0.5, 5.1]} /></mesh>))}
    <group position={[0.05, 0.07, 0.05]}>
      <mesh material={stdMat('#f4c84a', 0.6)}><sphereGeometry args={[0.045, 10, 8]} /></mesh>
      {Array.from({length: 6}, (_, i) => { const a = (i / 6) * Math.PI * 2;
        return (<mesh key={i} material={stdMat('#f2a0b5', 0.6)} position={[Math.cos(a) * 0.07, 0.01, Math.sin(a) * 0.07]} rotation={[Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]}>
          <coneGeometry args={[0.04, 0.1, 6]} /></mesh>); })}
    </group>
  </group>);

/* ---------------- beach ---------------- */

/** Sandy shore disc with sand PBR texture. */
export const SandPatch: React.FC<PropP & {radius?: number}> = (P) => {
  const r = P.radius ?? 8;
  return (<group {...at(P)}>
    <mesh receiveShadow material={rep(P.color ? stdMat(P.color, 1) : sandMat(), Math.max(2, r / 3), Math.max(2, r / 3))} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <circleGeometry args={[r, 40]} /></mesh>
  </group>);
};

/** Pier: plank deck on posts with cross-bracing + lantern posts at the end (+z local). */
export const Pier: React.FC<PropP & {length?: number}> = (P) => {
  const len = P.length ?? 6;
  const deckA = woodMat('#a8763e', 'oak'), deckB = woodMat('#9a6a36', 'oak');
  const postM = woodMat('#6b4a2f', 'walnut');
  const n = Math.floor(len / 0.55);
  return (<group {...at(P)}>
    {Array.from({length: n}, (_, i) => <mesh key={i} castShadow receiveShadow material={i % 2 ? deckB : deckA} position={[0, 0.88, 0.28 + i * 0.55]}><boxGeometry args={[1.7, 0.07, 0.5]} /></mesh>)}
    {[-0.72, 0.72].map((x) => <mesh key={x} castShadow material={postM} position={[x, 0.8, len / 2]}><boxGeometry args={[0.14, 0.14, len]} /></mesh>)}
    {Array.from({length: Math.floor(len / 1.4)}, (_, i) => [-0.7, 0.7].map((x) => (
      <React.Fragment key={`${i}${x}`}>
        <mesh castShadow material={postM} position={[x, 0.42, 0.5 + i * 1.4]}><cylinderGeometry args={[0.09, 0.11, 0.95, 9]} /></mesh>
        <mesh castShadow material={postM} position={[x, 0.55, 0.85 + i * 1.4]} rotation={[0.6, 0, 0]}><boxGeometry args={[0.07, 1.15, 0.07]} /></mesh>
      </React.Fragment>)))}
    {/* end lantern posts */}
    {[-0.75, 0.75].map((x) => (<group key={x} position={[x, 0.9, len - 0.15]}>
      <mesh castShadow material={paintedMetalMat('#2e3b33')} position={[0, 0.55, 0]}><cylinderGeometry args={[0.035, 0.05, 1.1, 8]} /></mesh>
      <mesh material={glowMat('#ffd9a0', 1.2)} position={[0, 1.18, 0]}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
      <mesh material={paintedMetalMat('#2e3b33')} position={[0, 1.32, 0]}><coneGeometry args={[0.14, 0.12, 8]} /></mesh>
    </group>))}
  </group>);
};

/** Lifeguard tower: splayed legs, platform + railings, bench seat, roof on posts, front stairs, rescue ring. */
export const LifeguardTower: React.FC<PropP> = (P) => {
  const white = paintMat(P.color ?? '#f4f1ea');
  const red = paintMat('#d0342c');
  return (<group {...at(P)}>
    {([[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]] as const).map(([x, z]) => (
      <mesh key={`${x}${z}`} castShadow material={white} position={[x * 0.9, 0.95, z * 0.9]} rotation={[z * 0.2, 0, -x * 0.2]}><boxGeometry args={[0.09, 2.0, 0.09]} /></mesh>))}
    <mesh castShadow receiveShadow material={white} position={[0, 1.9, 0]}><boxGeometry args={[1.55, 0.08, 1.3]} /></mesh>
    {/* railings */}
    {[0.5, 1.0, 1.45].map((y) => (
      <mesh key={y} material={paintMat('#d8d2c2')} position={[0, y, 0.62]}><boxGeometry args={[1.5, 0.05, 0.05]} /></mesh>))}
    {[-0.72, -0.24, 0.24, 0.72].map((x) => <mesh key={x} material={white} position={[x, 1.65, 0.62]}><boxGeometry args={[0.055, 0.55, 0.055]} /></mesh>)}
    {/* bench seat + backrest */}
    <mesh castShadow material={white} position={[0, 2.35, -0.38]}><boxGeometry args={[1.3, 0.06, 0.4]} /></mesh>
    <mesh material={white} position={[0, 2.62, -0.58]} rotation={[-0.15, 0, 0]}><boxGeometry args={[1.3, 0.4, 0.05]} /></mesh>
    {/* roof on posts */}
    {[-0.68, 0.68].map((x) => [-0.5, 0.5].map((z) => (
      <mesh key={`${x}${z}`} castShadow material={white} position={[x, 2.7, z]}><boxGeometry args={[0.06, 1.5, 0.06]} /></mesh>)))}
    <mesh castShadow material={red} position={[0, 3.5, 0]} rotation={[-0.18, 0, 0]}><boxGeometry args={[1.8, 0.07, 1.7]} /></mesh>
    {/* front stairs */}
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} castShadow material={white} position={[0, 1.62 - i * 0.4, 0.85 + i * 0.34]}><boxGeometry args={[0.85, 0.06, 0.3]} /></mesh>))}
    {/* rescue ring on the side */}
    <group position={[0.82, 1.6, 0.1]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow material={stdMat('#f4f1ea', 0.6)}><torusGeometry args={[0.24, 0.07, 8, 20]} /></mesh>
      {[0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + 0.4;
        return <mesh key={i} material={red} position={[Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0]}><sphereGeometry args={[0.075, 8, 6]} /></mesh>; })}
    </group>
    <mesh material={paintMat('#d0342c')} position={[0, 2.5, 0.66]}><boxGeometry args={[0.42, 0.34, 0.04]} /></mesh>
  </group>);
};

/** Beach umbrella: two-tone 8-gore canopy + tilted pole + striped towel below. */
export const BeachUmbrella: React.FC<PropP> = (P) => {
  const cA = fabricMat(P.color ?? '#e8712a');
  const cB = fabricMat('#f6f0e2');
  return (<group {...at(P)}>
    <group rotation={[0.14, P.ry ?? 0, 0.08]}>
      <mesh castShadow material={paintedMetalMat('#d9d4c5')} position={[0, 0.82, 0]}><cylinderGeometry args={[0.024, 0.028, 1.65, 8]} /></mesh>
      {Array.from({length: 8}, (_, i) => { const a = (i / 8) * Math.PI * 2;
        return (<mesh key={i} castShadow material={i % 2 ? cB : cA} position={[Math.cos(a) * 0.52, 1.66, Math.sin(a) * 0.52]} rotation={[Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]}>
          <coneGeometry args={[0.42, 0.5, 4]} /></mesh>); })}
      <mesh castShadow material={cA} position={[0, 1.72, 0]}><coneGeometry args={[0.5, 0.42, 8]} /></mesh>
      <mesh material={paintedMetalMat('#f4f1ea')} position={[0, 1.98, 0]}><sphereGeometry args={[0.045, 8, 6]} /></mesh>
    </group>
    <mesh receiveShadow material={fabricMat('#37b6a8')} position={[0.7, 0.03, 0.4]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.9, 0.025, 1.5]} /></mesh>
    <mesh material={fabricMat('#f6f0e2')} position={[0.7, 0.045, 0.4]} rotation={[0, 0.5, 0]}><boxGeometry args={[0.9, 0.012, 0.3]} /></mesh>
  </group>);
};

/* ---------------- composites ---------------- */

/** Mountain pass diorama: textured scree ground, trail, peaks/ridge, rope bridge, pines, rocks, log. */
export const MountainPass: React.FC = () => (<>
  <mesh receiveShadow material={rep(soilMat(), 5, 5)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><circleGeometry args={[13, 36]} /></mesh>
  <mesh receiveShadow material={rep(stoneMat('#9a9284'), 2, 4)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 1.2]}><planeGeometry args={[2.4, 9]} /></mesh>
  <SnowyRidge p={[-1, 0, -6.5]} />
  <RockyPeak p={[4.6, 0, -3.4]} scale={0.9} ry={0.8} />
  <RockyPeak p={[-4.8, 0, -2.6]} scale={0.75} ry={1.9} />
  <RopeBridge p={[0, 0.4, -0.6]} length={6.4} />
  <RockCluster p={[-3.2, 0, 1.6]} /><RockCluster p={[3.4, 0, 1.8]} scale={0.8} />
  <PineTree p={[-4.4, 0, -0.4]} scale={0.85} ry={0.6} />
  <PineTree p={[4.6, 0, 0.4]} scale={0.75} ry={1.8} />
  <Bush p={[-2.2, 0, -1.8]} /><Bush p={[2.4, 0, -2.0]} scale={0.85} />
  <FallenLog p={[-3.6, 0, 2.8]} ry={0.4} />
</>);

/** Lake shore diorama: grass + sand shore, textured water, dock, reeds, lilypads, shore trees + rocks. */
export const LakeShore: React.FC = () => (<>
  <mesh receiveShadow material={rep(grassMat(), 5, 5)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><circleGeometry args={[14, 40]} /></mesh>
  <SandPatch p={[0, 0.005, -2.5]} radius={7.5} />
  <LakeWater p={[0, 0, -4.5]} radius={6.5} />
  <Dock p={[0, 0, -3.4]} length={3.6} />
  <Reeds p={[-2.4, 0, -4.2]} /><Reeds p={[2.6, 0, -4.6]} scale={1.2} /><Reeds p={[-3.4, 0, -2.8]} scale={0.85} />
  <LilyPads p={[1.6, 0.03, -5.4]} /><LilyPads p={[-1.8, 0.03, -6.2]} scale={0.85} />
  <RockCluster p={[-3.4, 0, -1.4]} /><Bush p={[3.6, 0, -1.6]} /><FallenLog p={[3.2, 0, -0.6]} ry={1.1} />
  <LeafyTree p={[-4.6, 0, 0.6]} scale={1.0} />
  <PineTree p={[4.8, 0, 0.4]} scale={0.9} ry={0.8} />
</>);

/** Beach pier diorama: sand, pier with lanterns, lifeguard tower, umbrellas, dune bushes + rocks. */
export const BeachPier: React.FC = () => (<>
  <SandPatch p={[0, 0, 0]} radius={13} />
  <LakeWater p={[0, 0.01, -6]} radius={7} color="#37a8b8" />
  <Pier p={[-1.5, 0, -4.4]} length={6} />
  <LifeguardTower p={[2.6, 0, -2.2]} ry={-0.3} />
  <BeachUmbrella p={[-2.8, 0, -0.8]} color="#d0342c" />
  <BeachUmbrella p={[3.4, 0, 0.6]} color="#37b6a8" scale={0.9} />
  <RockCluster p={[-3.8, 0, -3.2]} scale={0.9} />
  <Bush p={[-4.4, 0, 1.6]} />
  <Bush p={[4.6, 0, 1.8]} scale={0.8} />
  <LeafyTree p={[-5.2, 0, -1.2]} scale={0.9} ry={1.2} />
</>);
