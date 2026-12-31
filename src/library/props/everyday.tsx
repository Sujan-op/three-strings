// Library props — everyday hand/set objects. Every prop: {p, ry, scale?, color?}
// group at floor origin p (kit convention), sized in metres for the Roblox rig.
// Fidelity upgrade: procedural PBR materials (fabric/wood/leather/metal/glass)
// and denser construction (straps, zips, seams, ribs, gores, stems, labels).
import React from 'react';
import * as THREE from 'three';
import {fabricMat, woodMat, leatherMat, metalMat, paintedMetalMat, plasticMat, glassMat, glowMat, stdMat, shade} from '../materials';

export type V3 = [number, number, number];
export type PropP = {p: V3; ry?: number; scale?: number; color?: string};
export const at = (P: PropP) => ({position: P.p, rotation: [0, P.ry ?? 0, 0] as [number, number, number], scale: P.scale ?? 1});
/** legacy flat-material helper kept for compatibility with older scenes */
export const std = (color: string, o: {flat?: boolean; rough?: number; metal?: number} = {}) => (
  <meshStandardMaterial color={color} roughness={o.rough ?? 0.85} metalness={o.metal ?? 0} flatShading={o.flat ?? false} />);

/** School backpack: padded body, front pocket with zip, shoulder straps, top loop, side bottle, buckle straps. ~0.48 m tall. */
export const Backpack: React.FC<PropP> = (P) => {
  const body = fabricMat(P.color ?? '#d0342c');
  const dark = fabricMat(shade(P.color ?? '#d0342c', -0.22));
  const strap = fabricMat('#2b3a67');
  return (<group {...at(P)}>
    <mesh castShadow position={[0, 0.23, 0]} material={body}><boxGeometry args={[0.33, 0.44, 0.19]} /></mesh>
    <mesh position={[0, 0.46, 0]} material={dark}><boxGeometry args={[0.35, 0.05, 0.21]} /></mesh>
    <mesh castShadow position={[0, 0.19, 0.12]} material={strap}><boxGeometry args={[0.24, 0.27, 0.07]} /></mesh>
    <mesh position={[0, 0.31, 0.158]} material={metalMat('#c9ced6', 0.3)}><boxGeometry args={[0.2, 0.025, 0.012]} /></mesh>
    <mesh position={[0, 0.185, 0.158]} material={glowMat('#f4ead6', 0.15)}><boxGeometry args={[0.02, 0.05, 0.012]} /></mesh>
    {/* shoulder straps on the back */}
    {[-0.09, 0.09].map((x) => <mesh key={x} castShadow position={[x, 0.26, -0.115]} rotation={[0.12, 0, 0]} material={strap}><boxGeometry args={[0.07, 0.36, 0.025]} /></mesh>)}
    {/* side buckle straps */}
    {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.175, 0.3, 0]} material={dark}><boxGeometry args={[0.03, 0.16, 0.12]} /></mesh>)}
    <mesh position={[0, 0.485, 0]} material={dark}><torusGeometry args={[0.07, 0.018, 6, 14, Math.PI]} /></mesh>
    <mesh castShadow position={[0.2, 0.17, 0]} material={plasticMat('#37b6a8')}><cylinderGeometry args={[0.045, 0.048, 0.19, 12]} /></mesh>
    <mesh position={[0.2, 0.27, 0]} material={plasticMat('#2a8f82')}><cylinderGeometry args={[0.032, 0.045, 0.04, 12]} /></mesh>
    <mesh position={[0, 0.02, 0]} material={dark}><boxGeometry args={[0.34, 0.04, 0.2]} /></mesh>
  </group>);
};

