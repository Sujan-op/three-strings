// ============================================================================
// Reused architectural + street-furniture components for the library.
// All pieces sit on the local ground plane (y=0 base, +z toward street/room)
// unless noted. Dimensions are in character-scale units (kid ~ 5.3 tall).
// Import from here instead of re-inventing window/door geometry per building.
// ============================================================================
import * as THREE from 'three';
import {paintMat, glassMat, woodMat, stoneMat, brickMat, concreteMat, asphaltMat, grassMat, stdMat, metalMat, paintedMetalMat, glowMat, rep} from './materials';

export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
function M(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; return m;
}
const WIN_W = 1.15, WIN_H = 1.55;

/** framed window with glass pane, muntins and sill. Origin at sill base centre. */
export function WindowUnit({w = WIN_W, h = WIN_H, frame = '#f2ead8', trim}: {w?: number; h?: number; frame?: string; trim?: string}) {
  const g = new THREE.Group();
  const fm = paintMat(frame), tm = trim ? paintMat(trim) : fm;
  g.add(M(box(w + 0.16, 0.12, 0.14), tm, 0, -0.04, 0.02));                       // sill
  g.add(M(box(w + 0.18, 0.1, 0.12), tm, 0, h + 0.03, 0.02));                     // lintel header
  g.add(M(box(0.1, h, 0.12), fm, -w / 2 - 0.02, h / 2, 0.02));
  g.add(M(box(0.1, h, 0.12), fm, w / 2 + 0.02, h / 2, 0.02));
  g.add(M(box(w, 0.1, 0.12), fm, 0, h - 0.02, 0.02));
  const glass = M(box(w - 0.06, h - 0.1, 0.04), glassMat('#9fc8d8', 0.28), 0, h / 2, 0.01); glass.castShadow = false; g.add(glass);
  g.add(M(box(0.05, h - 0.08, 0.06), fm, 0, h / 2, 0.05));                       // muntins
  g.add(M(box(w - 0.08, 0.05, 0.06), fm, 0, h / 2, 0.05));
  // shutters (flat louvred panels either side)
  for (const sx of [-1, 1]) {
    const sh = M(box(0.34, h - 0.1, 0.05), paintMat(shadeTo(frame, -0.35)), sx * (w / 2 + 0.26), h / 2, 0.05);
    g.add(sh);
    for (let i = 0; i < 6; i++) g.add(M(box(0.28, 0.045, 0.02), stdMat(shadeTo(frame, -0.5), 0.8), sx * (w / 2 + 0.26), 0.18 + i * (h - 0.3) / 6, 0.085));
  }
  return g;
}
function shadeTo(hex: string, k: number): string {
  const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return '#' + c.getHexString();
}

/** panelled door with frame, knob, hinges. Origin at threshold centre. */
export function DoorUnit({w = 1.15, h = 2.5, color = '#7a4a28', knob = '#c9a24a'}: {w?: number; h?: number; color?: string; knob?: string}) {
  const g = new THREE.Group();
  const dm = woodMat(color, 'walnut');
  g.add(M(box(w + 0.2, 0.1, 0.16), stoneMat('#a39a8a'), 0, h + 0.02, 0.03));     // lintel stone
  g.add(M(box(0.12, h, 0.14), paintMat('#efe6d4'), -w / 2 - 0.04, h / 2, 0.03));
  g.add(M(box(0.12, h, 0.14), paintMat('#efe6d4'), w / 2 + 0.04, h / 2, 0.03));
  const door = M(box(w, h, 0.09), dm, 0, h / 2, 0.05); g.add(door);
  for (const py of [0.32, 0.62]) for (const px of [-1, 1])   // raised panels
    g.add(M(box(w * 0.36, h * 0.24, 0.03), woodMat(shadeTo(color, 0.05), 'walnut'), px * w * 0.24, h * py + 0.1, 0.11));
  const kb = M(new THREE.SphereGeometry(0.07, 12, 10), metalMat(knob, 0.3), w / 2 - 0.16, h * 0.46, 0.16); g.add(kb);
  g.add(M(box(0.1, 0.16, 0.04), metalMat('#8a8f96', 0.4), -w / 2 + 0.02, h * 0.78, 0.1));   // hinges
  g.add(M(box(0.1, 0.16, 0.04), metalMat('#8a8f96', 0.4), -w / 2 + 0.02, h * 0.24, 0.1));
  g.add(M(box(w + 0.3, 0.12, 0.5), stoneMat('#9a9284'), 0, 0.06, 0.28));          // doorstep
  return g;
}

