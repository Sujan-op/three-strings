// Library props — furniture sized for the Roblox rig (child seat ≈0.34 m, adult ≈0.44 m;
// use sitHeight(who) from the rig for exact story seating). Dimensions preserved from
// the original pieces; construction upgraded: ladder-back chair, apron table, panelled
// bed with bedding set, buttoned-cushion sofa, detailed bookshelf/desk/lamp.
import React from 'react';
import * as THREE from 'three';
import {at, type PropP} from './everyday';
import {woodMat, fabricMat, leatherMat, metalMat, paintedMetalMat, plasticMat, glowMat, stdMat, shade} from '../materials';

/** Ladder-back chair: shaped seat, two back slats, side stretchers. Seat height 0.4 m. */
export const Chair: React.FC<PropP> = (P) => {
  const wm = woodMat(P.color ?? '#8a5a32', 'oak');
  const dm = woodMat(shade(P.color ?? '#8a5a32', -0.16), 'walnut');
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={wm} position={[0, 0.4, 0]}><boxGeometry args={[0.44, 0.045, 0.42]} /></mesh>
    {/* back posts + ladder slats */}
    {[-0.19, 0.19].map((x) => <mesh key={x} castShadow material={dm} position={[x, 0.68, -0.2]} rotation={[-0.07, 0, 0]}><boxGeometry args={[0.05, 0.6, 0.04]} /></mesh>)}
    {[0.62, 0.78, 0.94].map((y) => <mesh key={y} castShadow material={wm} position={[0, y, -0.2 - (y - 0.62) * 0.07]} rotation={[-0.07, 0, 0]}><boxGeometry args={[0.4, 0.09, 0.03]} /></mesh>)}
    <mesh castShadow material={dm} position={[0, 1.0, -0.225]} rotation={[-0.07, 0, 0]}><boxGeometry args={[0.44, 0.07, 0.045]} /></mesh>
    {([[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]] as const).map(([x, z]) => (
      <mesh key={`${x}${z}`} castShadow material={dm} position={[x, 0.19, z]}><boxGeometry args={[0.045, 0.38, 0.045]} /></mesh>))}
    {/* side + front stretchers */}
    {[-0.19, 0.19].map((x) => <mesh key={`s${x}`} material={dm} position={[x, 0.14, 0]}><boxGeometry args={[0.03, 0.035, 0.34]} /></mesh>)}
    <mesh material={dm} position={[0, 0.12, 0.17]}><boxGeometry args={[0.38, 0.035, 0.03]} /></mesh>
  </group>);
};

/** Dining/work table: bevelled top, apron rails, tapered legs. Top height 0.62 m. */
export const Table: React.FC<PropP> = (P) => {
  const wm = woodMat(P.color ?? '#8a5a32', 'oak');
  const dm = woodMat(shade(P.color ?? '#8a5a32', -0.14), 'walnut');
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={wm} position={[0, 0.62, 0]}><boxGeometry args={[1.32, 0.055, 0.86]} /></mesh>
    <mesh material={dm} position={[0, 0.555, 0.36]}><boxGeometry args={[1.14, 0.09, 0.04]} /></mesh>
    <mesh material={dm} position={[0, 0.555, -0.36]}><boxGeometry args={[1.14, 0.09, 0.04]} /></mesh>
    {[-0.56, 0.56].map((x) => <mesh key={x} material={dm} position={[x, 0.555, 0]}><boxGeometry args={[0.04, 0.09, 0.68]} /></mesh>)}
    {([[-0.58, -0.34], [0.58, -0.34], [-0.58, 0.34], [0.58, 0.34]] as const).map(([x, z]) => (
      <mesh key={`${x}${z}`} castShadow material={dm} position={[x, 0.3, z]}><cylinderGeometry args={[0.035, 0.05, 0.6, 4]} /></mesh>))}
  </group>);
};