/** Open umbrella: ribbed 8-gore canopy with scalloped edge, shaft, runner, J-handle, ferrule. */
export const Umbrella: React.FC<PropP & {tilt?: number}> = (P) => {
  const canopy = fabricMat(P.color ?? '#d0342c', 'velvet');
  const canopy2 = fabricMat(shade(P.color ?? '#d0342c', -0.12), 'velvet');
  const shaft = paintedMetalMat('#3a3f46');
  return (<group {...at(P)} rotation={[P.tilt ?? 0.12, P.ry ?? 0, 0]}>
    <mesh castShadow position={[0, 0.46, 0]} material={shaft}><cylinderGeometry args={[0.014, 0.016, 0.92, 8]} /></mesh>
    {Array.from({length: 8}, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (<mesh key={i} castShadow material={i % 2 ? canopy2 : canopy}
        position={[Math.cos(a) * 0.31, 0.95, Math.sin(a) * 0.31]} rotation={[Math.sin(a) * 0.62, 0, -Math.cos(a) * 0.62]}>
        <coneGeometry args={[0.24, 0.34, 4]} /></mesh>);
    })}
    <mesh castShadow material={canopy} position={[0, 1.0, 0]}><coneGeometry args={[0.3, 0.26, 8]} /></mesh>
    <mesh position={[0, 1.16, 0]} material={shaft}><cylinderGeometry args={[0.012, 0.02, 0.12, 8]} /></mesh>
    <mesh position={[0, 0.78, 0]} material={plasticMat('#1c2126')}><cylinderGeometry args={[0.03, 0.035, 0.07, 8]} /></mesh>
    {/* J-handle */}
    <mesh position={[0, 0.05, 0]} material={woodMat('#6e4a2a', 'walnut')}><torusGeometry args={[0.055, 0.016, 8, 14, Math.PI]} /></mesh>
    <mesh position={[-0.055, 0.08, 0]} material={woodMat('#6e4a2a', 'walnut')}><cylinderGeometry args={[0.016, 0.016, 0.08, 8]} /></mesh>
  </group>);
};

/** Closed book: cover boards, page block with fore-edge lines, spine bands, cover emblem. */
export const Book: React.FC<PropP> = (P) => {
  const cover = leatherMat(P.color ?? '#2b6cb0');
  const pages = stdMat('#f4ead6', 0.95);
  return (<group {...at(P)}>
    <mesh castShadow position={[0, 0.032, 0]} material={pages}><boxGeometry args={[0.29, 0.056, 0.21]} /></mesh>
    {[-0.145, 0.145].map((x) => <mesh key={x} position={[x * 0.99, 0.032, 0.106]} material={stdMat('#e2d4b4', 0.95)}><boxGeometry args={[0.012, 0.045, 0.004]} /></mesh>)}
    <mesh castShadow position={[0, 0.064, 0]} material={cover}><boxGeometry args={[0.31, 0.014, 0.23]} /></mesh>
    <mesh position={[0, 0.006, 0]} material={cover}><boxGeometry args={[0.31, 0.012, 0.23]} /></mesh>
    <mesh position={[-0.155, 0.035, 0]} material={cover}><boxGeometry args={[0.016, 0.072, 0.23]} /></mesh>
    {[-0.07, 0.07].map((z) => <mesh key={z} position={[-0.155, 0.035, z]} material={stdMat(shade(P.color ?? '#2b6cb0', -0.25), 0.6)}><boxGeometry args={[0.02, 0.074, 0.02]} /></mesh>)}
    <mesh position={[0.02, 0.073, 0]} material={metalMat('#e8b84a', 0.3)}><boxGeometry args={[0.12, 0.004, 0.09]} /></mesh>
    <mesh position={[0.02, 0.074, 0]} material={cover}><boxGeometry args={[0.095, 0.004, 0.065]} /></mesh>
  </group>);
};

/** Smartphone: rounded-edge body, screen with UI hint, speaker slit, camera dot, side buttons. */
export const Phone: React.FC<PropP & {tilt?: number}> = (P) => (
  <group {...at(P)} rotation={[P.tilt ?? -1.2, P.ry ?? 0, 0]}>
    <mesh castShadow position={[0, 0.09, 0]} material={plasticMat('#1c2126')}><boxGeometry args={[0.09, 0.185, 0.016]} /></mesh>
    <mesh position={[0, 0.09, 0.0075]}><planeGeometry args={[0.081, 0.168]} /><meshBasicMaterial color={P.color ?? '#8fd0ff'} /></mesh>
    <mesh position={[0, 0.168, 0.009]} material={stdMat('#2a3138', 0.4)}><boxGeometry args={[0.03, 0.006, 0.002]} /></mesh>
    <mesh position={[0.046, 0.12, 0]} material={metalMat('#8a939c', 0.3)}><boxGeometry args={[0.004, 0.035, 0.01]} /></mesh>
    <mesh position={[0.046, 0.075, 0]} material={metalMat('#8a939c', 0.3)}><boxGeometry args={[0.004, 0.025, 0.01]} /></mesh>
    <mesh position={[-0.02, 0.115, 0.0085]}><circleGeometry args={[0.006, 10]} /><meshBasicMaterial color="#dfeeff" /></mesh>
    <mesh position={[0, 0.09, -0.0085]} rotation={[0, Math.PI, 0]} material={glassMat('#3a4a55', 0.6)}><planeGeometry args={[0.07, 0.06]} /></mesh>
  </group>);

