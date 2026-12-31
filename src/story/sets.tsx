// The three places the story happens in, plus props only the animated cut needs.
import React from 'react';
import * as THREE from 'three';
import {Roblox} from '../engine/chars/roblox';
import {VillageCottage} from '../library/environment/built';
import {Barrel, AppleCrate, Toolbox, Hammer, Wrench, Mug, Sack} from '../library/props/everyday';
import {Bookshelf} from '../library/props/furniture';
import {Box, Ball, Bar, Sign, Cobbles, Sky, Bunting, std, glow, woodMat, brickMat, rep, type V3} from './props';

export const TownSet: React.FC<{sign?: string[] | null}> = ({sign}) => {
  const gold = std('#e8b54a', 0.28, 0.75), cols = ['#f0e2c8', '#e9c9a8', '#d9d3b8', '#efd3b0'];
  return (<>
    <Sky stops={[[0, '#5d78b8'], [0.3, '#c99ab0'], [0.43, '#ffb67e'], [0.5, '#ffe0ac'], [1, '#ffd9a0']]} />
    <Cobbles w={9} z0={-16} z1={11} />
    {Array.from({length: 6}, (_, i) => <React.Fragment key={i}>
      <VillageCottage p={[-4.6, 0, 3 - i * 3.3]} ry={Math.PI / 2} scale={1.15 + (i % 2) * 0.18} color={cols[i % 4]} />
      <VillageCottage p={[4.6, 0, 3 - i * 3.3]} ry={-Math.PI / 2} scale={1.15 + ((i + 1) % 2) * 0.18} color={cols[(i + 2) % 4]} /></React.Fragment>)}
    {[[-16, -44, 11], [-6, -52, 9], [5, -48, 12], [17, -46, 9]].map(([x, z, r], i) => <mesh key={i} position={[x, -1, z]} scale={[1.5, 0.7, 1]} material={std(['#7d7898', '#8e82a0', '#736f92', '#857a9c'][i], 1)}><sphereGeometry args={[r, 9, 7]} /></mesh>)}
    {sign && <>
      {[-2.75, 2.75].map((x) => <Box key={x} s={[0.3, 5.2, 0.3]} p={[x, 2.6, -4]} m={woodMat('#7a4a2a', 'walnut')} />)}
      <Box s={[6.2, 0.28, 0.42]} p={[0, 5.15, -4]} m={woodMat('#7a4a2a', 'walnut')} />
      <Sign key={sign.join()} lines={sign} p={[0, 3.85, -3.8]} w={4.3} h={2.25} size={150} />
      <Bar a={[0, 5.3, -4]} b={[0, 6.1, -4]} rad={0.11} m={gold} /><Bar a={[-0.45, 6.1, -4]} b={[0.45, 6.1, -4]} rad={0.11} m={gold} />
      {[-0.45, 0.45].map((x) => <Bar key={x} a={[x, 6.1, -4]} b={[x, 7.6, -4]} rad={0.11} m={gold} />)}
    </>}
    <Bunting y={5.0} z={-7} w={7} />
    <Barrel p={[-2.6, 0, 3.4]} /><AppleCrate p={[2.5, 0, 3.2]} ry={0.4} />
  </>);
};

export const GarageSet: React.FC = () => {
  const plank = ['#8b5f3c', '#7a5133', '#96683f'];
  return (<>
    <color attach="background" args={['#2a1b12']} />
    {Array.from({length: 18}, (_, i) => <Box key={i} s={[0.34, 3.6, 0.1]} p={[-2.9 + i * 0.345, 1.8, -1.35]} m={woodMat(plank[i % 3], 'pine')} />)}
    <Box s={[0.1, 3.6, 5]} p={[-2.3, 1.8, 0.5]} m={rep(brickMat(), 4, 3)} />
    <Box s={[10, 0.1, 10]} p={[0, -0.05, 0]} m={rep(woodMat('#5a3d28', 'oak'), 4, 4)} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.45]} material={std('#7c2f2a', 1)} receiveShadow><circleGeometry args={[0.95, 36]} /></mesh>
    <Box s={[0.86, 0.72, 0.03]} p={[0.55, 2.05, -1.29]} m={glow('#b8683e', 0.55)} />
    {[2.43, 1.67].map((y) => <Box key={y} s={[0.96, 0.07, 0.07]} p={[0.55, y, -1.26]} m={woodMat('#4a2f1c', 'walnut')} />)}
    {[0.1, 0.55, 1.0].map((x) => <Box key={x} s={[0.06, 0.8, 0.07]} p={[x, 2.05, -1.26]} m={woodMat('#4a2f1c', 'walnut')} />)}
    <Sign lines={['QUIET', 'PLEASE']} p={[-0.45, 2.12, -1.28]} w={0.55} h={0.62} size={230} r={[0, 0, 0.07]} />
    <Box s={[1.0, 0.06, 0.24]} p={[-0.95, 1.55, -1.18]} m={woodMat('#6e4a2c', 'oak')} />
    <Toolbox p={[-1.15, 1.6, -1.15]} /><Mug p={[-0.7, 1.6, -1.15]} />
    <Hammer p={[1.15, 1.45, -1.22]} /><Wrench p={[1.35, 1.45, -1.22]} />
    <Bookshelf p={[-1.75, 0, -1.05]} scale={0.7} />
    <Sack p={[1.55, 0, -0.9]} /><Barrel p={[1.25, 0, -1.0]} scale={0.8} />
    <pointLight position={[1.1, 2.3, 1.4]} intensity={4.5} distance={6} color="#ffd29a" />
    <pointLight position={[0.6, 2.0, -0.95]} intensity={2} distance={4} color="#ffb060" />
    <pointLight position={[-1.4, 1.4, 1.2]} intensity={3} distance={5} color="#8fb4ff" />
  </>);
};

