// The composition: picks the shot for this frame, drives the camera, lights, post and captions.
import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette, DepthOfField, ToneMapping, HueSaturation, BrightnessContrast} from '@react-three/postprocessing';
import {ToneMappingMode} from 'postprocessing';
import '@fontsource/archivo-black';
import {LightingRig} from '../library/lighting/lighting';
import {TownSet, GarageSet} from './sets';
import {Stage, type V3} from './props';
import {SHOTS, LOOKS, shotIndex, word, type Shot, type Look} from './shots';
import T from './timeline.json';

const YELLOW = new Set(['perfect', 'twang', 'conductor', 'sound', 'forever', 'rubber', 'mute', 'three', 'loud', 'tune', 'skreek', 'jars', 'voice', 'gone', 'krrraaang!', 'wrong', 'noise', 'headbanging', 'note', 'drummer']);
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/** camera, fog and background are set inside the render loop, so the first frame of a shot equals every other frame */
const Cam: React.FC<{s: Shot; look: Look; u: number; lt: number; t: number}> = ({s, look, u, lt, t}) => {
  useFrame(({camera, scene}) => {
    const c = camera as THREE.PerspectiveCamera, e = ease(u), pos = lerp3(s.cam[0], s.to[0], e), tgt = lerp3(s.cam[1], s.to[1], e);
    const sh = (s.shake ?? 0) * Math.max(0.3, 1 - lt), hx = Math.sin(t * 2.3) * 0.008 + Math.sin(t * 61) * sh, hy = Math.cos(t * 1.9) * 0.006 + Math.cos(t * 47) * sh;
    c.position.set(pos[0] + hx, Math.max(0.25, pos[1] + hy), pos[2]);
    const roll = (s.roll ?? 0) * (1 - 0.3 * e); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(tgt[0], tgt[1], tgt[2]);
    c.fov = s.fov + ((s.fov2 ?? s.fov) - s.fov) * e; c.updateProjectionMatrix();
    if (!scene.fog) scene.fog = new THREE.Fog('#000', 1, 100);
    const f = scene.fog as THREE.Fog; f.color.set(look.fog[0]); f.near = look.fog[1]; f.far = look.fog[2];
    scene.background = new THREE.Color(look.bg);
  });
  return null;
};

export const Film: React.FC = () => {
  const frame = useCurrentFrame(), {width, height, fps} = useVideoConfig();
  const [wait] = useState(() => delayRender('fonts')), [ready, setReady] = useState(false);
  useEffect(() => { document.fonts.load('100px "Archivo Black"').finally(() => { setReady(true); continueRender(wait); }); }, []);
  const t = frame / fps, i = shotIndex(t), s = SHOTS[i], end = SHOTS[i + 1]?.at ?? T.duration;
  const lt = t - s.at, u = Math.min(1, lt / (end - s.at)), look = LOOKS[s.look];
  const target = useMemo(() => lerp3(s.cam[1], s.to[1], 0.5), [i]);
  const w = [...T.words].reverse().find((x) => x.s <= t + 0.02), show = w && t < w.e + 0.35;
  const pop = w ? 1 + 0.12 * Math.max(0, 1 - (t - w.s) / 0.12) : 1;
  const key = w?.w.toLowerCase() ?? '';
  const fade = Math.max(0, (t - (T.duration - 0.6)) / 0.6), flash = s.flash ? Math.max(0, 0.75 - lt * 5) : 0;
  const font: React.CSSProperties = {fontFamily: '"Archivo Black", Arial Black, sans-serif', WebkitTextStroke: '14px #0c0a10', paintOrder: 'stroke fill'};
  if (!ready) return <AbsoluteFill style={{backgroundColor: '#000'}} />;
  return (<AbsoluteFill style={{backgroundColor: '#000'}}>
    <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}} camera={{fov: 45, near: 0.1, far: 220}}>
      <LightingRig key={s.look} tod={look.tod} exposure={look.exposure} sunScale={look.sun} hemiScale={look.hemi} shadowExtent={look.shadow} />
      <Cam s={s} look={look} u={u} lt={lt} t={t} />
      {s.set === 'town' ? <TownSet sign={s.sign} /> : s.set === 'garage' ? <GarageSet /> : <Stage sign={t < word(14).s - 0.25} />}
      <group key={i}>{s.act(lt, u, t)}</group>
      <EffectComposer key={s.look + i} multisampling={4}>
        <DepthOfField target={target} focalLength={0.05} bokehScale={look.dof} />
        <Bloom intensity={look.bloom} luminanceThreshold={0.82} luminanceSmoothing={0.15} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <HueSaturation saturation={0.12} />
        <BrightnessContrast brightness={0.01} contrast={0.08} />
        <Vignette offset={0.28} darkness={0.55} />
      </EffectComposer>
    </ThreeCanvas>
    {flash > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />}
    {s.tag && <div style={{position: 'absolute', left: 60, top: 190, fontSize: 52, color: '#fff', opacity: Math.min(1, lt * 5), ...font}}>{s.tag}</div>}
    {show && <div style={{position: 'absolute', left: 0, right: 0, top: '76%', textAlign: 'center', fontSize: key === 'krrraaang!' ? 108 : 86, transform: `scale(${pop})`, color: YELLOW.has(key) ? '#F5B841' : '#ffffff', ...font}}>{w!.w}</div>}
    {fade > 0 && <AbsoluteFill style={{backgroundColor: '#000', opacity: Math.min(1, fade)}} />}
    <Audio src={staticFile('audio.wav')} />
  </AbsoluteFill>);
};