/** Claw hammer: tapered wood handle with rubber grip, steel head, claw curve, striking face. */
export const Hammer: React.FC<PropP> = (P) => {
  const steel = metalMat('#9aa2ac', 0.32);
  return (<group {...at(P)}>
    <mesh castShadow position={[0, 0.17, 0]} rotation={[0, 0, 0.08]} material={woodMat(P.color ?? '#b08954', 'oak')}><cylinderGeometry args={[0.02, 0.027, 0.34, 10]} /></mesh>
    <mesh position={[0.008, 0.07, 0]} rotation={[0, 0, 0.08]} material={stdMat('#3a3f46', 0.9)}><cylinderGeometry args={[0.029, 0.031, 0.14, 10]} /></mesh>
    <mesh castShadow position={[0.015, 0.355, 0]} material={steel}><boxGeometry args={[0.17, 0.055, 0.055]} /></mesh>
    <mesh position={[0.105, 0.355, 0]} material={steel}><cylinderGeometry args={[0.032, 0.032, 0.06, 12]} /></mesh>
    <mesh castShadow position={[-0.1, 0.37, 0]} rotation={[0, 0, 0.55]} material={steel}><boxGeometry args={[0.1, 0.028, 0.042]} /></mesh>
    <mesh castShadow position={[-0.145, 0.335, 0]} rotation={[0, 0, 1.15]} material={steel}><boxGeometry args={[0.06, 0.024, 0.038]} /></mesh>
  </group>);
};

/** Wrench: flat bar with open jaw (notched ring) top and box-ring bottom. */
export const Wrench: React.FC<PropP> = (P) => {
  const steel = metalMat(P.color ?? '#aab2bc', 0.28);
  return (<group {...at(P)}>
    <mesh castShadow position={[0, 0.17, 0]} material={steel}><boxGeometry args={[0.05, 0.3, 0.018]} /></mesh>
    <mesh position={[0, 0.17, 0]} material={steel}><cylinderGeometry args={[0.032, 0.032, 0.02, 12]} /></mesh>
    {/* open-end jaw: C-ring with gap */}
    <mesh castShadow position={[0, 0.35, 0]} rotation={[0, 0, 0.9]} material={steel}><torusGeometry args={[0.052, 0.02, 8, 18, Math.PI * 1.55]} /></mesh>
    <mesh position={[0, 0.025, 0]} material={steel}><torusGeometry args={[0.042, 0.017, 8, 18]} /></mesh>
  </group>);
};

/** Handheld lantern: base tank, wire guards, glowing core, chimney cap, swing handle, fuel cap. */
export const HandLantern: React.FC<PropP & {lit?: number}> = (P) => {
  const frame = paintedMetalMat('#2e3336');
  const core = glowMat('#ffd98a', (P.lit ?? 0.7) * 1.7);
  return (<group {...at(P)}>
    <mesh castShadow position={[0, 0.035, 0]} material={frame}><cylinderGeometry args={[0.095, 0.115, 0.06, 12]} /></mesh>
    <mesh position={[0.06, 0.07, 0.05]} material={metalMat('#c9ced6', 0.3)}><cylinderGeometry args={[0.02, 0.02, 0.025, 8]} /></mesh>
    <mesh material={core} position={[0, 0.17, 0]}><cylinderGeometry args={[0.06, 0.072, 0.17, 12]} /></mesh>
    {[0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + 0.4;
      return <mesh key={i} position={[Math.cos(a) * 0.085, 0.17, Math.sin(a) * 0.085]} material={frame}><boxGeometry args={[0.014, 0.22, 0.014]} /></mesh>; })}
    <mesh castShadow position={[0, 0.29, 0]} material={frame}><coneGeometry args={[0.105, 0.08, 12]} /></mesh>
    <mesh position={[0, 0.345, 0]} material={frame}><torusGeometry args={[0.06, 0.011, 6, 16, Math.PI]} /></mesh>
    <mesh position={[0, 0.115, 0]} material={frame}><torusGeometry args={[0.088, 0.01, 6, 20]} /></mesh>
  </group>);
};

