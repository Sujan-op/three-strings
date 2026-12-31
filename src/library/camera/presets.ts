// Library camera presets: named takes built ONLY from the kit's existing
// takes_api fields (K, Setup{push,arc,crane,fov1,roll,move,lead,dur,settle,track},
// Move = arc|pullpush|pan|dolly|whip). No solver changes. SensBlox grammar:
// long continuous moves, camera almost always moving, push-in is the default.
//
// Each preset also carries `preview` keyframes {az,el,dist,fov} (start/end) used by
// the preview-sheet harness to render start/mid/end frames of the same move.
import {K, type Take, type Setup} from '../../engine/camera/takes_api';

export type CamKey = {az: number; el: number; dist: number; fov: number};
export type CameraPreset = {
  name: string; label: string; description: string;
  preview: {from: CamKey; to: CamKey};
  take: (subject: string, name?: string) => Take;
};

const T = (name: string, label: string, description: string, preview: CameraPreset['preview'], keys: (s: string) => Setup[]): CameraPreset => ({
  name, label, description, preview,
  take: (subject, nm = name) => ({name: nm, why: `${label} — ${description}`, keys: keys(subject)}),
});
const pos = (s: string, y: number, r: number) => `pos:${s},${y},0:${r}`; // helper unused (subjects are full pos strings)
void pos;