/** gabled roof prism (ridge along x). w/h/d = overall; sits with eaves at y=0. */
export function GableRoof({w, h, d, color = '#8a4a3a'}: {w: number; h: number; d: number; color?: string}) {
  const g = new THREE.Group();
  const rm = paintMat(color);
  const over = 0.35, slope = Math.hypot(d / 2 + over, h);
  const ang = Math.atan2(h, d / 2 + over);
  for (const sx of [-1, 1]) {
    const p = M(box(w + over * 2, 0.1, slope + 0.1), rm, 0, h / 2, sx * (d / 4 + over / 2), sx * ang, 0, 0);
    g.add(p);
  }
  g.add(M(box(w + over * 2 + 0.06, 0.16, 0.3), paintMat(shadeTo(color, -0.18)), 0, h + 0.02, 0));   // ridge cap
  // gable triangles (front/back ends)
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2, 0); shape.lineTo(d / 2, 0); shape.lineTo(0, h); shape.closePath();
  const tg = new THREE.ExtrudeGeometry(shape, {depth: 0.08, bevelEnabled: false});
  for (const sx of [-1, 1]) g.add(M(tg, paintMat('#e8dcc4'), sx * (w / 2 - 0.04), 0, 0, 0, Math.PI / 2, 0));
  return g;
}

/** hip roof (four sloped slabs), eaves at y=0 */
export function HipRoof({w, h, d, color = '#5a5e66'}: {w: number; h: number; d: number; color?: string}) {
  const g = new THREE.Group(); const rm = paintMat(color);
  const halfW = w / 2 + 0.3, halfD = d / 2 + 0.3;
  for (const sz of [-1, 1]) g.add(M(box(w + 0.6, 0.1, Math.hypot(halfD, h) + 0.1), rm, 0, h / 2, sz * halfD / 2, sz * Math.atan2(h, halfD), 0, 0));
  for (const sx of [-1, 1]) g.add(M(box(Math.hypot(halfW, h) + 0.1, 0.1, d + 0.2), rm, sx * halfW / 2, h / 2, 0, 0, 0, -sx * Math.atan2(h, halfW)));
  g.add(M(box(1.4, 0.14, 1.4), paintMat(shadeTo(color, -0.16)), 0, h + 0.04, 0));
  return g;
}

/** balcony: slab + railing balusters + door behind. Base at floor level. */
export function Balcony({w = 3.2, color = '#8a7a5c'}: {w?: number; color?: string}) {
  const g = new THREE.Group();
  g.add(M(box(w, 0.16, 1.15), concreteMat('#b5b0a4'), 0, -0.08, 0.55));
  const rail = metalMat('#3c4148', 0.5);
  for (let i = 0; i <= 10; i++) g.add(M(box(0.045, 0.95, 0.045), rail, -w / 2 + (i / 10) * w, 0.48, 1.08));
  g.add(M(box(w + 0.08, 0.07, 0.09), woodMat('#7a5230', 'walnut'), 0, 0.98, 1.08));
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) g.add(M(box(0.045, 0.95, 0.045), rail, sx * w / 2, 0.48, 0.28 + i * 0.4));
    g.add(M(box(0.08, 0.07, 1.1), woodMat('#7a5230', 'walnut'), sx * w / 2, 0.98, 0.58));
  }
  // corbels under slab
  for (const sx of [-0.35, 0, 0.35]) g.add(M(box(0.16, 0.3, 0.7), stoneMat('#9a9284'), sx * w, -0.3, 0.35, 0.5));
  return g;
}