/** Glass bottle (green) with shoulder, neck ring, cork and paper label. */
export const Bottle: React.FC<PropP> = (P) => {
  const gm = glassMat(P.color ?? '#2e7a4a', 0.85);
  return (<group {...at(P)}>
    <mesh castShadow material={gm} position={[0, 0.13, 0]}><cylinderGeometry args={[0.056, 0.062, 0.26, 14]} /></mesh>
    <mesh material={gm} position={[0, 0.29, 0]}><cylinderGeometry args={[0.02, 0.056, 0.08, 14]} /></mesh>
    <mesh material={gm} position={[0, 0.345, 0]}><cylinderGeometry args={[0.021, 0.021, 0.05, 12]} /></mesh>
    <mesh position={[0, 0.325, 0]} material={glassMat(P.color ?? '#2e7a4a', 0.85)}><torusGeometry args={[0.023, 0.006, 6, 14]} /></mesh>
    <mesh castShadow position={[0, 0.385, 0]} material={woodMat('#d9b45a', 'pine')}><cylinderGeometry args={[0.017, 0.021, 0.045, 10]} /></mesh>
    <mesh position={[0, 0.13, 0.058]} material={stdMat('#f4ead6', 0.9)}><planeGeometry args={[0.07, 0.09]} /></mesh>
    <mesh position={[0, 0.13, -0.058]} rotation={[0, Math.PI, 0]} material={stdMat('#f4ead6', 0.9)}><planeGeometry args={[0.07, 0.09]} /></mesh>
  </group>);
};

/** Tin can with rolled rims, label band and printed stripe. */
export const Can: React.FC<PropP> = (P) => {
  const tin = metalMat('#c9ced6', 0.38);
  return (<group {...at(P)}>
    <mesh castShadow material={tin} position={[0, 0.07, 0]}><cylinderGeometry args={[0.05, 0.05, 0.14, 16]} /></mesh>
    <mesh material={paintedMetalMat(P.color ?? '#d0342c')} position={[0, 0.072, 0]}><cylinderGeometry args={[0.052, 0.052, 0.08, 16]} /></mesh>
    <mesh position={[0, 0.115, 0]} material={tin}><torusGeometry args={[0.048, 0.007, 6, 20]} /></mesh>
    <mesh position={[0, 0.141, 0]} material={tin}><cylinderGeometry args={[0.042, 0.048, 0.006, 16]} /></mesh>
    <mesh position={[0, 0.145, 0]} material={metalMat('#9aa2ac', 0.3)}><torusGeometry args={[0.018, 0.004, 6, 14]} /></mesh>
  </group>);
};

/** Fruit crate: slatted wood sides with corner posts + apples with stems on top. */
export const AppleCrate: React.FC<PropP> = (P) => {
  const wm = woodMat(P.color ?? '#b08954', 'pine');
  const apple = (col: string, x: number, y: number, z: number, i: number) => (
    <group key={i} position={[x, y, z]}>
      <mesh castShadow material={plasticMat(col)}><sphereGeometry args={[0.055, 12, 10]} /></mesh>
      <mesh material={woodMat('#5d4028', 'walnut')} position={[0, 0.06, 0]} rotation={[0.3, 0, 0.2]}><cylinderGeometry args={[0.006, 0.009, 0.04, 6]} /></mesh>
    </group>);
  return (<group {...at(P)}>
    <mesh castShadow material={wm} position={[0, 0.02, 0]}><boxGeometry args={[0.46, 0.035, 0.34]} /></mesh>
    {[0.09, 0.19, 0.28].map((y) => (<React.Fragment key={y}>
      <mesh castShadow material={wm} position={[0, y, 0.16]}><boxGeometry args={[0.46, 0.075, 0.03]} /></mesh>
      <mesh castShadow material={wm} position={[0, y, -0.16]}><boxGeometry args={[0.46, 0.075, 0.03]} /></mesh>
      <mesh castShadow material={wm} position={[0.225, y, 0]}><boxGeometry args={[0.03, 0.075, 0.34]} /></mesh>
      <mesh castShadow material={wm} position={[-0.225, y, 0]}><boxGeometry args={[0.03, 0.075, 0.34]} /></mesh>
    </React.Fragment>))}
    {[[-0.21, -0.145], [0.21, -0.145], [-0.21, 0.145], [0.21, 0.145]].map(([x, z], i) => (
      <mesh key={i} castShadow material={woodMat(shade(P.color ?? '#b08954', -0.12), 'pine')} position={[x, 0.16, z]}><boxGeometry args={[0.045, 0.32, 0.045]} /></mesh>))}
    {apple('#c0392b', -0.12, 0.34, -0.08, 0)}{apple('#e8712a', 0, 0.34, 0.08, 1)}{apple('#c0392b', 0.12, 0.34, -0.08, 2)}
    {apple('#7cb342', 0, 0.33, -0.09, 3)}{apple('#e8b84a', -0.12, 0.33, 0.08, 4)}{apple('#c0392b', 0.12, 0.33, 0.08, 5)}
  </group>);
};