/** Bookshelf: framed case with varied books (sizes, lean, spine bands), a vase and a small clock. */
export const Bookshelf: React.FC<PropP> = (P) => {
  const wm = woodMat(P.color ?? '#6b4423', 'walnut');
  const cols = ['#c0392b', '#2b6cb0', '#e8b84a', '#2a9d8f', '#7a4a9a', '#e8712a', '#4a6741', '#8a3324'];
  const mats = cols.map((c) => leatherMat(c));
  const shelfYs = [0.1, 0.6, 1.1];
  const bookRow = (y: number, r: number) => {
    const out: React.ReactNode[] = [];
    let x = -0.4;
    for (let i = 0; x < 0.38; i++) {
      const w = 0.05 + ((i * 37 + r * 11) % 4) * 0.012;
      const h = 0.26 + ((i * 29 + r * 7) % 5) * 0.02;
      const lean = (i === 5 && r === 1) ? 0.22 : 0;
      out.push(<group key={i} position={[x + w / 2, y + h / 2, 0.1]} rotation={[0, 0, lean]}>
        <mesh castShadow material={mats[(i + r * 3) % mats.length]}><boxGeometry args={[w, h, 0.22]} /></mesh>
        <mesh position={[0, h * 0.32, 0.112]} material={stdMat('#f4ead6', 0.9)}><boxGeometry args={[w * 0.7, 0.025, 0.004]} /></mesh>
      </group>);
      x += w + (lean ? 0.09 : 0.008);
    }
    return out;
  };
  return (<group {...at(P)}>
    <mesh castShadow material={wm} position={[0, 0.85, -0.12]}><boxGeometry args={[0.95, 1.7, 0.05]} /></mesh>
    {[-0.46, 0.46].map((x) => <mesh key={x} castShadow material={wm} position={[x, 0.85, 0.05]}><boxGeometry args={[0.055, 1.7, 0.36]} /></mesh>)}
    {[0.08, 0.58, 1.08, 1.58, 1.72].map((y) => <mesh key={y} castShadow material={wm} position={[0, y, 0.05]}><boxGeometry args={[0.95, 0.05, 0.36]} /></mesh>)}
    {shelfYs.map((y, r) => <React.Fragment key={y}>{bookRow(y + 0.02, r)}</React.Fragment>)}
    {/* vase + stack on top shelf */}
    <mesh castShadow material={paintedMetalMat('#2a6b7a')} position={[-0.28, 1.72, 0.06]}><cylinderGeometry args={[0.045, 0.065, 0.17, 12]} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} castShadow material={mats[(i + 2) % mats.length]} position={[0.22, 1.635 + i * 0.045, 0.08]} rotation={[0, i * 0.3, 0]}><boxGeometry args={[0.24, 0.04, 0.17]} /></mesh>)}
  </group>);
};

/** Desk with three drawers (knobs), modesty panel, anglepoise-style lamp and pencil cup. */
export const Desk: React.FC<PropP> = (P) => {
  const wm = woodMat(P.color ?? '#7a5636', 'oak');
  const dm = woodMat(shade(P.color ?? '#7a5636', -0.15), 'walnut');
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={wm} position={[0, 0.66, 0]}><boxGeometry args={[1.15, 0.055, 0.6]} /></mesh>
    <mesh castShadow material={dm} position={[-0.4, 0.34, 0]}><boxGeometry args={[0.36, 0.6, 0.52]} /></mesh>
    {[0.18, 0.34, 0.5].map((y) => (<React.Fragment key={y}>
      <mesh material={wm} position={[-0.4, y, 0.265]}><boxGeometry args={[0.3, 0.13, 0.02]} /></mesh>
      <mesh position={[-0.4, y, 0.285]} material={metalMat('#c9a24a', 0.3)}><sphereGeometry args={[0.02, 10, 8]} /></mesh>
    </React.Fragment>))}
    {[0.52, -0.22].map((x) => <mesh key={x} castShadow material={dm} position={[x, 0.32, 0.2]}><boxGeometry args={[0.06, 0.64, 0.06]} /></mesh>)}
    <mesh castShadow material={dm} position={[0.52, 0.32, -0.22]}><boxGeometry args={[0.06, 0.64, 0.06]} /></mesh>
    {/* angle lamp */}
    <mesh castShadow material={paintedMetalMat('#2e3336')} position={[-0.38, 0.7, -0.15]}><cylinderGeometry args={[0.09, 0.11, 0.035, 14]} /></mesh>
    <mesh castShadow material={paintedMetalMat('#2e3336')} position={[-0.38, 0.88, -0.15]} rotation={[0, 0, 0.25]}><cylinderGeometry args={[0.014, 0.014, 0.38, 8]} /></mesh>
    <mesh castShadow material={glowMat('#e8b84a', 0.5)} position={[-0.28, 1.06, -0.1]} rotation={[0.6, 0, -0.5]}><coneGeometry args={[0.1, 0.13, 14]} /></mesh>
    {/* pencil cup + pencils */}
    <mesh castShadow material={plasticMat('#c0392b')} position={[0.42, 0.735, -0.14]}><cylinderGeometry args={[0.04, 0.035, 0.1, 12]} /></mesh>
    {[0xd9a03c, 0x2b6cb0, 0x2a9d8f].map((c, i) => (
      <mesh key={i} material={stdMat('#' + c.toString(16).padStart(6, '0'), 0.6)} position={[0.41 + i * 0.015, 0.82, -0.14 + (i - 1) * 0.012]} rotation={[(i - 1) * 0.12, 0, (i - 1) * 0.1]}>
        <cylinderGeometry args={[0.006, 0.006, 0.16, 6]} /></mesh>))}
  </group>);
};