export const Church: React.FC<{p: V3; t: number}> = ({p, t}) => {
  const swing = Math.sin(t * 6) * 0.42, squash = 1 + Math.sin(t * 12) * 0.16, stone = std('#d8cbb4', 0.9), roof = std('#a9452f', 0.7), rubber = std('#f08a3c', 0.35);
  return (<group position={p}>
    <Box s={[1.5, 3.0, 1.3]} p={[0, 1.5, 0]} m={stone} />
    <Box s={[0.6, 1.1, 0.05]} p={[0, 0.55, 0.68]} m={woodMat('#5d4028', 'walnut')} />
    {[-0.66, 0.66].map((x) => [-0.56, 0.56].map((z) => <Box key={x + '' + z} s={[0.2, 1.5, 0.2]} p={[x, 3.75, z]} m={stone} />))}
    <Box s={[1.7, 0.18, 1.5]} p={[0, 4.55, 0]} m={stone} />
    <mesh position={[0, 5.35, 0]} rotation={[0, Math.PI / 4, 0]} material={roof} castShadow><coneGeometry args={[1.15, 1.5, 4]} /></mesh>
    <group position={[0, 4.45, 0]} rotation={[0, 0, swing]}><group scale={[squash, 2 - squash, squash]}>
      <mesh position={[0, -0.55, 0]} material={rubber} castShadow><cylinderGeometry args={[0.2, 0.48, 0.66, 24]} /></mesh>
      <mesh position={[0, -0.22, 0]} material={rubber}><sphereGeometry args={[0.21, 20, 14]} /></mesh>
      <mesh position={[0, -0.88, 0]} rotation={[Math.PI / 2, 0, 0]} material={rubber}><torusGeometry args={[0.47, 0.07, 10, 28]} /></mesh>
    </group></group>
  </group>);
};

export const DrumKit: React.FC<{p: V3; hit: number}> = ({p, hit}) => {
  const shell = std('#c4302b', 0.25, 0.2), skin = std('#f4f0e6', 0.6), brass = std('#e0b04a', 0.25, 0.8);
  const Drum: React.FC<{at: V3; r: number; h: number; tilt?: number}> = ({at, r, h, tilt = 0}) => (<group position={at} rotation={[tilt, 0, 0]}>
    <mesh material={shell} castShadow><cylinderGeometry args={[r, r, h, 28]} /></mesh><mesh position={[0, h / 2 + 0.008, 0]} material={skin}><cylinderGeometry args={[r * 0.95, r * 0.95, 0.015, 28]} /></mesh></group>);
  return (<group position={p}>
    <Drum at={[0, 0.34, 0.05]} r={0.3} h={0.3} tilt={Math.PI / 2} />
    <Drum at={[-0.45, 0.62, -0.1]} r={0.18} h={0.14} tilt={0.3} /><Drum at={[0.45, 0.55, -0.1]} r={0.2} h={0.2} tilt={0.3} />
    {[-0.75, 0.75].map((x, i) => <group key={x}><Bar a={[x, 0, -0.1]} b={[x, 1.0, -0.1]} rad={0.016} m={brass} />
      <mesh position={[x, 1.0, -0.1]} rotation={[0.2, 0, Math.sin(hit * 9 + i) * 0.18]} material={brass} castShadow><cylinderGeometry args={[0.25, 0.25, 0.012, 28]} /></mesh></group>)}
  </group>);
};

export const Moth: React.FC<{p: V3; t: number}> = ({p, t}) => {
  const flap = 0.35 + Math.abs(Math.sin(t * 9)) * 0.7, wing = std('#b7a07a', 0.9), body = std('#4a3a28', 0.9);
  return (<group position={p}>
    <mesh material={body} scale={[0.6, 1.3, 0.6]}><sphereGeometry args={[0.028, 14, 10]} /></mesh>
    {[-1, 1].map((s) => <group key={s} rotation={[0, -s * flap, 0]}><mesh position={[s * 0.052, 0.012, 0]} scale={[1.3, 0.95, 0.12]} material={wing}><sphereGeometry args={[0.042, 16, 12]} /></mesh>
      <mesh position={[s * 0.035, -0.032, 0]} scale={[1, 0.8, 0.12]} material={wing}><sphereGeometry args={[0.03, 14, 10]} /></mesh></group>)}
    {[-1, 1].map((s) => <Bar key={'a' + s} a={[0, 0.03, 0]} b={[s * 0.028, 0.075, 0.01]} rad={0.0025} m={body} />)}
  </group>);
};

export const Wig: React.FC<{p: V3; r: V3}> = ({p, r}) => {
  const wig = std('#d6dae4', 0.55);
  return (<group position={p} rotation={r}>
    <mesh scale={[0.3, 0.19, 0.26]} material={wig} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
    {Array.from({length: 14}, (_, i) => <mesh key={i} position={[Math.cos(i * 2.4) * 0.2 * ((i % 3) / 3 + 0.4), 0.1 + (i % 2) * 0.05, Math.sin(i * 2.4) * 0.17]} material={wig} castShadow><sphereGeometry args={[0.09, 14, 10]} /></mesh>)}
    {[-1, 1].map((s) => [0, 1, 2].map((i) => <mesh key={s + '-' + i} position={[s * 0.27, -0.04 - i * 0.11, 0]} rotation={[0, Math.PI / 2, 0]} material={wig} castShadow><torusGeometry args={[0.065, 0.042, 10, 20]} /></mesh>))}
  </group>);
};