/** Burlap sack: gathered body with vertical folds, rope tie and flopped top. */
export const Sack: React.FC<PropP> = (P) => {
  const bm = fabricMat(P.color ?? '#b89a6a', 'linen');
  return (<group {...at(P)}>
    <mesh castShadow material={bm} position={[0, 0.23, 0]} scale={[1, 1.05, 1]}><sphereGeometry args={[0.26, 16, 12]} /></mesh>
    <mesh material={bm} position={[0, 0.03, 0]} scale={[1.08, 0.35, 1.08]}><sphereGeometry args={[0.24, 14, 8]} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3 + 0.3;
      return <mesh key={i} position={[Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.2]} rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]} material={fabricMat(shade(P.color ?? '#b89a6a', -0.14), 'linen')}><boxGeometry args={[0.05, 0.34, 0.03]} /></mesh>; })}
    <mesh position={[0, 0.47, 0]} material={woodMat('#8a6a3a', 'pine')}><torusGeometry args={[0.095, 0.024, 6, 16]} /></mesh>
    <mesh castShadow material={bm} position={[0.02, 0.55, 0]} rotation={[0, 0, 0.25]}><coneGeometry args={[0.1, 0.14, 10]} /></mesh>
  </group>);
};

/** Wooden barrel: bulged staves (lathe profile feel), iron hoops, end-grain lid with cross boards. */
export const Barrel: React.FC<PropP> = (P) => {
  const wm = woodMat(P.color ?? '#8a5a32', 'oak');
  return (<group {...at(P)}>
    <mesh castShadow material={wm} position={[0, 0.16, 0]}><cylinderGeometry args={[0.28, 0.26, 0.32, 14]} /></mesh>
    <mesh castShadow material={wm} position={[0, 0.48, 0]}><cylinderGeometry args={[0.26, 0.28, 0.32, 14]} /></mesh>
    {[0.12, 0.32, 0.52].map((y) => <mesh key={y} position={[0, y, 0]} material={paintedMetalMat('#3a3f46')}><torusGeometry args={[y === 0.32 ? 0.295 : 0.275, 0.016, 6, 26]} /></mesh>)}
    <mesh position={[0, 0.645, 0]} rotation={[-Math.PI / 2, 0, 0]} material={woodMat(shade(P.color ?? '#8a5a32', 0.08), 'oak')}><circleGeometry args={[0.25, 18]} /></mesh>
    {[-0.09, 0.09].map((x) => <mesh key={x} position={[x, 0.65, 0]} material={woodMat(shade(P.color ?? '#8a5a32', -0.1), 'oak')}><boxGeometry args={[0.02, 0.008, 0.44]} /></mesh>)}
  </group>);
};

/** Bread loaf on a board: scored crust loaf with end caps. */
export const BreadLoaf: React.FC<PropP> = (P) => {
  const crust = stdMat(P.color ?? '#d9a05a', 0.75);
  return (<group {...at(P)}>
    <mesh castShadow material={woodMat('#b08954', 'pine')} position={[0, 0.018, 0]}><boxGeometry args={[0.44, 0.032, 0.25]} /></mesh>
    <mesh material={woodMat('#8a6a3e', 'pine')} position={[0.19, 0.02, 0]}><boxGeometry args={[0.03, 0.05, 0.12]} /></mesh>
    <mesh castShadow material={crust} position={[0, 0.105, 0]} scale={[1, 0.62, 1]}><sphereGeometry args={[0.17, 16, 12]} /></mesh>
    {[-0.09, -0.03, 0.03, 0.09].map((x) => <mesh key={x} position={[x, 0.19, 0]} rotation={[0, 0, 0.35]} material={stdMat('#f4ead6', 0.9)}><boxGeometry args={[0.016, 0.014, 0.11]} /></mesh>)}
    <mesh position={[-0.165, 0.1, 0]} material={stdMat('#f0dfbc', 0.9)}><circleGeometry args={[0.085, 14]} /></mesh>
  </group>);
};

