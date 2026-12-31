// Library animation clips: reusable, deterministic pose functions over the kit
// Roblox rig. A clip is fn(t) -> Partial<RobloxP> sampled at time t (seconds).
// Most clips map directly onto existing RobloxP fields (walk/stride/run/sleepwalk/
// wave/look/hands/sit/talk); kneel is the one rig extension (poseRoblox gained a
// `kneel` FK override, same pattern as `sit`). Loop duration is per-clip metadata
// so preview sheets can sample 4–6 sequential frames per clip.
import React from 'react';
import {Roblox, type RobloxP, type RWho} from '../../engine/chars/roblox';

export type ClipFn = (t: number) => Partial<RobloxP>;
export type ClipDef = {name: string; label: string; duration: number; fn: ClipFn; note: string};

const sm = (a: number, b: number, t: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

export const CLIPS: Record<string, ClipDef> = {
  idle_breathing: {name: 'idle_breathing', label: 'Idle breathing', duration: 4, note: 'standing life: breath, weight shift, blink (rig t/idle)', fn: (t) => ({t, idle: 1})},
  walk: {name: 'walk', label: 'Walk', duration: 3, note: 'planted-feet IK walk; walk counter = seconds × speed / stepLen', fn: (t) => ({t, walk: t * 2.4, stride: 1, idle: 0.4})},
  run: {name: 'run', label: 'Run', duration: 2.4, note: 'run gait: lean, high knees, pumping arms', fn: (t) => ({t, walk: t * 3.6, stride: 1.45, run: 1, lean: 0.14, idle: 0})},
  sleepwalk: {name: 'sleepwalk', label: 'Sleepwalk', duration: 4, note: 'shuffle, arms floating forward, sleep face', fn: (t) => ({t, walk: t * 1.3, stride: 0.7, sleepwalk: 1, expr: 'sleep', idle: 0})},
  wave: {name: 'wave', label: 'Wave', duration: 2.5, note: 'right arm up, forearm waggle (wave + waveT)', fn: (t) => ({t, wave: 1, waveT: t, expr: 'smile'})},
  point: {name: 'point', label: 'Point', duration: 2, note: 'right hand IK target forward + head look', fn: (t) => ({t, look: 0.45, expr: 'neutral', hands: {r: {at: [0.25, 1.12, 0.62]}, k: 1}})},
  look_around: {name: 'look_around', label: 'Look around', duration: 4, note: 'head yaw sweep left/right (look field)', fn: (t) => ({t, look: Math.sin(t * 1.7) * 0.65, idle: 1})},
  sit: {name: 'sit', label: 'Sit', duration: 2, note: 'sit blend 0→1 with sitFix (hips land at sitHeight); pair with a chair', fn: (t) => ({t, sit: sm(0, 0.7, Math.min(t, 2)), sitFix: true, idle: 0.6})},
  kneel: {name: 'kneel', label: 'Kneel', duration: 2.5, note: 'both knees down (rig kneel override), worried face', fn: (t) => ({t, kneel: sm(0, 0.9, t), expr: 'worried', look: 0.15})},
  react_shocked: {name: 'react_shocked', label: 'React shocked', duration: 2, note: 'wow face, lean back, hands up guarding', fn: (t) => ({t, expr: 'wow', lean: -0.1, tilt: 0.08, hands: {l: {at: [-0.34, 1.02, 0.34]}, r: {at: [0.34, 1.02, 0.34]}, k: sm(0.2, 0.8, t)}})},
  freeze: {name: 'freeze', label: 'Freeze', duration: 2, note: 'comic lock: idle off, worried stare, arms half out', fn: (t) => ({t, idle: 0, expr: 'worried', arms: {flex: 0.25, abd: 0.22, elbow: 0.35, k: 1}})},
  panic: {name: 'panic', label: 'Panic', duration: 2.4, note: 'hands to head sides, scared, slight bounce via lean nod', fn: (t) => ({t, expr: 'scared', nod: Math.sin(t * 11) * 0.06, hands: {l: {at: [-0.4, 1.32, 0.12]}, r: {at: [0.4, 1.32, 0.12]}, k: 1}})},
  falling: {name: 'falling', label: 'Falling', duration: 2, note: 'scared + arms flail; AnimatedCharacter rotates the root backward over the clip', fn: (t) => ({t, expr: 'scared', arms: {flex: -0.7, abd: 0.85, elbow: 0.25, k: 1}})},
  carry: {name: 'carry', label: 'Carry', duration: 3, note: 'both hands forward-down holding a box/basket + walk', fn: (t) => ({t, walk: t * 2.2, stride: 0.9, armBend: 0.15, hands: {l: {at: [-0.24, 0.72, 0.44]}, r: {at: [0.24, 0.72, 0.44]}, k: 1}})},
  cover_ears: {name: 'cover_ears', label: 'Cover ears', duration: 2, note: "both palms on own ears via rig 'ear' IK targets", fn: (t) => ({t, expr: 'scared', hands: {l: 'ear', r: 'ear', k: 1}})},
  talk: {name: 'talk', label: 'Talk', duration: 3, note: 'lip-sync mouth opening oscillates; pair with mouth.ts timing in stories', fn: (t) => ({t, expr: 'neutral', talk: 0.55 + 0.45 * Math.sin(t * 9)})},
  cheer: {name: 'cheer', label: 'Cheer', duration: 2.5, note: 'both hands up, laugh face', fn: (t) => ({t, expr: 'laugh', hands: {l: {at: [-0.42, 1.52, 0.1]}, r: {at: [0.42, 1.52, 0.1]}, k: 1}})},
};
export const CLIP_NAMES = Object.keys(CLIPS);

/** Animated character: applies a clip at time t. `falling` also rotates the root (rig has no root-pitch field, by design). */
export const AnimatedCharacter: React.FC<{
  who: RWho; clip: string; t: number; p?: [number, number, number]; ry?: number; scale?: number;
  extra?: Partial<RobloxP>;
}> = ({who, clip, t, p = [0, 0, 0], ry = 0, scale = 1, extra}) => {
  const def = CLIPS[clip];
  const pose: Partial<RobloxP> = def ? def.fn(t) : {t};
  const falling = clip === 'falling' ? Math.min(1, t / def.duration) : 0;
  const rx = -falling * falling * 1.25;                    // topple backward over the clip
  const lift = falling > 0 ? Math.sin(Math.min(1, falling) * Math.PI) * 0.12 : 0;
  return (<group position={p} rotation={[rx, ry, 0]} scale={scale}>
    <Roblox c={{who, p: [0, lift, 0], ry: 0, ...pose, ...extra}} />
  </group>);
};
