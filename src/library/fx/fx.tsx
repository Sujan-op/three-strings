// Library FX: deterministic (seeded, time-sampled) environmental + impact effects,
// built as plain three.js/R3F components — no external textures. `t` is seconds;
// every effect is a pure function of (seed, t) so preview sheets and renders are
// reproducible frame-for-frame. Pair 2–3 per shot (03_LIGHTING_AND_FX rule).
import React, {useMemo} from 'react';
import * as THREE from 'three';

type V3 = [number, number, number];
/** mulberry32 seeded rng — same sequence on every render/machine */
const rng = (seed: number) => { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const glowTexture = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
let _glow: THREE.Texture | null = null;
const glowTex = () => (_glow ??= glowTexture());

const makePoints = (n: number, color: string, size: number, opacity: number) => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const mat = new THREE.PointsMaterial({color, size, transparent: true, opacity, depthWrite: false, sizeAttenuation: true, map: glowTex()});
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; return pts;
};
const setPos = (pts: THREE.Points, i: number, x: number, y: number, z: number) => {
  const a = pts.geometry.attributes.position as THREE.BufferAttribute; a.setXYZ(i, x, y, z); a.needsUpdate = true;
};

/** Low drifting ground mist: layered soft planes. */
export const GroundMist: React.FC<{p?: V3; width?: number; depth?: number; intensity?: number; color?: string; t?: number}> =
  ({p = [0, 0.18, 0], width = 9, depth = 7, intensity = 0.5, color = '#dfe9f2', t = 0}) => {
    const drift = Math.sin(t * 0.35) * 0.35;
    return (<group position={[p[0] + drift, p[1], p[2]]}>
      {[0, 0.16, 0.34].map((y, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, i * 0.6]} position={[Math.sin(t * 0.22 + i * 2) * 0.3, y, Math.cos(t * 0.18 + i) * 0.25]}>
          <planeGeometry args={[width * (1 - i * 0.18), depth * (1 - i * 0.15)]} />
          <meshBasicMaterial color={color} transparent opacity={intensity * (0.4 - i * 0.09)} depthWrite={false} map={glowTex()} />
        </mesh>))}
    </group>);
  };

/** Floating dust motes drifting in light. */
export const DustMotes: React.FC<{p?: V3; extent?: V3; count?: number; intensity?: number; color?: string; size?: number; t?: number; seed?: number}> =
  ({p = [0, 1.2, 0], extent = [5, 2.2, 5], count = 90, intensity = 0.75, color = '#ffe9bf', size = 0.035, t = 0, seed = 7}) => {
    const pts = useMemo(() => makePoints(count, color, size, intensity), [count, color, size, intensity]);
    const bases = useMemo(() => { const r = rng(seed); return Array.from({length: count}, () => ({x: (r() - 0.5) * extent[0], y: r() * extent[1], z: (r() - 0.5) * extent[2], ph: r() * 6.28, sp: 0.4 + r() * 0.7})); }, [count, extent, seed]);
    bases.forEach((b, i) => setPos(pts, i, b.x + Math.sin(t * b.sp + b.ph) * 0.25, b.y + Math.sin(t * b.sp * 0.7 + b.ph * 2) * 0.12, b.z + Math.cos(t * b.sp * 0.8 + b.ph) * 0.25));
    return <primitive object={pts} position={p} />;
  };

/** Rising embers / fireflies (warm points cycling upward). */
export const Embers: React.FC<{p?: V3; extent?: V3; count?: number; intensity?: number; color?: string; size?: number; t?: number; seed?: number}> =
  ({p = [0, 0.2, 0], extent = [3.5, 2.6, 3.5], count = 55, intensity = 0.9, color = '#ff9a3c', size = 0.05, t = 0, seed = 11}) => {
    const pts = useMemo(() => makePoints(count, color, size, intensity), [count, color, intensity, size]);
    const bases = useMemo(() => { const r = rng(seed); return Array.from({length: count}, () => ({x: (r() - 0.5) * extent[0], z: (r() - 0.5) * extent[2], ph: r(), sp: 0.12 + r() * 0.16})); }, [count, extent, seed]);
    bases.forEach((b, i) => { const yy = ((b.ph + t * b.sp) % 1) * extent[1]; setPos(pts, i, b.x + Math.sin(t * 1.3 + i) * 0.12, yy, b.z); });
    return <primitive object={pts} position={p} />;
  };

