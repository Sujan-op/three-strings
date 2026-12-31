// ============================================================================
// Library-wide materials: procedural PBR canvas textures (matlib + houseMats)
// with a small known-good API. Every texture is generated once (cached) and
// tints are derived by CLONING an existing PBR set with a fresh strength
// (clonePBR), never by adding a material-level colour tint, which would
// mute the map. Falls back to flat colour when a canvas backend is missing
// (non-DOM bundling still resolves; SSR-style guard mirrors matlib.cv()).
// ============================================================================
import * as THREE from 'three';
import {pbr, clonePBR, layers, blotch, specks, shade, R, seedOf} from '../engine/kits/suburb/matlib';
import {woodGrain, paintTex, fabricTex, brushedTex, leatherTex, boxUV} from '../engine/kits/suburb/houseMats';
import {gray} from '../engine/kits/suburb/matlib';

export {shade, seedOf, boxUV};

/** simple standard material (flat colour) — the std() replacement for upgraded props */
export function stdMat(color: string, rough = 0.85, metal = 0): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal});
}

/** transparent double-sided tinted glass */
export function glassMat(color = '#bfe0ea', opacity = 0.32): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({color, transparent: true, opacity, roughness: 0.12, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false});
}

/** emissive lamp / neon material */
export function glowMat(color: string, intensity = 1.6): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({color, emissive: color, emissiveIntensity: intensity, roughness: 0.4});
}

const cache = new Map<string, THREE.MeshStandardMaterial>();
function from(p: ReturnType<typeof pbr>, metal = 0): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({map: p.map, normalMap: p.normalMap, roughnessMap: p.roughnessMap, roughness: 1, metalness: metal});
}
/** houseMats painters return the albedo texture with normal/roughness stashed in userData.pbr */
function fromTex(t: THREE.Texture, metal = 0): THREE.MeshStandardMaterial {
  const pr = (t.userData as {pbr?: {n: THREE.Texture; r: THREE.Texture}}).pbr;
  return new THREE.MeshStandardMaterial({map: t, normalMap: pr?.n, roughnessMap: pr?.r, roughness: 1, metalness: metal});
}
function memo(key: string, make: () => THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  const hit = cache.get(key); if (hit) return hit;
  const m = make(); cache.set(key, m); return m;
}

/** tinted clone of a base PBR set (colour layer replaced, normal/rough shared) */
function tinted(base: ReturnType<typeof pbr>, tint: string, key: string): THREE.MeshStandardMaterial {
  return memo(key, () => {
    const L = layers(512, 512, 0.5, 0.8); L.g.fillStyle = tint; L.g.fillRect(0, 0, 512, 512);
    return from(clonePBR(base, L.c, 0, 0));
  });
}

/**
 * Wood with grain. Base tones: oak/walnut/pine/teak. Passing a darker/lighter
 * tone clones the same grain structure (clonePBR with shade offset baked into
 * the tint canvas) so the grain detail is shared.
 */
export function woodMat(tone = '#8a5b33', figure: 'oak' | 'walnut' | 'pine' | 'teak' = 'oak'): THREE.MeshStandardMaterial {
  return memo('wood' + tone + figure, () => fromTex(woodGrain(tone, figure)));
}

/** painted surface: satin paint with faint orange-peel (doors, siding, metal paint) */
export function paintMat(color: string): THREE.MeshStandardMaterial {
  return memo('paint' + color, () => fromTex(paintTex(color, 5)));
}

/** woven upholstery fabric */
export function fabricMat(color: string, kind: 'linen' | 'velvet' | 'boucle' = 'linen'): THREE.MeshStandardMaterial {
  return memo('fab' + color + kind, () => fromTex(fabricTex(color, kind)));
}

/** brushed metal (roughness ~0.45, metalness 0.9) */
export function metalMat(color = '#c9ced6', rough = 0.45): THREE.MeshStandardMaterial {
  return memo('metal' + color + rough, () => {
    const m = fromTex(brushedTex(color), 0.9); m.roughness = rough; return m;
  });
}

/** leather / vinyl */
export function leatherMat(color: string): THREE.MeshStandardMaterial {
  return memo('leather' + color, () => fromTex(leatherTex(color)));
}