/** striped shop awning with scalloped valance. Attaches at wall, extends +z. */
export function Awning({w = 3.4, a = '#b03a2e', b = '#f4ead6', tilt = 0.42}: {w?: number; a?: string; b?: string; tilt?: number}) {
  const g = new THREE.Group();
  const depth = 1.5;
  const top = M(box(w, 0.06, depth), paintMat(a), 0, 0, depth / 2, tilt);
  g.add(top);
  // alternating stripe slats following the slope
  const n = 9, sw = w / n;
  for (let i = 0; i < n; i += 2) {
    const s = M(box(sw - 0.02, 0.075, depth), paintMat(b), -w / 2 + sw * (i + 0.5), 0.012, depth / 2, tilt);
    g.add(s);
  }
  const vy = Math.sin(tilt) * depth * 0.5, vz = Math.cos(tilt) * depth;
  // scalloped front valance: series of half-discs
  for (let i = 0; i < n; i++) {
    const sc = M(new THREE.CylinderGeometry(sw / 2, sw / 2, 0.04, 12, 1, false, 0, Math.PI), paintMat(i % 2 ? b : a),
      -w / 2 + sw * (i + 0.5), -vy - 0.02, vz + 0.02, Math.PI / 2, 0, 0);
    sc.rotation.set(0, 0, 0); sc.rotation.x = Math.PI / 2; sc.rotation.z = Math.PI;
    g.add(sc);
  }
  g.add(M(box(w, 0.18, 0.04), paintMat(b), 0, -vy - 0.1, vz + 0.02));
  return g;
}

/** picket fence run (length along x) */
export function PicketFence({len = 6, color = '#f0e8d8'}: {len?: number; color?: string}) {
  const g = new THREE.Group(); const fm = paintMat(color);
  const n = Math.max(3, Math.round(len / 0.34));
  for (let i = 0; i < n; i++) {
    const x = -len / 2 + (i / (n - 1)) * len;
    g.add(M(box(0.13, 1.15, 0.05), fm, x, 0.58, 0));
    g.add(M(new THREE.ConeGeometry(0.1, 0.16, 4), fm, x, 1.22, 0, 0, Math.PI / 4));
  }
  g.add(M(box(len, 0.1, 0.04), fm, 0, 0.38, -0.05));
  g.add(M(box(len, 0.1, 0.04), fm, 0, 0.88, -0.05));
  for (const sx of [-1, 1]) g.add(M(box(0.18, 1.35, 0.18), fm, sx * len / 2, 0.68, 0));
  return g;
}

/** stone wall run with capstones */
export function StoneWall({len = 6, h = 1.1}: {len?: number; h?: number}) {
  const g = new THREE.Group(); const sm = stoneMat('#8d8578');
  g.add(M(box(len, h, 0.35), sm, 0, h / 2, 0));
  const n = Math.round(len / 0.65);
  for (let i = 0; i < n; i++) g.add(M(box(len / n - 0.06, 0.12, 0.48), stoneMat('#9a9284'), -len / 2 + (i + 0.5) * len / n, h + 0.06, 0));
  return g;
}

/** sidewalk slab + curb + road lane with markings. Road runs along x. */
export function SidewalkCurb({len = 24}: {len?: number}) {
  const g = new THREE.Group();
  const conc = concreteMat('#b8b3a6');
  g.add(M(box(len, 0.18, 2.6), conc, 0, 0.09, -1.3));
  // pavement joints
  const jm = stdMat('#8f8a7c', 0.95);
  for (let i = 0; i < 9; i++) g.add(M(box(0.04, 0.02, 2.6), jm, -len / 2 + (i + 1) * len / 9, 0.19, -1.3));
  g.add(M(box(len, 0.22, 0.42), concreteMat('#a8a294'), 0, 0.11, 0.21));            // curb
  const road = M(box(len, 0.06, 5.2), rep(asphaltMat(), 6, 1), 0, 0.03, 0.42 + 2.6); road.castShadow = false; g.add(road);
  const paint = stdMat('#e8e2cc', 0.6);
  for (let i = 0; i < 7; i++) g.add(M(box(1.7, 0.015, 0.16), paint, -len / 2 + (i + 0.5) * len / 7, 0.07, 0.42 + 2.6));   // center dashes
  // storm drain grate at curb
  const dr = metalMat('#3c4148', 0.6);
  for (let i = 0; i < 5; i++) g.add(M(box(0.07, 0.03, 0.34), dr, -len * 0.22 + i * 0.16, 0.23, 0.21));
  g.add(M(box(0.8, 0.03, 0.4), dr, -len * 0.22, 0.215, 0.21));
  return g;
}