/** Falling leaves (autumn), deterministic cycle. */
export const FallingLeaves: React.FC<{p?: V3; extent?: V3; count?: number; t?: number; seed?: number; colors?: string[]}> =
  ({p = [0, 0, 0], extent = [6, 4.5, 6], count = 42, t = 0, seed = 5, colors = ['#d97c2e', '#b84a26', '#e8b84a', '#c95d3a']}) => {
    const mesh = useMemo(() => {
      const g = new THREE.PlaneGeometry(0.16, 0.11);
      const m = new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.9});
      const im = new THREE.InstancedMesh(g, m, count);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false;
      const r = rng(seed), col = new THREE.Color();
      for (let i = 0; i < count; i++) { col.set(colors[i % colors.length]); im.setColorAt(i, col); }
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      return im;
    }, [count, seed, colors]);
    const bases = useMemo(() => { const r = rng(seed + 99); return Array.from({length: count}, () => ({x: (r() - 0.5) * extent[0], z: (r() - 0.5) * extent[2], ph: r(), sp: 0.07 + r() * 0.07, rot: r() * 6.28})); }, [count, extent, seed]);
    const M = useMemo(() => new THREE.Matrix4(), []), Q = useMemo(() => new THREE.Quaternion(), []), E = useMemo(() => new THREE.Euler(), []), S = useMemo(() => new THREE.Vector3(1, 1, 1), []), Pv = useMemo(() => new THREE.Vector3(), []);
    bases.forEach((b, i) => {
      const yy = extent[1] - ((b.ph + t * b.sp) % 1) * extent[1];
      Pv.set(b.x + Math.sin(t * 0.9 + b.rot) * 0.35, yy, b.z + Math.cos(t * 0.7 + b.rot) * 0.2);
      E.set(t * 1.7 + b.rot, b.rot + t * 0.9, Math.sin(t + b.rot) * 0.7); Q.setFromEuler(E);
      M.compose(Pv, Q, S); mesh.setMatrixAt(i, M);
    });
    mesh.instanceMatrix.needsUpdate = true;
    return <primitive object={mesh} position={p} />;
  };

/** Volumetric-feeling god-ray shafts: additive translucent cones tilted with the sun. */
export const GodRays: React.FC<{p?: V3; intensity?: number; color?: string; shafts?: number; height?: number; seed?: number}> =
  ({p = [0, 3.2, -2], intensity = 0.16, color = '#ffdf9e', shafts = 4, height = 6, seed = 3}) => {
    const defs = useMemo(() => { const r = rng(seed); return Array.from({length: shafts}, (_, i) => ({x: (i - (shafts - 1) / 2) * 1.5 + (r() - 0.5), z: (r() - 0.5) * 2, rad: 0.5 + r() * 0.55, tilt: 0.32 + (r() - 0.5) * 0.12, o: 0.7 + r() * 0.5})); }, [shafts, seed]);
    return (<group position={p}>
      {defs.map((d, i) => (
        <mesh key={i} position={[d.x, 0, d.z]} rotation={[0, 0, d.tilt]}>
          <coneGeometry args={[d.rad, height, 12, 1, true]} />
          <meshBasicMaterial color={color} transparent opacity={intensity * d.o} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} fog={false} />
        </mesh>))}
    </group>);
  };

/** Diagonal rain streaks (line segments cycling downward). */
export const RainStreaks: React.FC<{p?: V3; extent?: V3; count?: number; intensity?: number; t?: number; seed?: number}> =
  ({p = [0, 0, 0], extent = [8, 5, 8], count = 260, intensity = 0.4, t = 0, seed = 13}) => {
    const lines = useMemo(() => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 6), 3));
      const mat = new THREE.LineBasicMaterial({color: '#bcd6f5', transparent: true, opacity: intensity});
      const l = new THREE.LineSegments(geo, mat); l.frustumCulled = false; return l;
    }, [count, intensity]);
    const bases = useMemo(() => { const r = rng(seed); return Array.from({length: count}, () => ({x: (r() - 0.5) * extent[0], y: r(), z: (r() - 0.5) * extent[2], sp: 1.4 + r() * 0.7})); }, [count, extent, seed]);
    const a = lines.geometry.attributes.position as THREE.BufferAttribute;
    bases.forEach((b, i) => {
      const yy = extent[1] - ((b.y + t * b.sp) % 1) * extent[1];
      a.setXYZ(i * 2, b.x, yy, b.z); a.setXYZ(i * 2 + 1, b.x - 0.06, yy - 0.32, b.z);
    });
    a.needsUpdate = true;
    return <primitive object={lines} position={p} />;
  };

