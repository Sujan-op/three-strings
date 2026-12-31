// Library lighting: named presets over the kit's LOOK_* tables (look/look.ts),
// plus a reusable rig component. SensBlox bias: golden-hour + fog are the defaults;
// night/storm/interior presets remain for other stories (R4 Roblox light rules:
// white sun, blue sky fill, grey-soft shadows; face key 45° off-camera + back light).
import React, {useEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {LOOK_LIGHT, LOOK_FOG, LOOK_BG, type Tod} from '../../engine/look/look';

export type LightingPreset = {
  name: string; label: string; tod: Tod; source: 'reuse' | 'modify';
  description: string; exposure?: number; fogScale?: number; sunScale?: number; hemiScale?: number;
};

export const LIGHTING_PRESETS: LightingPreset[] = [
  {name: 'golden_hour', label: 'Golden hour (SensBlox default)', tod: 'golden', source: 'reuse', description: 'low orange sun, peach-lavender haze, long shadows — the reference-video look'},
  {name: 'golden_dawn', label: 'Golden dawn', tod: 'golden', source: 'modify', description: 'golden rig, lifted exposure + nearer peach haze for a hopeful ending beat', exposure: 1.12, fogScale: 0.7, sunScale: 1.05},
  {name: 'crimson_dusk', label: 'Crimson dusk', tod: 'golden', source: 'modify', description: 'golden hour deepened: sun down, fill down, fog in — warning mood before night', exposure: 0.68, sunScale: 0.55, hemiScale: 0.55, fogScale: 0.55},
  {name: 'rbx_day_street', label: 'Roblox day street', tod: 'rbxsoft', source: 'reuse', description: 'soft even daylight, strong sky fill, pale shadows (R4 street day)'},
  {name: 'rbx_day_bright', label: 'Roblox bright day', tod: 'rbxday', source: 'modify', description: 'rbxday punched up: exposure + sun for busy streets', exposure: 1.18, sunScale: 1.15},
  {name: 'overcast_day', label: 'Overcast day', tod: 'day', source: 'modify', description: 'day rig flattened: sun mostly off, sky fill up, fog pulled in', exposure: 0.9, fogScale: 0.5, sunScale: 0.35, hemiScale: 1.35},
  {name: 'midnight_storm', label: 'Midnight storm', tod: 'rbxnight', source: 'modify', description: 'night street, fog closer, exposure down — threat/climax', exposure: 0.62, sunScale: 0.25, fogScale: 0.4},
  {name: 'rainy_night', label: 'Rainy night', tod: 'rbxnight', source: 'modify', description: 'night + very close fog wash (pair with fx RainStreaks)', exposure: 0.8, sunScale: 0.5, hemiScale: 0.75, fogScale: 0.22},
  {name: 'interior_day', label: 'Interior day', tod: 'rbxdayin', source: 'modify', description: 'small rooms: one window sun lifted, low corner darkening (R4)', exposure: 1.25},
  {name: 'house_day', label: 'Full-house day', tod: 'rbxhouse', source: 'modify', description: 'full house has its own window suns: low global fill, no double light', exposure: 0.85, hemiScale: 0.6},
  {name: 'kitchen_night', label: 'Kitchen night', tod: 'rbxkitchen', source: 'reuse', description: 'warm pendant inside, night blue outside the window'},
  {name: 'workshop_day', label: 'Workshop (legacy Ricks)', tod: 'workshop', source: 'modify', description: 'premium-light workshop rig from the Ricks style tier, lifted — documented, but Roblox scenes use rbx* presets', exposure: 1.15, sunScale: 1.2},
  {name: 'sunrise_soft', label: 'Sunrise soft', tod: 'golden', source: 'modify', description: 'early-morning lift: exposure up, sun softened, hemi fill up, hazier fog — fresh-start beats', exposure: 1.08, sunScale: 0.8, hemiScale: 1.15, fogScale: 0.8},
  {name: 'sunset_deep', label: 'Sunset deep', tod: 'golden', source: 'modify', description: 'last light: sun nearly gone, warm fill low, fog pulled in — ending/climax warmth', exposure: 0.55, sunScale: 0.4, hemiScale: 0.5, fogScale: 0.5},
  {name: 'rainy_day', label: 'Rainy day', tod: 'day', source: 'modify', description: 'grey daylight rain: sun mostly off, cold fill dominant, very close fog — pair with RainStreaks fx', exposure: 0.82, sunScale: 0.22, hemiScale: 1.1, fogScale: 0.32},
  {name: 'fantasy_glow', label: 'Fantasy glow', tod: 'golden', source: 'modify', description: 'magical golden ambience: sun eased, fog pushed far (clear air, deep background), warm bounce up — pair with glow fx', exposure: 1.02, sunScale: 0.85, hemiScale: 1.2, fogScale: 1.7},
  {name: 'sci_fi_night', label: 'Sci-fi night', tod: 'rbxnight', source: 'modify', description: 'clean futuristic night: exposure near full, rim emphasis kept, fog pushed out for skyline depth', exposure: 0.92, sunScale: 0.65, hemiScale: 0.9, fogScale: 1.45},
];
export const LIGHTING_PRESET_MAP: Record<string, LightingPreset> = Object.fromEntries(LIGHTING_PRESETS.map((p) => [p.name, p]));

/**
 * Reusable light rig: ambient + hemisphere + shadow sun + rim + warm bounce from the
 * kit LOOK_LIGHT table for `tod`, scene fog + background from LOOK_FOG/LOOK_BG
 * (fogScale pulls fog nearer/farther). Mirrors the Lights component in kit Video.tsx
 * without story coupling. `subject` centres the sun target/shadow box on a character.
 */
export const LightingRig: React.FC<{
  tod: Tod; exposure?: number; fogScale?: number; sunScale?: number; hemiScale?: number;
  subject?: [number, number, number]; shadowExtent?: number;
}> = ({tod, exposure = 1, fogScale = 1, sunScale = 1, hemiScale = 1, subject = [0, 0, 0], shadowExtent = 14}) => {
  const L = LOOK_LIGHT[tod] as any;
  const F = (LOOK_FOG as any)[tod] ?? {color: '#c3d6ec', near: 26, far: 175};
  const bg = (LOOK_BG as any)[tod] ?? '#c3d6ec';
  const sunPos: [number, number, number] = [subject[0] + (L.sunOff?.[0] ?? 8), (L.sunOff?.[1] ?? 9), subject[2] + (L.sunOff?.[2] ?? 7)];
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const sunTarget = useMemo(() => { const t = new THREE.Object3D(); t.position.set(subject[0], subject[1], subject[2]); return t; }, [subject]);
  useEffect(() => { if (sunRef.current) sunRef.current.target = sunTarget; }, [sunTarget]);
  return (<>
    <color attach="background" args={[bg]} />
    <fog attach="fog" args={[F.color, F.near * fogScale, F.far * fogScale]} />
    <ambientLight intensity={(L.ambI ?? 0.15) * exposure} color={L.amb ?? '#c9cfe6'} />
    <hemisphereLight args={[L.skyFill ?? '#9dbef2', L.groundFill ?? '#c9a983', (L.hemiI ?? 0.8) * exposure * hemiScale]} />
    <primitive object={sunTarget} />
    <directionalLight ref={sunRef} position={sunPos} intensity={(L.sunI ?? 3) * exposure * sunScale} color={L.sun ?? '#fff0da'}
      castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-shadowExtent} shadow-camera-right={shadowExtent}
      shadow-camera-top={shadowExtent} shadow-camera-bottom={-shadowExtent} shadow-camera-near={1} shadow-camera-far={80}
      shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={L.shadowRadius ?? 6} />
    <directionalLight position={[subject[0] - 4, 4, subject[2] - 9]} intensity={(L.rimI ?? 0.6) * exposure} color={L.rim ?? '#d8e8ff'} />
    <directionalLight position={[0, -2, 6]} intensity={(L.bounceI ?? 0.2) * exposure} color={L.bounce ?? '#ffc890'} />
  </>);
};

/** Face key for close-ups (R3 fix): a soft light 45° off the camera axis, following the subject. */
export const FaceKey: React.FC<{subject: [number, number, number]; camDir?: [number, number, number]; intensity?: number}> = ({subject, camDir = [0, 0, 1], intensity = 14}) => {
  const l = Math.hypot(camDir[0], camDir[2]) || 1;
  const fx = camDir[0] / l, fz = camDir[2] / l;
  const side = 0.7071, pos: [number, number, number] = [subject[0] + (fx * 0.7071 + fz * side) * 2.4, subject[1] + 1.7, subject[2] + (-fx * side + fz * 0.7071) * 2.4];
  return <pointLight position={pos} intensity={intensity} distance={9} decay={1.6} color="#ffe9c9" />;
};
export {type Tod};
