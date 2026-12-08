export type TowerId = 'A' | 'B';
export type ApartmentStatus = 'Available' | 'Reserved' | 'Sold';
export type ResidenceTier = 'Residence' | 'Sky Collection' | 'Penthouse';
export type FloorNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
export type PlanLayoutId = '2-bed-residence' | '3-bed-corner' | '3-bed-garden';

export interface Apartment {
  id: string;
  tower: TowerId;
  floor: FloorNumber;
  tier: ResidenceTier;
  type: string;
  area: string;
  areaSqFt: number;
  beds: number;
  baths: number;
  balconies: number;
  status: ApartmentStatus;
  price: string;
  planId: PlanLayoutId;
  aspect: string;
}

interface LayoutTemplate {
  type: string;
  areaSqFt: number;
  beds: number;
  baths: number;
  balconies: number;
  planId: PlanLayoutId;
  basePriceCr: number;
}

const layouts: LayoutTemplate[] = [
  { type: '2 Bed Residence', areaSqFt: 1460, beds: 2, baths: 2, balconies: 1, planId: '2-bed-residence', basePriceCr: 2.35 },
  { type: '3 Bed Corner', areaSqFt: 2180, beds: 3, baths: 3, balconies: 2, planId: '3-bed-corner', basePriceCr: 3.45 },
  { type: '3 Bed Garden', areaSqFt: 2040, beds: 3, baths: 3, balconies: 2, planId: '3-bed-garden', basePriceCr: 3.25 },
];

function formatPriceCr(cr: number): string {
  return `₹${cr.toFixed(2)} Cr`;
}

const demoUnits: Apartment[] = [];

// Demonstration inventory for the interactive prototype. Replace with developer-approved inventory before sale.
for (const tower of ['A', 'B'] as const) {
  for (let floor = 1; floor <= 15; floor += 1) {
    if (floor === 10) continue; // Keep the showcase residences on Level 10 below.
    const tier: ResidenceTier = floor === 15 ? 'Penthouse' : floor >= 12 ? 'Sky Collection' : 'Residence';
    const suffix = String(floor).padStart(2, '0');

    for (let unitIdx = 0; unitIdx < 2; unitIdx += 1) {
      const templateIdx = (floor + unitIdx + (tower === 'B' ? 1 : 0)) % layouts.length;
      const layout = layouts[templateIdx];
      const isPenthouse = floor === 15;
      const areaSqFt = isPenthouse
        ? unitIdx === 0 ? 3250 : 2980
        : layout.areaSqFt + (floor >= 12 ? 120 : 0);
      const priceCr = (isPenthouse ? 5.15 - unitIdx * 0.35 : layout.basePriceCr + floor * 0.045);

      const statusSeed = (floor * 3 + unitIdx * 5 + (tower === 'B' ? 2 : 0)) % 9;
      const status: ApartmentStatus =
        statusSeed === 0 ? 'Sold' : statusSeed === 4 ? 'Reserved' : 'Available';

      demoUnits.push({
        id: `${tower}-${suffix}0${unitIdx + 1}`,
        tower,
        floor: floor as FloorNumber,
        tier,
        type: isPenthouse ? (unitIdx === 0 ? 'Sky Penthouse Corner' : 'Sky Penthouse Garden') : layout.type,
        area: `${areaSqFt.toLocaleString('en-IN')} sq.ft.`,
        areaSqFt,
        beds: layout.beds,
        baths: layout.baths,
        balconies: isPenthouse ? 3 : layout.balconies,
        status,
        price: formatPriceCr(priceCr),
        planId: isPenthouse ? (unitIdx === 0 ? '3-bed-corner' : '3-bed-garden') : layout.planId,
        aspect: unitIdx === 0 ? (tower === 'A' ? 'East · Garden Plaza' : 'West · Skyline') : (tower === 'A' ? 'South-East · Courtyard' : 'North-West · Lake View'),
      });
    }
  }
}

const allUnits: Apartment[] = [
  ...demoUnits,
  { id: 'A-1001', tower: 'A', floor: 10, tier: 'Residence', type: '3 Bed Corner', area: '2,180 sq.ft.', areaSqFt: 2180, beds: 3, baths: 3, balconies: 2, status: 'Available', price: '₹3.90 Cr', planId: '3-bed-corner', aspect: 'East · Garden Plaza' },
  { id: 'A-1002', tower: 'A', floor: 10, tier: 'Residence', type: '2 Bed Residence', area: '1,460 sq.ft.', areaSqFt: 1460, beds: 2, baths: 2, balconies: 1, status: 'Available', price: '₹2.80 Cr', planId: '2-bed-residence', aspect: 'South-East · Courtyard' },
  { id: 'B-1001', tower: 'B', floor: 10, tier: 'Residence', type: '3 Bed Garden', area: '2,040 sq.ft.', areaSqFt: 2040, beds: 3, baths: 3, balconies: 2, status: 'Reserved', price: '₹3.70 Cr', planId: '3-bed-garden', aspect: 'West · Skyline' },
  { id: 'B-1002', tower: 'B', floor: 10, tier: 'Residence', type: '2 Bed Residence', area: '1,460 sq.ft.', areaSqFt: 1460, beds: 2, baths: 2, balconies: 1, status: 'Sold', price: '₹2.78 Cr', planId: '2-bed-residence', aspect: 'North-West · Lake View' },
];

export const apartments: Apartment[] = allUnits.sort(
  (a, b) => a.floor - b.floor || a.tower.localeCompare(b.tower) || a.id.localeCompare(b.id)
);

export const INVENTORY_METADATA = {
  totalFloors: 15,
  towers: ['A', 'B'] as readonly TowerId[],
  isCompleteInventory: true,
  isDemonstrationData: true,
  totalApartments: apartments.length,
  note: 'Conceptual demonstration inventory across both towers. Confirm availability, areas, pricing and plans with the developer before publication.',
} as const;

export function getApartmentsByFloor(floor: number, tower?: TowerId): Apartment[] {
  return apartments.filter((apt) => apt.floor === floor && (tower ? apt.tower === tower : true));
}