/** Gentle snowfall (points cycling down with sway). */
export const Snowfall: React.FC<{p?: V3; extent?: V3; count?: number; intensity?: number; size?: number; t?: number; seed?: number}> =
  ({p = [0, 0, 0], extent = [7, 5, 7], count = 220, intensity = 0.9, size = 0.055, t = 0, seed = 17}) => {
    const pts = useMemo(() => makePoints(count, '#ffffff', size, intensity), [count, intensity, size]);
    const bases = useMemo(() => { const r = rng(seed); return Array.from({length: count}, () => ({x: (r() - 0.5) * extent[0], y: r(), z: (r() - 0.5) * extent[2], ph: r() * 6.28, sp: 0.05 + r() * 0.05})); }, [count, extent, seed]);
    bases.forEach((b, i) => { const yy = extent[1] - ((b.y + t * b.sp) % 1) * extent[1]; setPos(pts, i, b.x + Math.sin(t * 0.7 + b.ph) * 0.3, yy, b.z); });
    return <primitive object={pts} position={p} />;
  };

const segMesh = (a: V3, b: V3, r: number, color: string, opacity: number) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5),
    new THREE.MeshBasicMaterial({color, transparent: true, opacity, fog: false}));
  m.position.copy(A).lerp(B, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
};

/** Jagged lightning bolt (main channel + one branch), flickers with t. */
export const LightningBolt: React.FC<{p?: V3; height?: number; intensity?: number; color?: string; t?: number; seed?: number}> =
  ({p = [0, 4.5, -6], height = 5, intensity = 1, color = '#eaf4ff', t = 0, seed = 19}) => {
    const grp = useMemo(() => {
      const r = rng(seed), g = new THREE.Group();
      const pts: V3[] = []; let x = 0;
      for (let i = 0; i <= 7; i++) { pts.push([x, height / 2 - (i / 7) * height, (r() - 0.5) * 0.7]); x += (r() - 0.5) * 1.1; }
      for (let i = 0; i < pts.length - 1; i++) g.add(segMesh(pts[i], pts[i + 1], 0.045, color, 0.95 * intensity));
      const bp = pts[3]; let bx = bp[0], by = bp[1];
      for (let i = 0; i < 3; i++) { const nx = bx + 0.5 + (r() - 0.5) * 0.5, ny = by - height * 0.14; g.add(segMesh([bx, by, bp[2]], [nx, ny, bp[2]], 0.022, color, 0.7 * intensity)); bx = nx; by = ny; }
      return g;
    }, [height, intensity, color, seed]);
    const cyc = (t * 0.9) % 1;
    const flick = cyc < 0.08 ? 1 : cyc < 0.12 ? 0.25 : cyc < 0.2 ? 0.8 : 0.06;
    grp.traverse((o) => { const mm = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (mm) mm.opacity = Math.min(1, mm.opacity * flick + 0.02); });
    return <primitive object={grp} position={p} />;
  };

/** Expanding shockwave ring (+ dust ring) — bell/impact beats. */
export const ShockwaveRing: React.FC<{p?: V3; t?: number; duration?: number; intensity?: number; color?: string; maxRadius?: number}> =
  ({p = [0, 0.08, 0], t = 0, duration = 1.6, intensity = 0.85, color = '#ffe2a8', maxRadius = 4.5}) => {
    const ph = ((t % duration) + duration) % duration / duration;
    const ease = 1 - Math.pow(1 - ph, 3);
    return (<group position={p}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[0.4 + ease * maxRadius, 0.4 + ease * maxRadius, 1]}>
        <torusGeometry args={[1, 0.035, 8, 48]} />
        <meshBasicMaterial color={color} transparent opacity={(1 - ph) * intensity} depthWrite={false} fog={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[0.3 + ease * maxRadius * 0.8, 0.3 + ease * maxRadius * 0.8, 1]} position={[0, -0.02, 0]}>
        <torusGeometry args={[1, 0.07, 8, 48]} />
        <meshBasicMaterial color="#c9b18a" transparent opacity={(1 - ph) * intensity * 0.35} depthWrite={false} />
      </mesh>
    </group>);
  };