/** Bed: panelled headboard with finials, frame, mattress, sheet fold, blanket with folded top, two pillows. Length 1.9 m along z. */
export const Bed: React.FC<PropP & {blanket?: string}> = (P) => {
  const wm = woodMat(P.color ?? '#6b4423', 'walnut');
  const sheet = fabricMat('#f7f3ea', 'linen');
  const blanketM = fabricMat(P.blanket ?? '#5b7fb5');
  return (<group {...at(P)}>
    <mesh castShadow material={wm} position={[0, 0.2, 0]}><boxGeometry args={[0.98, 0.16, 1.92]} /></mesh>
    {([[-0.44, -0.9], [0.44, -0.9], [-0.44, 0.9], [0.44, 0.9]] as const).map(([x, z]) => (
      <mesh key={`${x}${z}`} castShadow material={wm} position={[x, 0.06, z]}><boxGeometry args={[0.07, 0.12, 0.07]} /></mesh>))}
    {/* mattress + sheet */}
    <mesh castShadow material={sheet} position={[0, 0.37, 0]}><boxGeometry args={[0.9, 0.17, 1.84]} /></mesh>
    <mesh material={fabricMat('#efe9dc', 'linen')} position={[0, 0.465, -0.45]}><boxGeometry args={[0.92, 0.03, 0.9]} /></mesh>
    {/* blanket with folded top edge + end stripe */}
    <mesh castShadow material={blanketM} position={[0, 0.47, 0.22]}><boxGeometry args={[0.94, 0.08, 1.32]} /></mesh>
    <mesh material={fabricMat(shade(P.blanket ?? '#5b7fb5', 0.1))} position={[0, 0.5, -0.4]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.94, 0.05, 0.22]} /></mesh>
    <mesh material={fabricMat(shade(P.blanket ?? '#5b7fb5', -0.18))} position={[0, 0.485, 0.82]}><boxGeometry args={[0.94, 0.045, 0.07]} /></mesh>
    {/* pillows */}
    {[-0.22, 0.22].map((x) => (<mesh key={x} castShadow material={sheet} position={[x, 0.5, -0.68]} rotation={[-0.35, 0, 0]} scale={[1, 0.45, 1]}>
      <sphereGeometry args={[0.26, 14, 10]} /></mesh>))}
    {/* headboard: posts, rails, slats, finials */}
    {[-0.46, 0.46].map((x) => (<React.Fragment key={x}>
      <mesh castShadow material={wm} position={[x, 0.62, -0.94]}><boxGeometry args={[0.07, 1.05, 0.07]} /></mesh>
      <mesh castShadow material={wm} position={[x, 1.2, -0.94]}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
    </React.Fragment>))}
    <mesh castShadow material={wm} position={[0, 1.08, -0.94]}><boxGeometry args={[0.92, 0.12, 0.05]} /></mesh>
    <mesh castShadow material={wm} position={[0, 0.45, -0.94]}><boxGeometry args={[0.92, 0.1, 0.05]} /></mesh>
    {[-0.3, -0.15, 0, 0.15, 0.3].map((x) => <mesh key={x} material={wm} position={[x, 0.76, -0.94]}><boxGeometry args={[0.05, 0.5, 0.04]} /></mesh>)}
    {/* footboard */}
    <mesh castShadow material={wm} position={[0, 0.42, 0.94]}><boxGeometry args={[0.98, 0.35, 0.06]} /></mesh>
  </group>);
};

