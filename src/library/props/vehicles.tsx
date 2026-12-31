// Library props — vehicles + street furniture moved/reused from the kit.
// RCar (modern Roblox car) and IceCreamTruck are REUSED engine kits verbatim;
// Bicycle/Scooter are library builds in the same prop style (upgraded: cylinder
// tube frames, tyre-tread wheels with hubs and spokes, mudguards, drivetrain).
// Bench/Lamp/Lantern pieces live with the forest kit (engine/kits/forest) and are
// re-exported here so props/ is the single import surface for set dressing.
import React from 'react';
import * as THREE from 'three';
import {RCar} from '../../engine/kits/suburb/suburb';
import {IceCreamTruck} from '../../engine/kits/suburb/icecream';
import {at, type PropP} from './everyday';
import {paintedMetalMat, metalMat, tyreMat, plasticMat, leatherMat, stdMat} from '../materials';

export {RCar, IceCreamTruck};
export {PineTree, LeafyTree, RockCluster, Bush, Mushroom, StoneLantern, ParkBench, ParkLamp, FallenLog} from '../../engine/kits/forest/forest';

type Pt = [number, number, number];
/** cylinder tube between two points (kit-local, no per-frame allocation beyond geometry) */
function Tube({a, b, r, mat}: {a: Pt; b: Pt; r: number; mat: THREE.Material}) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return (<mesh castShadow material={mat} position={mid} rotation={[e.x, e.y, e.z]}>
    <cylinderGeometry args={[r, r, len, 10]} /></mesh>);
}

/** Bicycle: diamond frame of tubes, tread wheels with spokes/hubs, mudguards, saddle, swept bars, chainring + pedals. ~1.7 m. */
export const Bicycle: React.FC<PropP> = (P) => {
  const frame = paintedMetalMat(P.color ?? '#2b6cb0');
  const steel = metalMat('#c9ced6', 0.35);
  const dark = plasticMat('#23262b');
  const tyre = tyreMat();
  const rear = new THREE.Vector3(-0.52, 0.34, 0), front = new THREE.Vector3(0.52, 0.34, 0);
  const bb: Pt = [-0.08, 0.36, 0], seatTop: Pt = [-0.3, 0.78, 0], headTop: Pt = [0.42, 0.82, 0], headBot: Pt = [0.48, 0.62, 0];
  const wheel = (x: number, key: string) => (<group key={key} position={[x, 0.34, 0]}>
    <mesh castShadow material={tyre}><torusGeometry args={[0.325, 0.032, 10, 28]} /></mesh>
    <mesh material={steel}><cylinderGeometry args={[0.035, 0.035, 0.07, 10]} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} rotation={[0, 0, i * Math.PI / 3]} material={steel}><boxGeometry args={[0.62, 0.012, 0.012]} /></mesh>)}
    <mesh castShadow material={frame} rotation={[0, 0, 0]}><torusGeometry args={[0.365, 0.014, 6, 20, Math.PI * 0.85]} /></mesh>
  </group>);
  return (<group {...at(P)}>
    {wheel(-0.52, 'rear')}{wheel(0.52, 'front')}
    <Tube a={bb} b={seatTop} r={0.021} mat={frame} />
    <Tube a={seatTop} b={headTop} r={0.021} mat={frame} />
    <Tube a={headBot} b={bb} r={0.021} mat={frame} />
    <Tube a={headTop} b={headBot} r={0.024} mat={frame} />
    <Tube a={[bb[0], bb[1], 0.03]} b={[rear.x, rear.y, 0.03]} r={0.014} mat={frame} />
    <Tube a={[bb[0], bb[1], -0.03]} b={[rear.x, rear.y, -0.03]} r={0.014} mat={frame} />
    <Tube a={[seatTop[0], seatTop[1] - 0.06, 0.03]} b={[rear.x, rear.y, 0.03]} r={0.013} mat={frame} />
    <Tube a={[seatTop[0], seatTop[1] - 0.06, -0.03]} b={[rear.x, rear.y, -0.03]} r={0.013} mat={frame} />
    <Tube a={headBot} b={[front.x, front.y, 0.035]} r={0.015} mat={steel} />
    <Tube a={headBot} b={[front.x, front.y, -0.035]} r={0.015} mat={steel} />
    {/* saddle + post */}
    <mesh castShadow material={dark} position={[-0.33, 0.855, 0]}><boxGeometry args={[0.26, 0.045, 0.13]} /></mesh>
    <mesh material={steel} position={[-0.3, 0.8, 0]}><cylinderGeometry args={[0.014, 0.014, 0.08, 8]} /></mesh>
    {/* swept handlebar */}
    {[-1, 1].map((sz) => <Tube key={sz} a={[0.44, 0.9, sz * 0.02]} b={[0.4, 0.92, sz * 0.21]} r={0.013} mat={steel} />)}
    <mesh castShadow material={dark} position={[0.4, 0.92, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.09, 8]} /></mesh>
    <mesh castShadow material={dark} position={[0.4, 0.92, -0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.09, 8]} /></mesh>
    {/* drivetrain: chainring, cranks, pedals, chain run */}
    <mesh castShadow material={steel} position={[bb[0], bb[1], 0.045]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.085, 0.085, 0.012, 20]} /></mesh>
    <mesh material={dark} position={[bb[0] + 0.07, bb[1] - 0.09, 0.06]}><boxGeometry args={[0.16, 0.025, 0.09]} /></mesh>
    <mesh material={dark} position={[bb[0] - 0.07, bb[1] + 0.09, -0.06]}><boxGeometry args={[0.16, 0.025, 0.09]} /></mesh>
    <Tube a={[bb[0], bb[1] + 0.08, 0.045]} b={[rear.x, rear.y + 0.03, 0.045]} r={0.008} mat={dark} />
    <Tube a={[bb[0], bb[1] - 0.08, 0.045]} b={[rear.x, rear.y - 0.03, 0.045]} r={0.008} mat={dark} />
  </group>);
};