/** Anime speed lines radiating in a facing plane (place just in front of camera/subject). */
export const SpeedLines: React.FC<{p?: V3; intensity?: number; color?: string; radius?: number; count?: number; t?: number}> =
  ({p = [0, 1.1, 1.2], intensity = 0.5, color = '#ffffff', radius = 1.4, count = 26, t = 0}) => {
    const defs = useMemo(() => { const r = rng(23); return Array.from({length: count}, (_, i) => { const a = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.15; return {a, len: 0.5 + r() * 0.9, off: 0.55 + r() * 0.5}; }); }, [count]);
    return (<group position={p} rotation={[0, 0, t * 0.15]}>
      {defs.map((d, i) => (
        <mesh key={i} position={[Math.cos(d.a) * (radius * d.off + d.len / 2), Math.sin(d.a) * (radius * d.off + d.len / 2), 0]} rotation={[0, 0, d.a]}>
          <boxGeometry args={[d.len, 0.025, 0.01]} />
          <meshBasicMaterial color={color} transparent opacity={intensity} depthWrite={false} fog={false} />
        </mesh>))}
    </group>);
  };

/** Comic impact burst: bright core + radial spikes. */
export const ImpactBurst: React.FC<{p?: V3; scale?: number; intensity?: number; t?: number}> =
  ({p = [0, 1.2, 0], scale = 1, intensity = 1, t = 0}) => {
    const pop = 0.85 + 0.15 * Math.sin(t * 14);
    return (<group position={p} scale={scale * pop}>
      <mesh><sphereGeometry args={[0.22, 16, 12]} />
        <meshBasicMaterial color="#fff6cf" transparent opacity={intensity} fog={false} /></mesh>
      {Array.from({length: 10}, (_, i) => { const a = (i / 10) * Math.PI * 2; return (
        <mesh key={i} position={[Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0]} rotation={[0, 0, a - Math.PI / 2]}>
          <coneGeometry args={[0.09, 0.42, 6]} />
          <meshBasicMaterial color="#ffd84d" transparent opacity={intensity * 0.95} fog={false} />
        </mesh>); })}
    </group>);
  };

/** Golden spark burst radiating from a point (shatter/prop-break beats). */
export const SparkBurst: React.FC<{p?: V3; count?: number; intensity?: number; size?: number; t?: number; duration?: number; seed?: number}> =
  ({p = [0, 1, 0], count = 70, intensity = 0.95, size = 0.06, t = 0, duration = 1.2, seed = 29}) => {
    const pts = useMemo(() => makePoints(count, '#ffc44d', size, intensity), [count, intensity, size]);
    const dirs = useMemo(() => { const r = rng(seed); return Array.from({length: count}, () => { const th = r() * 6.28, ph = Math.acos(2 * r() - 1); const sp = 0.7 + r() * 1.6; return {x: Math.sin(ph) * Math.cos(th) * sp, y: Math.abs(Math.cos(ph)) * sp + 0.35, z: Math.sin(ph) * Math.sin(th) * sp}; }); }, [count, seed]);
    const age = ((t % duration) + duration) % duration;
    const k = age / duration;
    dirs.forEach((d, i) => setPos(pts, i, d.x * k * 1.4, d.y * k * 1.4 - 1.1 * k * k, d.z * k * 1.4));
    (pts.material as THREE.PointsMaterial).opacity = intensity * (1 - k);
    return <primitive object={pts} position={p} />;
  };

export const FX_LIST: {name: string; description: string}[] = [
  {name: 'GroundMist', description: 'layered low mist planes drifting sideways'},
  {name: 'DustMotes', description: 'golden dust points floating in light shafts'},
  {name: 'FallingLeaves', description: 'autumn leaves cycling down with sway + spin'},
  {name: 'GodRays', description: 'additive volumetric-feel sun shafts (tilted cones)'},
  {name: 'RainStreaks', description: 'diagonal rain line segments cycling down'},
  {name: 'Snowfall', description: 'soft snow points with sway'},
  {name: 'Embers', description: 'rising orange embers/fireflies'},
  {name: 'LightningBolt', description: 'jagged bolt + branch, 1s flicker cycle'},
  {name: 'ShockwaveRing', description: 'expanding ring + dust ring on impact beats'},
  {name: 'SpeedLines', description: 'radial anime speed lines in a facing plane'},
  {name: 'ImpactBurst', description: 'comic starburst core + spikes'},
  {name: 'SparkBurst', description: 'golden sparks radiating with gravity falloff'},
];
