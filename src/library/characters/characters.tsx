// Library characters: registry + thin wrapper over the kit Roblox rig.
// The rig itself (SPECS table, painted faces, elbows/knees, IK walk) is the existing
// engine code in shared/engine/chars/roblox.tsx — characters are Spec entries there,
// per R3_CHARACTERS.md ("copy a spec, change colours/hair/clothes/size").
import React from 'react';
import {Roblox, RWHO, REXPR_BASE, type RWho, type RExpr, type RobloxP} from '../../engine/chars/roblox';

export {RWHO, REXPR_BASE};
export type {RWho, RExpr, RobloxP};

/** all painted expressions the rig supports (RExpr in roblox.tsx) */
export const EXPRESSIONS: RExpr[] = ['neutral', 'smile', 'scared', 'angry', 'sad', 'laugh', 'grin', 'wow', 'worried', 'trance', 'sleep', 'blank', 'determined', 'love'];
export const BASE_EXPRESSIONS: RExpr[] = REXPR_BASE;

export type CharacterDef = {who: RWho; label: string; source: 'reuse' | 'new'; description: string; goodFor: string};

/** The full cast. 'reuse' = original kit cast (R3); 'new' = Spec added for this library (same method). */
export const CHARACTERS: CharacterDef[] = [
  {who: 'leo', label: 'Leo — little brother', source: 'reuse', description: 'small blond boy, yellow rocket T-shirt, red shorts', goodFor: 'little sibling, kidnap/rescue beats'},
  {who: 'kid', label: 'Kid — hero/narrator', source: 'reuse', description: 'brown messy hair, purple hoodie, jeans, freckles', goodFor: 'first-person hero (11–12)'},
  {who: 'maya', label: 'Maya', source: 'reuse', description: 'braids with pink ties, striped tee, denim dungarees', goodFor: 'best friend, sister'},
  {who: 'sam', label: 'Sam', source: 'reuse', description: 'backwards cap, red #7 jersey, white sleeves', goodFor: 'sporty kid, rival'},
  {who: 'nina', label: 'Nina', source: 'reuse', description: 'yellow beanie, teal jacket, lashes + blush face', goodFor: 'clever friend'},
  {who: 'dad', label: 'Dad', source: 'reuse', description: 'moustache, green jacket, brown trousers', goodFor: 'dad, teacher, policeman'},
  {who: 'ollie', label: 'Ollie — grandpa', source: 'reuse', description: 'grey beard, flat cap, argyle vest', goodFor: 'grandpa, planted-line walks'},
  {who: 'mom', label: 'Mom', source: 'reuse', description: 'red hair bun, red cardigan', goodFor: 'mom, the planted rule'},
  {who: 'mrsgreen', label: 'Mrs Green', source: 'reuse', description: 'white bun, round glasses, lilac cardigan', goodFor: 'old neighbour, librarian, teacher'},
  {who: 'icecream', label: 'Ice-cream man', source: 'reuse', description: 'tall, all white, red bow tie, paper hat, blank face', goodFor: 'monster / stranger (expr: blank)'},
  {who: 'ninja', label: 'Ninja (blue kimono)', source: 'new', description: 'warm-brown messy hair, blue kimono with gold-piped V collar, red obi rope belt with worn katana, indigo hakama', goodFor: 'martial-arts hero, historical streets'},
  {who: 'teacher', label: 'Teacher', source: 'new', description: 'dark bun, glasses, mustard dress, book decal, apple in pocket', goodFor: 'school scenes'},
  {who: 'doctor', label: 'Doctor', source: 'new', description: 'teal scrubs under open white coat, red-cross pocket, stethoscope, reflector head mirror', goodFor: 'clinic/hospital scenes'},
  {who: 'farmer', label: 'Farmer', source: 'new', description: 'wide straw hat, red neckerchief, red plaid shirt, denim overalls, broad build', goodFor: 'village/farm scenes'},
  {who: 'shopkeeper', label: 'Shopkeeper', source: 'new', description: 'flat cap, moustache, cream shirt, long white apron with pocket, pencil over the ear', goodFor: 'shops, market stalls'},
  {who: 'knight', label: 'Knight', source: 'new', description: 'steel great helm with red plume, pauldrons, gold-cross chest emblem, red cape, tall/broad', goodFor: 'fantasy gate/castle scenes'},
  {who: 'wizard', label: 'Wizard', source: 'new', description: 'tall pointed purple hat, white beard, star-embroidered robe, gold rope belt, wand in belt pouch', goodFor: 'fantasy forest/castle scenes'},
  {who: 'pilot', label: 'Pilot (sci-fi)', source: 'new', description: 'white helmet with dark visor + orange stripe, suit with chest controls, rank shoulder boards + backpack', goodFor: 'futuristic plaza/city scenes'},
  {who: 'skater', label: 'Skater teen', source: 'new', description: 'backwards teal cap, teal hoodie with kangaroo pocket, black baggy pants with shin guards, red sneakers', goodFor: 'modern city scenes'},
];

/** Shorthand: <LibraryCharacter who="kid" p={[x,0,z]} ry={0} expr="wow" /> — same props as the kit <Roblox/>. */
export const LibraryCharacter: React.FC<{c: RobloxP}> = ({c}) => <Roblox c={c} />;
export const Character: React.FC<{who: RWho; p: [number, number, number]; ry?: number} & Omit<RobloxP, 'who' | 'p' | 'ry'>> = ({who, p, ry = 0, ...rest}) => (
  <Roblox c={{who, p, ry, ...rest}} />);