/** Kick scooter: deck with grip tape, folding clamp, stem, T-bar with grips, tread wheels with hubs, rear brake. */
export const Scooter: React.FC<PropP> = (P) => {
  const deckM = paintedMetalMat(P.color ?? '#d0342c');
  const steel = metalMat('#9aa2ac', 0.4);
  const dark = plasticMat('#23262b');
  return (<group {...at(P)}>
    <mesh castShadow material={deckM} position={[0, 0.1, 0]}><boxGeometry args={[0.58, 0.035, 0.115]} /></mesh>
    <mesh position={[-0.02, 0.121, 0]} material={stdMat('#2b2e33', 1)}><boxGeometry args={[0.44, 0.008, 0.1]} /></mesh>
    <mesh castShadow material={deckM} position={[0.3, 0.16, 0]} rotation={[0, 0, -0.35]}><boxGeometry args={[0.12, 0.1, 0.11]} /></mesh>
    <Tube a={[0.32, 0.18, 0]} b={[0.22, 0.86, 0]} r={0.017} mat={steel} />
    <mesh material={dark} position={[0.285, 0.32, 0]}><cylinderGeometry args={[0.026, 0.026, 0.05, 10]} /></mesh>
    {[-1, 1].map((sz) => <React.Fragment key={sz}>
      <Tube a={[0.22, 0.88, 0]} b={[0.22, 0.88, sz * 0.19]} r={0.013} mat={steel} />
      <mesh castShadow material={dark} position={[0.22, 0.88, sz * 0.22]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.017, 0.017, 0.1, 8]} /></mesh>
    </React.Fragment>)}
    {/* bell */}
    <mesh material={metalMat('#e8b84a', 0.25)} position={[0.22, 0.85, 0.1]}><sphereGeometry args={[0.022, 10, 8]} /></mesh>
    {([-0.32, 0.37] as const).map((x) => (<group key={x} position={[x, x < 0 ? 0.075 : 0.085, 0]}>
      <mesh castShadow material={tyreMat()} rotation={[0, 0, 0]}><torusGeometry args={[x < 0 ? 0.055 : 0.065, 0.02, 8, 20]} /></mesh>
      <mesh material={steel} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.022, 0.05, 10]} /></mesh>
    </group>))}
    {/* rear fender brake */}
    <mesh castShadow material={deckM} position={[-0.36, 0.13, 0]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.14, 0.02, 0.09]} /></mesh>
  </group>);
};

export const VEHICLE_PROPS = ['RCar (reuse)', 'IceCreamTruck (reuse)', 'Bicycle', 'Scooter'];
