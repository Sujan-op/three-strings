// Library environment SETS: named, composable scenes. REUSE sets are the kit's
// suburb kits verbatim (full-size, for real shorts — camera travels inside them);
// NEW sets are composites of this library's modular pieces (see nature/built/interiors).
import React from 'react';
import {Suburb, RCar} from '../../engine/kits/suburb/suburb';
import {House} from '../../engine/kits/suburb/house';
import {Bedroom} from '../../engine/kits/suburb/bedroom';
import {Shops} from '../../engine/kits/suburb/shops';
import {ForestClearing} from '../../engine/kits/forest/forest';
import {MountainPass, LakeShore, BeachPier} from './nature';
import {ModernCityBlock, VillageSquare, FantasyGate, SciFiPlaza, ToriiPath} from './built';
import {SchoolScene, ClinicScene, MarketStreet, Classroom, WaitingRoom, ShopInterior} from './interiors';

export const SuburbStreetScene: React.FC = () => (<>
  <Suburb />
  <RCar p={[6, 0, 9.45]} ry={Math.PI} col="#2f6fc0" /><RCar p={[-7, 0, 9.45]} ry={Math.PI} col="#d23b32" />
</>);
export const FullHouseScene: React.FC = () => (<><House h={{p: [0, 0, 0], night: false}} /></>);
export const KidsRoomScene: React.FC = () => (<><Bedroom r={{kind: 'kids', p: [0, 0, 0], day: true}} /></>);
export const ParentsRoomScene: React.FC = () => (<><Bedroom r={{kind: 'parents', p: [0, 0, 0], day: true}} /></>);
export const KitchenRoomScene: React.FC = () => (<><Bedroom r={{kind: 'kitchen', p: [0, 0, 0], day: true}} /></>);
export const ShopfrontsScene: React.FC = () => (<><Shops /></>);
export const ForestClearingScene: React.FC = () => (<><ForestClearing /></>);

export {MountainPass, LakeShore, BeachPier, ModernCityBlock, VillageSquare, FantasyGate, SciFiPlaza, ToriiPath, SchoolScene, ClinicScene, MarketStreet, Classroom, WaitingRoom, ShopInterior};

export type EnvironmentDef = {name: string; label: string; source: 'reuse' | 'modify' | 'new'; description: string; Scene: React.FC};
export const ENVIRONMENT_SETS: EnvironmentDef[] = [
  {name: 'suburb_street', label: 'Suburb street (400 m)', source: 'reuse', description: '54 houses, intersections, church, water tower, lamps — full-size travelling set', Scene: SuburbStreetScene},
  {name: 'full_house', label: 'Full house interior', source: 'reuse', description: 'kitchen/dining/living + kids bedroom, hundreds of small objects', Scene: FullHouseScene},
  {name: 'kids_room', label: 'Kids bedroom (small room)', source: 'reuse', description: 'quick single room shell (Bedroom kind=kids)', Scene: KidsRoomScene},
  {name: 'parents_room', label: 'Parents bedroom', source: 'reuse', description: 'Bedroom kind=parents', Scene: ParentsRoomScene},
  {name: 'kitchen_room', label: 'Kitchen (small room)', source: 'reuse', description: 'Bedroom kind=kitchen', Scene: KitchenRoomScene},
  {name: 'shopfronts', label: 'Shopfronts exterior', source: 'reuse', description: 'SUNNY MART grocery + SWEET BEAN bakery-café fronts (outside only)', Scene: ShopfrontsScene},
  {name: 'forest_clearing', label: 'Forest clearing', source: 'new', description: 'PBR pines/leafy trees, meandering soil path with stepping stones, leaf litter + grass tufts, stone lanterns, bench, lamp, rocks, spotted toadstools', Scene: ForestClearingScene},
  {name: 'mountain_pass', label: 'Mountain pass', source: 'new', description: 'snowy peaks, boulder field, rope bridge over the trail dip', Scene: MountainPass},
  {name: 'lake_shore', label: 'Lake shore', source: 'new', description: 'water, dock, reeds, lilypads, sand edge, fallen log', Scene: LakeShore},
  {name: 'beach_pier', label: 'Beach + pier', source: 'new', description: 'sand, pier over water, lifeguard tower, umbrellas', Scene: BeachPier},
  {name: 'modern_city_block', label: 'Modern city block', source: 'new', description: 'glass office towers, brick apartments with arch balconies/windows, sidewalk + curb, crosswalk, traffic light, glass bus stop', Scene: ModernCityBlock},
  {name: 'village_square', label: 'Village square', source: 'modify', description: 'timber-framed cottages with flower boxes + vines, detailed stone well, picket fences', Scene: VillageSquare},
  {name: 'school', label: 'School exterior', source: 'new', description: 'brick schoolhouse with sign + flag, fenced yard, benches and trees', Scene: SchoolScene},
  {name: 'clinic', label: 'Clinic exterior', source: 'new', description: 'white clinic block with red-cross sign, entrance canopy, garden path', Scene: ClinicScene},
  {name: 'market_street', label: 'Market street', source: 'modify', description: 'stall rows with striped awnings (shopfront/grocery pattern), crates, sacks, barrels', Scene: MarketStreet},
  {name: 'shop_interior', label: 'Shop interior', source: 'new', description: 'open-front corner shop: stocked shelves, panelled counter + till, glass display case, crates/sacks/barrel', Scene: ShopInterior},
  {name: 'fantasy_gate', label: 'Fantasy castle gate', source: 'new', description: 'twin-tower gate with portcullis + banners, glowing crystals', Scene: FantasyGate},
  {name: 'torii_path', label: 'Torii path (historical)', source: 'new', description: 'vermilion torii, big hanging paper lantern, stone lanterns, lantern string', Scene: ToriiPath},
  {name: 'sci_fi_plaza', label: 'Sci-fi plaza', source: 'new', description: 'ringed sci-fi towers, holo billboard, monorail pylons', Scene: SciFiPlaza},
  {name: 'classroom_room', label: 'Classroom interior', source: 'new', description: 'open-front classroom: chalk blackboard, teacher desk + globe, pupil desk rows, bookcase, posters, clock', Scene: Classroom},
  {name: 'waiting_room', label: 'Waiting room interior', source: 'new', description: 'open-front clinic waiting room: beam seats, reception counter, medicine cabinet, eye chart, clock', Scene: WaitingRoom},
];