/** Stack of gold coins with tilted offsets + two loose coins. */
export const CoinStack: React.FC<PropP> = (P) => {
  const gold = metalMat(P.color ?? '#e8b84a', 0.28);
  const gold2 = metalMat(shade(P.color ?? '#e8b84a', -0.1), 0.32);
  return (<group {...at(P)}>
    {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} castShadow position={[(i % 2) * 0.014 - 0.007, 0.012 + i * 0.015, (i % 3) * 0.006]} rotation={[0, i * 0.45, 0]} material={i % 2 ? gold2 : gold}>
      <cylinderGeometry args={[0.056, 0.056, 0.013, 20]} /></mesh>)}
    <mesh castShadow position={[0.12, 0.012, 0.075]} rotation={[0, 0.7, 0]} material={gold}><cylinderGeometry args={[0.056, 0.056, 0.013, 20]} /></mesh>
    <mesh castShadow position={[0.1, 0.03, 0.07]} rotation={[0.35, 0.5, 0]} material={gold2}><cylinderGeometry args={[0.056, 0.056, 0.013, 20]} /></mesh>
  </group>);
};

/** Ceramic mug: tapered cup, coffee surface, torus handle, saucer ring at base. */
export const Mug: React.FC<PropP> = (P) => {
  const cm = plasticMat(P.color ?? '#2b6cb0');
  return (<group {...at(P)}>
    <mesh castShadow material={cm} position={[0, 0.058, 0]}><cylinderGeometry args={[0.052, 0.043, 0.115, 18]} /></mesh>
    <mesh position={[0, 0.112, 0]} material={stdMat('#3a2415', 0.35)}><circleGeometry args={[0.047, 18]} /></mesh>
    <mesh position={[0, 0.116, 0]} material={cm}><torusGeometry args={[0.05, 0.005, 6, 22]} /></mesh>
    <mesh castShadow position={[0.066, 0.058, 0]} rotation={[0, 0, -Math.PI / 2]} material={cm}><torusGeometry args={[0.033, 0.0095, 8, 16, Math.PI]} /></mesh>
    <mesh position={[0, 0.006, 0]} material={stdMat(shade(P.color ?? '#2b6cb0', -0.25), 0.7)}><cylinderGeometry args={[0.046, 0.05, 0.012, 18]} /></mesh>
  </group>);
};

/** Toolbox: enamel box with lid seam, carry handle, latches, corner feet. */
export const Toolbox: React.FC<PropP> = (P) => {
  const body = paintedMetalMat(P.color ?? '#c0392b');
  const dark = paintedMetalMat(shade(P.color ?? '#c0392b', -0.22));
  return (<group {...at(P)}>
    <mesh castShadow material={body} position={[0, 0.12, 0]}><boxGeometry args={[0.44, 0.22, 0.2]} /></mesh>
    <mesh castShadow material={dark} position={[0, 0.245, 0]}><boxGeometry args={[0.46, 0.045, 0.22]} /></mesh>
    <mesh position={[0, 0.215, 0]} material={dark}><boxGeometry args={[0.45, 0.012, 0.21]} /></mesh>
    <mesh castShadow position={[0, 0.3, 0]} material={paintedMetalMat('#3a3f46')}><torusGeometry args={[0.095, 0.014, 6, 18, Math.PI]} /></mesh>
    {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.13, 0.2, 0.103]} material={metalMat('#c9ced6', 0.3)}><boxGeometry args={[0.06, 0.075, 0.018]} /></mesh>)}
    {[-0.19, 0.19].map((x) => [-0.075, 0.075].map((z) => <mesh key={`${x}${z}`} position={[x, 0.008, z]} material={paintedMetalMat('#3a3f46')}><boxGeometry args={[0.05, 0.016, 0.04]} /></mesh>))}
    <mesh position={[0, 0.12, 0.101]} material={stdMat(shade(P.color ?? '#c0392b', 0.12), 0.6)}><planeGeometry args={[0.3, 0.09]} /></mesh>
  </group>);
};

export const EVERYDAY_PROPS = ['Backpack', 'Umbrella', 'Book', 'Phone', 'Hammer', 'Wrench', 'HandLantern', 'Bottle', 'Can', 'AppleCrate', 'Sack', 'Barrel', 'BreadLoaf', 'CoinStack', 'Mug', 'Toolbox'];
