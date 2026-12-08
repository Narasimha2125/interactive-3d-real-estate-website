import { PlanLayoutId } from '../data/apartments';
import type { RoomName } from './Panorama';

export type RoomKind =
  | 'living'
  | 'dining'
  | 'kitchen'
  | 'primary-bed'
  | 'bed'
  | 'bath'
  | 'terrace'
  | 'balcony';

export type FloorFinish = 'oak' | 'marble' | 'stone' | 'deck';

export interface ApartmentRoom {
  id: string;
  name: string;
  kind: RoomKind;
  x: number;
  z: number;
  w: number;
  d: number;
  areaSqFt: number;
  finish: FloorFinish;
  finishesLabel: string;
  description: string;
  panoramaRoom?: RoomName;
}

export interface WallSegment {
  x: number;
  z: number;
  w: number;
  d: number;
  isExterior?: boolean;
  hasWindow?: boolean;
}

export interface ApartmentLayoutSpec {
  id: PlanLayoutId;
  label: string;
  footprint: [number, number];
  rooms: ApartmentRoom[];
  walls: WallSegment[];
}

export const APARTMENT_LAYOUTS: Record<PlanLayoutId, ApartmentLayoutSpec> = {
  '2-bed-residence': {
    id: '2-bed-residence',
    label: '2 Bed Residence',
    footprint: [8.4, 6.6],
    rooms: [
      {
        id: 'living-dining',
        name: 'Living & Dining',
        kind: 'living',
        x: -1.8,
        z: 0.75,
        w: 4.3,
        d: 3.1,
        areaSqFt: 420,
        finish: 'oak',
        finishesLabel: 'European white oak · Floor-to-ceiling glazing',
        description: 'Sunlit open-plan living and formal dining opening directly onto the private balcony.',
        panoramaRoom: 'Living + kitchen',
      },
      {
        id: 'kitchen',
        name: 'Kitchen',
        kind: 'kitchen',
        x: -2.4,
        z: -1.85,
        w: 3.1,
        d: 2.0,
        areaSqFt: 165,
        finish: 'marble',
        finishesLabel: 'Honed travertine · Fluted oak cabinetry',
        description: 'Bespoke L-shaped kitchen with marble island counter, concealed appliances, and breakfast bar.',
        panoramaRoom: 'Living + kitchen',
      },
      {
        id: 'primary-suite',
        name: 'Primary Suite',
        kind: 'primary-bed',
        x: 2.15,
        z: -1.55,
        w: 3.5,
        d: 2.6,
        areaSqFt: 265,
        finish: 'oak',
        finishesLabel: 'Warm oak plank · Built-in walnut wardrobe',
        description: 'Generous king-sized suite with bespoke joinery, bedside lighting, and serene acoustic glazing.',
        panoramaRoom: 'Bedroom',
      },
      {
        id: 'primary-bath',
        name: 'En-Suite Bath',
        kind: 'bath',
        x: -0.15,
        z: -1.85,
        w: 1.35,
        d: 2.0,
        areaSqFt: 80,
        finish: 'stone',
        finishesLabel: 'Bottega marble · Brushed brass fittings',
        description: 'Spa-inspired en-suite with floating vanity, rain shower enclosure, and backlit mirror.',
      },
      {
        id: 'bedroom-02',
        name: 'Bedroom 02',
        kind: 'bed',
        x: 2.35,
        z: 1.05,
        w: 3.1,
        d: 2.4,
        areaSqFt: 205,
        finish: 'oak',
        finishesLabel: 'Warm oak plank · Integrated study desk',
        description: 'Well-proportioned guest bedroom with wardrobe storage and dedicated reading corner.',
        panoramaRoom: 'Bedroom',
      },
      {
        id: 'guest-bath',
        name: 'Guest Bath',
        kind: 'bath',
        x: 0.45,
        z: 1.65,
        w: 1.15,
        d: 1.35,
        areaSqFt: 65,
        finish: 'stone',
        finishesLabel: 'Honed limestone · Frameless glass shower',
        description: 'Powder and guest bathroom positioned conveniently off the central gallery.',
      },
      {
        id: 'balcony',
        name: 'Private Balcony',
        kind: 'balcony',
        x: -1.8,
        z: 2.78,
        w: 4.3,
        d: 0.95,
        areaSqFt: 130,
        finish: 'deck',
        finishesLabel: 'Teak decking · Laminated glass balustrade',
        description: 'Sheltered outdoor balcony with lounge seating and panoramic skyline views.',
      },
    ],
    walls: [
      // Back & side exterior walls
      { x: 0, z: -2.92, w: 8.1, d: 0.14, isExterior: true, hasWindow: true },
      { x: -4.02, z: -0.25, w: 0.14, d: 5.4, isExterior: true, hasWindow: true },
      { x: 4.02, z: -0.25, w: 0.14, d: 5.4, isExterior: true, hasWindow: true },
      // Interior partitions with doorway gaps
      { x: -0.85, z: -1.85, w: 0.1, d: 1.9 },
      { x: 0.42, z: -1.65, w: 0.1, d: 1.5 },
      { x: 2.2, z: -0.22, w: 3.3, d: 0.1 },
      { x: 0.72, z: 0.72, w: 0.1, d: 1.7 },
    ],
  },

  '3-bed-corner': {
    id: '3-bed-corner',
    label: '3 Bed Corner',
    footprint: [10.2, 7.6],
    rooms: [
      {
        id: 'living-dining',
        name: 'Corner Living & Dining',
        kind: 'living',
        x: -2.15,
        z: 0.8,
        w: 4.9,
        d: 3.4,
        areaSqFt: 540,
        finish: 'oak',
        finishesLabel: 'Herringbone oak · Dual-aspect corner glass',
        description: 'Expansive dual-aspect reception and 6-seat dining room bathed in natural light.',
        panoramaRoom: 'Living + kitchen',
      },
      {
        id: 'kitchen',
        name: 'Gourmet Kitchen',
        kind: 'kitchen',
        x: -2.7,
        z: -2.05,
        w: 3.8,
        d: 2.2,
        areaSqFt: 215,
        finish: 'marble',
        finishesLabel: 'Calacatta marble island · Champagne bronze',
        description: 'Chef-grade open kitchen with waterfall stone island, tall pantry, and breakfast stools.',
        panoramaRoom: 'Living + kitchen',
      },
      {
        id: 'primary-suite',
        name: 'Primary Suite',
        kind: 'primary-bed',
        x: 2.55,
        z: -1.9,
        w: 3.9,
        d: 2.6,
        areaSqFt: 315,
        finish: 'oak',
        finishesLabel: 'Warm oak · Walk-in dressing joinery',
        description: 'Corner master suite with king bed, upholstered bench, dressing wardrobe, and calm views.',
        panoramaRoom: 'Bedroom',
      },
      {
        id: 'primary-bath',
        name: 'Primary Spa Bath',
        kind: 'bath',
        x: 0.0,
        z: -2.05,
        w: 1.5,
        d: 2.2,
        areaSqFt: 110,
        finish: 'stone',
        finishesLabel: 'Bookmatched marble · Freestanding soaking tub',
        description: 'Private sanctuary featuring a soaking tub, double vanity, and walk-in rain shower.',
      },
      {
        id: 'bedroom-02',
        name: 'Bedroom 02',
        kind: 'bed',
        x: 2.95,
        z: 0.85,
        w: 3.1,
        d: 2.5,
        areaSqFt: 225,
        finish: 'oak',
        finishesLabel: 'European oak · Built-in wardrobe',
        description: 'Spacious secondary bedroom with queen bed, warm bedside lamps, and garden outlook.',
        panoramaRoom: 'Bedroom',
      },
      {
        id: 'bedroom-03',
        name: 'Bedroom 03 / Study',
        kind: 'bed',
        x: 0.85,
        z: 1.05,
        w: 1.35,
        d: 2.1,
        areaSqFt: 185,
        finish: 'oak',
        finishesLabel: 'European oak · Convertible guest suite',
        description: 'Flexible third bedroom or private home office with acoustic glazing.',
      },
      {
        id: 'shared-bath',
        name: 'Guest Bath',
        kind: 'bath',
        x: 0.85,
        z: -0.45,
        w: 1.35,
        d: 1.15,
        areaSqFt: 85,
        finish: 'stone',
        finishesLabel: 'Honed travertine · Brass hardware',
        description: 'Full guest bathroom serving Bedrooms 02 and 03.',
      },
      {
        id: 'corner-balcony',
        name: 'Wrap-Around Balcony',
        kind: 'balcony',
        x: -2.15,
        z: 3.05,
        w: 5.1,
        d: 1.05,
        areaSqFt: 240,
        finish: 'deck',
        finishesLabel: 'Outdoor porcelain · Glass balustrade',
        description: 'Generous corner terrace designed for evening entertaining and sunset views.',
      },
    ],
    walls: [
      { x: 0, z: -3.28, w: 9.6, d: 0.14, isExterior: true, hasWindow: true },
      { x: -4.75, z: -0.3, w: 0.14, d: 6.0, isExterior: true, hasWindow: true },
      { x: 4.75, z: -0.3, w: 0.14, d: 6.0, isExterior: true, hasWindow: true },
      { x: -0.78, z: -2.05, w: 0.1, d: 2.1 },
      { x: 0.72, z: -2.0, w: 0.1, d: 2.1 },
      { x: 2.6, z: -0.48, w: 3.9, d: 0.1 },
      { x: 1.48, z: 0.85, w: 0.1, d: 2.4 },
    ],
  },

  '3-bed-garden': {
    id: '3-bed-garden',
    label: '3 Bed Garden',
    footprint: [9.8, 8.2],
    rooms: [
      {
        id: 'living-dining',
        name: 'Garden Living & Dining',
        kind: 'living',
        x: -1.95,
        z: 0.35,
        w: 4.6,
        d: 3.1,
        areaSqFt: 465,
        finish: 'oak',
        finishesLabel: 'Warm oak · Seamless terrace sliders',
        description: 'Open living and dining pavilion flowing directly out to the landscaped garden terrace.',
        panoramaRoom: 'Living + kitchen',
      },
      {
        id: 'kitchen',
        name: 'Open Kitchen',
        kind: 'kitchen',
        x: -2.55,
        z: -2.25,
        w: 3.4,
        d: 2.0,
        areaSqFt: 185,
        finish: 'marble',
        finishesLabel: 'Quartzite counter · Fluted timber island',
        description: 'Contemporary kitchen with stone island, integrated appliances, and garden sightlines.',
        panoramaRoom: 'Living + kitchen',
      },
      {
        id: 'primary-suite',
        name: 'Primary Suite',
        kind: 'primary-bed',
        x: 2.4,
        z: -2.0,
        w: 3.6,
        d: 2.5,
        areaSqFt: 285,
        finish: 'oak',
        finishesLabel: 'European oak · Custom linen headboard',
        description: 'Tranquil primary bedroom with king bed, full-height wardrobe, and en-suite access.',
        panoramaRoom: 'Bedroom',
      },
      {
        id: 'primary-bath',
        name: 'En-Suite Bath',
        kind: 'bath',
        x: -0.05,
        z: -2.25,
        w: 1.45,
        d: 2.0,
        areaSqFt: 95,
        finish: 'stone',
        finishesLabel: 'Travertine stone · Soaking tub & rain shower',
        description: 'Luxury en-suite bath with natural stone vanity and freestanding tub.',
      },
      {
        id: 'bedroom-02',
        name: 'Bedroom 02',
        kind: 'bed',
        x: 2.7,
        z: 0.55,
        w: 3.0,
        d: 2.35,
        areaSqFt: 210,
        finish: 'oak',
        finishesLabel: 'Warm oak · Garden-facing window',
        description: 'Bright second bedroom overlooking the private landscaped terrace.',
        panoramaRoom: 'Bedroom',
      },
      {
        id: 'bedroom-03',
        name: 'Bedroom 03',
        kind: 'bed',
        x: 0.75,
        z: 0.65,
        w: 1.3,
        d: 2.1,
        areaSqFt: 180,
        finish: 'oak',
        finishesLabel: 'Warm oak · Study & guest layout',
        description: 'Quiet third bedroom ideal for family or a sunlit studio.',
      },
      {
        id: 'guest-bath',
        name: 'Guest Bath',
        kind: 'bath',
        x: 0.75,
        z: -0.75,
        w: 1.3,
        d: 1.0,
        areaSqFt: 75,
        finish: 'stone',
        finishesLabel: 'Honed limestone · Brushed gold fixtures',
        description: 'Guest bathroom with walk-in shower and stone vanity.',
      },
      {
        id: 'garden-terrace',
        name: 'Landscaped Garden Terrace',
        kind: 'terrace',
        x: -0.1,
        z: 2.85,
        w: 8.6,
        d: 1.85,
        areaSqFt: 380,
        finish: 'deck',
        finishesLabel: 'Teak decking · Planter beds & outdoor lounge',
        description: 'Signature private sky-garden terrace with lush greenery, outdoor sofa, and dining deck.',
      },
    ],
    walls: [
      { x: 0, z: -3.38, w: 9.1, d: 0.14, isExterior: true, hasWindow: true },
      { x: -4.5, z: -0.75, w: 0.14, d: 5.3, isExterior: true, hasWindow: true },
      { x: 4.5, z: -0.75, w: 0.14, d: 5.3, isExterior: true, hasWindow: true },
      { x: -0.8, z: -2.25, w: 0.1, d: 1.9 },
      { x: 0.65, z: -2.2, w: 0.1, d: 2.0 },
      { x: 2.45, z: -0.68, w: 3.7, d: 0.1 },
      { x: 1.35, z: 0.55, w: 0.1, d: 2.2 },
    ],
  },
};