/** Two-seat sofa: upholstered base/back/arms, separate seat + back cushions with piping, throw pillows, wooden feet. */
export const Sofa: React.FC<PropP> = (P) => {
  const c = P.color ?? '#b0563a';
  const body = fabricMat(c, 'velvet');
  const cush = fabricMat(shade(c, 0.06), 'velvet');
  const dark = fabricMat(shade(c, -0.14), 'velvet');
  return (<group {...at(P)}>
    <mesh castShadow receiveShadow material={body} position={[0, 0.34, 0]}><boxGeometry args={[1.62, 0.36, 0.78]} /></mesh>
    <mesh castShadow material={body} position={[0, 0.74, -0.31]} rotation={[-0.1, 0, 0]}><boxGeometry args={[1.62, 0.66, 0.2]} /></mesh>
    {[-0.74, 0.74].map((x) => <mesh key={x} castShadow material={body} position={[x, 0.57, 0]}><boxGeometry args={[0.18, 0.52, 0.78]} /></mesh>)}
    {[-0.39, 0.39].map((x) => (<React.Fragment key={x}>
      <mesh castShadow material={cush} position={[x, 0.54, 0.06]}><boxGeometry args={[0.7, 0.15, 0.56]} /></mesh>
      <mesh material={dark} position={[x, 0.615, 0.06]}><boxGeometry args={[0.72, 0.015, 0.58]} /></mesh>
      <mesh castShadow material={cush} position={[x, 0.8, -0.2]} rotation={[-0.16, 0, 0]}><boxGeometry args={[0.7, 0.44, 0.15]} /></mesh>
    </React.Fragment>))}
    {/* throw pillows */}
    <mesh castShadow material={fabricMat('#e8dcc4', 'linen')} position={[-0.55, 0.72, -0.08]} rotation={[-0.2, 0.2, 0.15]} scale={[1, 1, 0.45]}><boxGeometry args={[0.34, 0.34, 0.14]} /></mesh>
    <mesh castShadow material={fabricMat('#3f6b7a', 'linen')} position={[0.56, 0.72, -0.08]} rotation={[-0.2, -0.15, -0.12]} scale={[1, 1, 0.45]}><boxGeometry args={[0.34, 0.34, 0.14]} /></mesh>
    {([[-0.72, -0.3], [0.72, -0.3], [-0.72, 0.3], [0.72, 0.3]] as const).map(([x, z]) => (
      <mesh key={`${x}${z}`} castShadow material={woodMat('#5d4028', 'walnut')} position={[x, 0.09, z]}><cylinderGeometry args={[0.03, 0.045, 0.18, 8]} /></mesh>))}
  </group>);
};

/** Floor lamp: weighted base, brushed pole with switch, fabric shade (double-sided), warm bulb glow. */
export const FloorLamp: React.FC<PropP & {lit?: number}> = (P) => {
  const lit = P.lit ?? 0.4;
  const shadeM = new THREE.MeshStandardMaterial({color: '#f2e4c4', roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffcf8a', emissiveIntensity: lit * 0.55});
  return (<group {...at(P)}>
    <mesh castShadow material={metalMat('#2e3336', 0.45)} position={[0, 0.025, 0]}><cylinderGeometry args={[0.15, 0.17, 0.05, 16]} /></mesh>
    <mesh castShadow material={metalMat('#3a4148', 0.35)} position={[0, 0.78, 0]}><cylinderGeometry args={[0.021, 0.021, 1.5, 10]} /></mesh>
    <mesh position={[0.045, 0.95, 0]} material={metalMat('#c9a24a', 0.3)}><sphereGeometry args={[0.022, 8, 6]} /></mesh>
    <mesh material={shadeM} position={[0, 1.58, 0]}><cylinderGeometry args={[0.14, 0.2, 0.26, 18, 1, true]} /></mesh>
    <mesh position={[0, 1.45, 0]} material={glowMat('#ffe9bb', lit * 1.6)}><sphereGeometry args={[0.045, 10, 8]} /></mesh>
    <mesh position={[0, 1.715, 0]} material={metalMat('#3a4148', 0.35)}><torusGeometry args={[0.05, 0.008, 6, 14]} /></mesh>
  </group>);
};

export const FURNITURE_PROPS = ['Chair', 'Table', 'Bookshelf', 'Desk', 'Bed', 'Sofa', 'FloorLamp'];
