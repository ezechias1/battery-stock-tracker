import type { Product, Voltage } from '../types';

const BRANDS = ['Willard', 'Raylite', 'Exide', 'Bosch', 'ACDelco', 'Trojan', 'Powabloc', 'Sabat'];
const LINES = ['Standard', 'Heavy Duty', 'Premium'];
const AH_SIZES = [35, 40, 45, 55, 60, 65, 70, 75, 80, 90, 100, 105];

// Deterministic pseudo-random so demo data is consistent each seed.
let seedCounter = 1;
function rand(min: number, max: number): number {
  seedCounter = (seedCounter * 9301 + 49297) % 233280;
  const r = seedCounter / 233280;
  return Math.floor(min + r * (max - min + 1));
}

function intakeFor(ah: number): number {
  if (ah <= 45) return rand(65000, 90000);
  if (ah <= 75) return rand(95000, 140000);
  return rand(150000, 320000);
}

export function seedProducts(): Product[] {
  seedCounter = 1; // reset for determinism
  const products: Product[] = [];

  for (const brand of BRANDS) {
    for (const line of LINES) {
      for (const ah of AH_SIZES) {
        if (products.length >= 96) break;
        // Most products are 12V; sprinkle a few 6V and 24V.
        const voltage: Voltage = ah <= 45 && products.length % 9 === 0
          ? 6
          : ah >= 90 && products.length % 11 === 0
            ? 24
            : 12;
        const intake = intakeFor(ah);
        products.push({
          id: `${brand.toLowerCase().replace(/\s+/g, '')}-${ah}-${line.charAt(0).toLowerCase()}-${products.length}`,
          name: `${brand} ${line} ${voltage}V ${ah}Ah`,
          brand,
          voltage,
          ampHours: ah,
          intakeCost: intake,
          suggestedSalePrice: Math.round(intake * 1.4),
          stockOnHand: rand(5, 25),
        });
      }
    }
  }

  // Top up to exactly 100 with variants.
  while (products.length < 100) {
    const base = products[products.length - 50];
    const intake = base.intakeCost + rand(1000, 5000);
    products.push({
      ...base,
      id: `${base.id}-v${products.length}`,
      name: `${base.brand} ${base.name.split(' ').slice(1).join(' ')} +`,
      intakeCost: intake,
      suggestedSalePrice: Math.round(intake * 1.4),
      stockOnHand: rand(5, 25),
    });
  }

  // Force 5 products to low stock for demo realism.
  for (let i = 0; i < 5; i++) products[i * 17].stockOnHand = rand(1, 4);

  return products;
}