/** rough stone blocks with mortar joints */
export function stoneMat(base = '#8d8578', seed = 17): THREE.MeshStandardMaterial {
  return memo('stone' + base + seed, () => {
    const L = layers(512, 512, 0.55, 0.9), {g, hg, rg} = L, r = R(seedOf('stone' + base + seed));
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    const rows = 5, rh = 512 / rows;
    for (let j = 0; j < rows; j++) {
      let x = -r() * 60;
      while (x < 512) {
        const w = 90 + r() * 110, tone = shade(base, (r() - 0.5) * 0.16);
        g.fillStyle = tone; g.fillRect(x + 3, j * rh + 3, w - 6, rh - 6);
        blotch(L, x + w / 2, j * rh + rh / 2, 70, `rgba(${r() > 0.5 ? '255,245,225' : '30,24,18'},${0.05 + r() * 0.06})`, null, null);
        x += w;
      }
    }
    g.fillStyle = 'rgba(40,34,26,0.75)'; for (let j = 0; j <= rows; j++) g.fillRect(0, j * rh - 2, 512, 4);
    hg.fillStyle = gray(0.3); for (let j = 0; j <= rows; j++) hg.fillRect(0, j * rh - 2, 512, 4);
    specks(L, 4000, r, 1.6, (q) => `rgba(${q() > 0.5 ? '255,250,240' : '20,16,10'},0.16)`, 0.3);
    for (let i = 0; i < 16; i++) blotch(L, r() * 512, r() * 512, 40 + r() * 80, 'rgba(60,70,40,0.10)', null, null);   // mossy patches
    return from(pbr(L, 1.2, 1, 1));
  });
}

/** running-bond brick wall */
export function brickMat(base = '#9a5a44', seed = 19): THREE.MeshStandardMaterial {
  return memo('brick' + base + seed, () => {
    const L = layers(512, 512, 0.55, 0.92), {g, hg, rg} = L, r = R(seedOf('brick' + base + seed));
    g.fillStyle = '#b8a894'; g.fillRect(0, 0, 512, 512);   // mortar
    const bh = 512 / 8, off = 64;
    for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) {
      const x = i * 128 + (j % 2 ? off : 0), tone = shade(base, (r() - 0.5) * 0.22);
      g.fillStyle = tone; g.fillRect(x + 3, j * bh + 3, 122, bh - 6);
      blotch(L, x + 64, j * bh + bh / 2, 60, `rgba(${r() > 0.7 ? '255,235,210' : '30,16,10'},${0.05 + r() * 0.07})`, null, null);
    }
    hg.fillStyle = gray(0.35); for (let j = 0; j <= 8; j++) hg.fillRect(0, j * bh - 2, 512, 4);
    specks(L, 3500, r, 1.4, (q) => `rgba(${q() > 0.5 ? '255,240,220' : '25,12,8'},0.15)`, 0.25);
    return from(pbr(L, 1.1, 1, 1));
  });
}

/** poured concrete (facades, curbs, slabs) */
export function concreteMat(base = '#b0aca2', seed = 23): THREE.MeshStandardMaterial {
  return memo('conc' + base + seed, () => {
    const L = layers(512, 512, 0.5, 0.95), {g, hg, rg} = L, r = R(seedOf('conc' + base + seed));
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26; i++) blotch(L, r() * 512, r() * 512, 60 + r() * 160, `rgba(${r() > 0.5 ? '255,252,244' : '52,48,40'},${0.05 + r() * 0.07})`, null, 'rgba(255,255,255,0.05)');
    specks(L, 6000, r, 1.3, (q) => `rgba(${q() > 0.5 ? '255,255,250' : '40,36,30'},0.14)`, 0.2);
    g.strokeStyle = 'rgba(60,56,48,0.35)'; g.lineWidth = 2;   // formwork seams
    for (const y of [128, 384]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    for (const x of [170, 341]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
    for (let i = 0; i < 12; i++) blotch(L, r() * 512, 430 + r() * 82, 30 + r() * 60, 'rgba(70,62,48,0.12)', null, null);   // splash grime at base
    return from(pbr(L, 1.0, 1, 1));
  });
}

/** asphalt with aggregate speckle (roads, paths) */
export function asphaltMat(seed = 29): THREE.MeshStandardMaterial {
  return memo('asph' + seed, () => {
    const L = layers(512, 512, 0.5, 0.95), {g, hg, rg} = L, r = R(seedOf('asph' + seed));
    g.fillStyle = '#45464a'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 20; i++) blotch(L, r() * 512, r() * 512, 70 + r() * 150, `rgba(${r() > 0.5 ? '210,212,215' : '18,18,20'},${0.04 + r() * 0.06})`, null, null);
    specks(L, 9000, r, 1.5, (q) => `rgba(${q() > 0.5 ? '200,202,205' : '22,22,24'},0.22)`, 0.1);
    for (let i = 0; i < 6; i++) blotch(L, r() * 512, r() * 512, 40 + r() * 90, 'rgba(28,28,30,0.18)', null, 'rgba(255,255,255,0.10)');   // tar patches
    return from(pbr(L, 0.7, 1, 1));
  });
}