export const CAMERA_PRESETS: Record<string, CameraPreset> = {
  push_in: T('push_in', 'Push-in', 'slow creep forward, subject grows ~25%', {from: {az: 28, el: 8, dist: 6.5, fov: 38}, to: {az: 22, el: 7, dist: 4.6, fov: 36}}, (s) => [
    K(0, [s], 'FS', 28, 8, 38, {push: 1.06}),
    K(3.4, [s], 'MS', 22, 7, 36, {move: 'arc', lead: 0.3, dur: 2.2, push: 1.06}),
  ]),
  pull_back_reveal: T('pull_back_reveal', 'Pull-back reveal', 'close on subject, travel out to reveal the world', {from: {az: 15, el: 6, dist: 3.2, fov: 36}, to: {az: 38, el: 12, dist: 9.5, fov: 40}}, (s) => [
    K(0, [s], 'MCU', 15, 6, 36, {push: 1.03}),
    K(3.6, [s], 'WS', 38, 12, 40, {move: 'arc', lead: 0.3, dur: 2.4, push: 0.92}),
  ]),
  tracking_side: T('tracking_side', 'Tracking (side glide)', 'profile glide matching a walking subject', {from: {az: 82, el: 6, dist: 5.2, fov: 38}, to: {az: 96, el: 6, dist: 5.2, fov: 38}}, (s) => [
    K(0, [s], 'FS', 82, 6, 38, {track: 14}),
    K(4.2, [s], 'FS', 96, 6, 38, {move: 'arc', lead: 0.4, dur: 2.6, track: 14}),
  ]),
  crane_up: T('crane_up', 'Crane up', 'rise over rooftops/trees, tilting down to the subject', {from: {az: 30, el: 4, dist: 5.5, fov: 38}, to: {az: 30, el: 34, dist: 8.5, fov: 38}}, (s) => [
    K(0, [s], 'MS', 30, 4, 38, {}),
    K(4.0, [s], 'FS', 30, 34, 38, {move: 'arc', lead: 0.3, dur: 2.6, crane: 26}),
  ]),
  crane_down: T('crane_down', 'Crane down', 'descend from above into a street-level subject', {from: {az: -24, el: 38, dist: 9, fov: 38}, to: {az: -12, el: 6, dist: 4.8, fov: 36}}, (s) => [
    K(0, [s], 'WS', -24, 38, 38, {}),
    K(4.0, [s], 'MS', -12, 6, 36, {move: 'arc', lead: 0.3, dur: 2.6, crane: -28}),
  ]),
  orbit_arc: T('orbit_arc', 'Orbit / arc', 'half-orbit around the subject at constant height', {from: {az: -55, el: 10, dist: 5.5, fov: 38}, to: {az: 55, el: 10, dist: 5.5, fov: 38}}, (s) => [
    K(0, [s], 'FS', -55, 10, 38, {}),
    K(4.4, [s], 'FS', 55, 10, 38, {move: 'arc', lead: 0.3, dur: 3.0}),
  ]),
  whip_pan: T('whip_pan', 'Whip pan', 'fast blurred swing to the next subject (hidden-cut move)', {from: {az: -30, el: 8, dist: 5, fov: 38}, to: {az: 45, el: 8, dist: 5, fov: 38}}, (s) => [
    K(0, [s], 'MS', -30, 8, 38, {}),
    K(3.0, [s], 'MS', 45, 8, 38, {move: 'whip', lead: 0.15, dur: 0.35, blur: 12}),
  ]),
  dolly_zoom: T('dolly_zoom', 'Dolly zoom (vertigo)', 'push while widening FOV — background stretches', {from: {az: 18, el: 7, dist: 7.5, fov: 30}, to: {az: 18, el: 7, dist: 4.2, fov: 52}}, (s) => [
    K(0, [s], 'MS', 18, 7, 30, {}),
    K(3.6, [s], 'MS', 18, 7, 52, {move: 'dolly', lead: 0.3, dur: 2.4, fov1: 52}),
  ]),
  low_angle_hero: T('low_angle_hero', 'Low-angle hero', 'kid-eye-level looking up: subject towers', {from: {az: 20, el: -8, dist: 4.8, fov: 36}, to: {az: 26, el: -4, dist: 4.0, fov: 35}}, (s) => [
    K(0, [s], 'MS', 20, -8, 36, {push: 1.08}),
    K(3.2, [s], 'MS', 26, -4, 35, {move: 'arc', lead: 0.3, dur: 2.0, push: 1.05}),
  ]),
  overhead_topdown: T('overhead_topdown', 'Overhead / top-down', 'high bird view looking straight down-track', {from: {az: 10, el: 62, dist: 8, fov: 40}, to: {az: 28, el: 70, dist: 6.5, fov: 40}}, (s) => [
    K(0, [s], 'FS', 10, 62, 40, {}),
    K(3.8, [s], 'FS', 28, 70, 40, {move: 'arc', lead: 0.3, dur: 2.4}),
  ]),
  snap_closeup: T('snap_closeup', 'Snap close-up', 'settle push lands on the face on the key word', {from: {az: 12, el: 5, dist: 3.4, fov: 36}, to: {az: 12, el: 5, dist: 2.1, fov: 34}}, (s) => [
    K(0, [s], 'CU', 12, 5, 36, {settle: [0.22, 0.45]}),
    K(2.8, [s], 'CU', 16, 5, 34, {move: 'arc', lead: 0.2, dur: 1.4, push: 1.1}),
  ]),
  handheld_creep: T('handheld_creep', 'Handheld creep', 'constant slow drift + push, operator smoothing on', {from: {az: 32, el: 9, dist: 6.2, fov: 38}, to: {az: 20, el: 8, dist: 5.0, fov: 37}}, (s) => [
    K(0, [s], 'FS', 32, 9, 38, {push: 1.05, smooth: 9, track: 12}),
    K(4.4, [s], 'FS', 20, 8, 37, {move: 'arc', lead: 0.3, dur: 2.8, push: 1.05, smooth: 9, track: 12}),
  ]),
};
export const CAMERA_PRESET_NAMES = Object.keys(CAMERA_PRESETS);

/** Convenience: a one-take shot list from a preset applied to a pos: subject. */
export const presetTake = (preset: string, subjectPos: [number, number, number], radius = 1.2, name?: string): Take =>
  CAMERA_PRESETS[preset].take(`pos:${subjectPos[0]},${subjectPos[1]},${subjectPos[2]},${radius}`, name);