/** park bench with slats + cast-iron sides */
export function BenchUnit({color = '#8a5a33'}: {color?: string}) {
  const g = new THREE.Group();
  const wm = woodMat(color, 'oak'), im = metalMat('#2e3a30', 0.55);
  for (const sx of [-0.85, 0.85]) {
    g.add(M(box(0.1, 0.62, 0.12), im, sx, 0.32, 0.26));
    g.add(M(box(0.1, 1.0, 0.12), im, sx, 0.5, -0.3, -0.18));
    g.add(M(box(0.12, 0.5, 0.12), im, sx, 0.62, -0.05));
    g.add(M(box(0.14, 0.05, 0.7), wm, sx, 0.86, -0.05));   // armrest
  }
  for (let i = 0; i < 3; i++) g.add(M(box(1.9, 0.05, 0.16), wm, 0, 0.62, 0.28 - i * 0.2));
  for (let i = 0; i < 3; i++) g.add(M(box(1.9, 0.14, 0.045), wm, 0, 0.98 + i * 0.22, -0.34 - i * 0.03, -0.18));
  return g;
}

/** street lamp: fluted pole, lantern head (lit or dark) */
export function StreetLamp({lit = false, color = '#33413a'}: {lit?: boolean; color?: string}) {
  const g = new THREE.Group(); const im = paintedMetalMat(color);
  g.add(M(new THREE.CylinderGeometry(0.22, 0.3, 0.5, 10), im, 0, 0.25, 0));
  g.add(M(new THREE.CylinderGeometry(0.055, 0.085, 3.4, 10), im, 0, 2.1, 0));
  g.add(M(new THREE.CylinderGeometry(0.14, 0.1, 0.18, 10), im, 0, 3.85, 0));
  const lampM = lit ? glowMat('#ffd9a0', 1.8) : glassMat('#cfe0e2', 0.35);
  const bulb = M(new THREE.SphereGeometry(0.17, 14, 10), lampM, 0, 4.02, 0); bulb.castShadow = false; g.add(bulb);
  g.add(M(new THREE.ConeGeometry(0.3, 0.22, 10), im, 0, 4.24, 0));
  g.add(M(new THREE.SphereGeometry(0.05, 8, 6), im, 0, 4.38, 0));
  return g;
}

/** chimney with pots */
export function Chimney({h = 1.4, color = '#9a5a44'}: {h?: number; color?: string}) {
  const g = new THREE.Group(); const bm = brickMat(color);
  g.add(M(box(0.62, h, 0.62), bm, 0, h / 2, 0));
  g.add(M(box(0.78, 0.14, 0.78), stoneMat('#9a9284'), 0, h + 0.05, 0));
  for (const [x, z] of [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]] as const)
    g.add(M(new THREE.CylinderGeometry(0.1, 0.13, 0.42, 10), stdMat('#b08a6a', 0.9), x, h + 0.3, z));
  return g;
}

/** grass verge strip with curb stones (behind sidewalk) */
export function GrassVerge({len = 24, depth = 2.2}: {len?: number; depth?: number}) {
  const g = new THREE.Group();
  const gr = M(box(len, 0.1, depth), rep(grassMat(), len / 4, 1), 0, 0.05, -depth / 2); gr.castShadow = false; g.add(gr);
  return g;
}