/** grass ground (mottled green with blade speckle + worn patches) */
export function grassMat(seed = 31): THREE.MeshStandardMaterial {
  return memo('grass' + seed, () => {
    const L = layers(512, 512, 0.5, 0.97), {g, hg, rg} = L, r = R(seedOf('grass' + seed));
    g.fillStyle = '#5f9e3e'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) blotch(L, r() * 512, r() * 512, 50 + r() * 130, `rgba(${r() > 0.6 ? '150,200,90' : '52,92,36'},${0.08 + r() * 0.10})`, null, null);
    for (let i = 0; i < 14; i++) blotch(L, r() * 512, r() * 512, 18 + r() * 40, 'rgba(150,124,80,0.16)', null, null);   // worn dirt
    specks(L, 7000, r, 1.6, (q) => `rgba(${q() > 0.5 ? '170,220,110' : '46,84,32'},0.20)`, 0.15);
    return from(pbr(L, 0.9, 1, 1));
  });
}

/** soil / dirt path */
export function soilMat(seed = 37): THREE.MeshStandardMaterial {
  return memo('soil' + seed, () => {
    const L = layers(512, 512, 0.55, 0.98), {g, hg, rg} = L, r = R(seedOf('soil' + seed));
    g.fillStyle = '#7a5c3e'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 30; i++) blotch(L, r() * 512, r() * 512, 50 + r() * 120, `rgba(${r() > 0.5 ? '160,128,88' : '74,52,32'},${0.08 + r() * 0.10})`, null, null);
    specks(L, 6500, r, 1.8, (q) => `rgba(${q() > 0.5 ? '190,160,110' : '52,36,20'},0.20)`, 0.25);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${120 + r() * 60},${110 + r() * 50},${90 + r() * 40},0.5)`;   // pebbles
      g.beginPath(); g.ellipse(r() * 512, r() * 512, 2 + r() * 4, 1.5 + r() * 3, r() * 3, 0, 7); g.fill(); }
    return from(pbr(L, 1.1, 1, 1));
  });
}

/** bark with vertical furrows */
export function barkMat(base = '#6b4a2e', seed = 41): THREE.MeshStandardMaterial {
  return memo('bark' + base + seed, () => {
    const L = layers(256, 256, 0.5, 0.95), {g, hg, rg} = L, r = R(seedOf('bark' + base + seed));
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 3) { const k = Math.sin(x * 0.22 + Math.sin(x * 0.05) * 2) * 0.5 + 0.5;
      g.fillStyle = `rgba(${k > 0.5 ? '255,230,190' : '20,12,6'},${Math.abs(k - 0.5) * 0.5})`; g.fillRect(x, 0, 3, 256); }
    for (let i = 0; i < 26; i++) { const x = r() * 256; g.strokeStyle = 'rgba(24,14,8,0.5)'; g.lineWidth = 1 + r() * 2;
      g.beginPath(); g.moveTo(x, r() * 80); g.lineTo(x + (r() - 0.5) * 10, 120 + r() * 136); g.stroke(); }   // deep cracks
    specks(L, 1200, r, 1.4, () => 'rgba(30,18,10,0.25)', 0.3);
    return from(pbr(L, 1.8, 1, 1));
  });
}

/** leaf canopy (mottled leaf-cluster noise, rough) */
export function leafMat(base = '#4a7c2e', seed = 43): THREE.MeshStandardMaterial {
  return memo('leaf' + base + seed, () => {
    const L = layers(256, 256, 0.5, 0.9), {g, hg, rg} = L, r = R(seedOf('leaf' + base + seed));
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) blotch(L, r() * 256, r() * 256, 14 + r() * 34, `rgba(${r() > 0.5 ? '170,215,110' : '34,64,22'},${0.10 + r() * 0.14})`, null, null);
    for (let i = 0; i < 260; i++) { const x = r() * 256, y = r() * 256, a = r() * 3;
      g.fillStyle = `rgba(${r() > 0.5 ? '150,200,95' : '40,76,28'},0.5)`;
      g.beginPath(); g.ellipse(x, y, 4 + r() * 5, 2 + r() * 2.5, a, 0, 7); g.fill(); }   // leaf flecks
    specks(L, 900, r, 1.2, (q) => `rgba(${q() > 0.5 ? '190,230,130' : '30,58,20'},0.2)`, 0.2);
    return from(pbr(L, 1.3, 1, 1));
  });
}

/** water surface (animated via normal offset in shader would need uniforms; static normal + low roughness here) */
export function waterMat(color = '#2e7fa8'): THREE.MeshStandardMaterial {
  return memo('water' + color, () => {
    const L = layers(512, 512, 0.5, 0.18), {g, hg, rg} = L, r = R(seedOf('water' + color));
    g.fillStyle = color; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 60; i++) blotch(L, r() * 512, r() * 512, 30 + r() * 110, `rgba(${r() > 0.5 ? '190,230,245' : '20,70,105'},${0.06 + r() * 0.10})`, null, 'rgba(0,0,0,0.15)');
    for (let i = 0; i < 40; i++) { const y = r() * 512, x = r() * 512;   // ripple arcs
      hg.fillStyle = 'rgba(190,190,190,0.5)'; hg.fillRect(x, y, 30 + r() * 80, 2);
      g.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.08})`; g.fillRect(x, y, 30 + r() * 80, 2); }
    specks(L, 1500, r, 1.2, () => 'rgba(255,255,255,0.10)', 0.1);
    const m = from(pbr(L, 0.8, 1, 1)); m.metalness = 0.05; return m;
  });
}

/** sand (beach / desert ground) */
export function sandMat(seed = 47): THREE.MeshStandardMaterial {
  return memo('sand' + seed, () => {
    const L = layers(512, 512, 0.5, 0.97), {g, hg, rg} = L, r = R(seedOf('sand' + seed));
    g.fillStyle = '#e0c48e'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 24; i++) blotch(L, r() * 512, r() * 512, 60 + r() * 150, `rgba(${r() > 0.5 ? '248,230,180' : '186,152,100'},${0.06 + r() * 0.09})`, null, null);
    specks(L, 8000, r, 1.3, (q) => `rgba(${q() > 0.5 ? '255,244,205' : '160,128,82'},0.18)`, 0.15);
    for (let i = 0; i < 22; i++) { g.strokeStyle = 'rgba(176,144,96,0.35)'; g.lineWidth = 2;   // wind ripples
      const y = r() * 512; g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 4); g.stroke(); }
    return from(pbr(L, 0.8, 1, 1));
  });
}

/** plastic (smooth, slightly glossy) */
export function plasticMat(color: string): THREE.MeshStandardMaterial {
  return memo('plas' + color, () => {
    const L = layers(256, 256, 0.5, 0.35), {g, hg, rg} = L, r = R(seedOf('plas' + color));
    g.fillStyle = color; g.fillRect(0, 0, 256, 256);
    specks(L, 2500, r, 1.3, (q) => `rgba(${q() > 0.5 ? '255,255,255' : '0,0,0'},0.03)`, 0.05, 0.04);
    for (let i = 0; i < 6; i++) blotch(L, r() * 256, r() * 256, 30 + r() * 70, 'rgba(255,255,255,0.04)', null, 'rgba(0,0,0,0.06)');
    return from(pbr(L, 0.5, 1, 1));
  });
}

/** painted metal (enamel): satin paint over metal — paint texture with metalness 0.35 */
export function paintedMetalMat(color: string): THREE.MeshStandardMaterial {
  return memo('pmetal' + color, () => {
    const m = fromTex(paintTex(color, 9), 0.35); m.roughness = 0.5; return m;
  });
}

/** rubber tyre tread pattern (used on wheels; repeat set by geometry UV scale) */
export function tyreMat(): THREE.MeshStandardMaterial {
  return memo('tyre', () => {
    const L = layers(256, 128, 0.5, 0.95), {g, hg, rg} = L, r = R(seedOf('tyre') || 53);
    g.fillStyle = '#232426'; g.fillRect(0, 0, 256, 128);
    for (let x = 0; x < 256; x += 16) {   // tread blocks
      g.save(); g.translate(x + 8, 64); g.rotate(0.5);
      g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(-5, -66, 10, 132);
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(3, -66, 4, 132);
      g.restore(); }
    hg.fillStyle = gray(0.3); for (let x = 0; x < 256; x += 16) hg.fillRect(x + 4, 0, 8, 128);
    specks(L, 1500, r, 1.3, (q) => `rgba(${q() > 0.5 ? '210,210,210' : '0,0,0'},0.10)`, 0.1);
    return from(pbr(L, 1.4, 1, 1));
  });
}

/** helper: repeat a PBR set's maps (clone material, new texture repeats) */
export function rep(m: THREE.MeshStandardMaterial, rx: number, ry: number): THREE.MeshStandardMaterial {
  const c = m.clone();
  const fix = (t: THREE.Texture | undefined) => { if (t && t.isTexture) { const n = t.clone(); n.needsUpdate = true; n.repeat.set(rx, ry); return n; } return t; };
  c.map = fix(c.map); c.normalMap = fix(c.normalMap); c.roughnessMap = fix(c.roughnessMap);
  return c;
}
