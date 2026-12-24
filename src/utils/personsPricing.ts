export interface PersonsPricingConfig {
  enabled: boolean;
  /** Authoritative 2-person menu price in PKR */
  baseTwoPersonPrice: number;
  /** Minimum selectable persons (default: 1) */
  minPersons: number;
  /** Maximum selectable persons (default: 6) */
  maxPersons: number;
  /** Always defaults to 1 person */
  defaultPersons: number;
  /** Optional custom price overrides keyed by person count (e.g. { 3: 1900 }) */
  customPrices?: Record<number, number>;
}

/**
 * Computes exact price per person from the authoritative 2-person base price.
 */
export function getPricePerPerson(config: PersonsPricingConfig): number {
  return config.baseTwoPersonPrice / 2;
}

/**
 * Computes the rounded PKR price for a selected number of persons.
 * Formula: Math.round((baseTwoPersonPrice / 2) * selectedPersons)
 * Uses customPrices[selectedPersons] when configured by an admin.
 */
export function calculatePersonsPrice(
  config: PersonsPricingConfig,
  selectedPersons: number
): number {
  const clamped = Math.max(
    config.minPersons || 1,
    Math.min(config.maxPersons || 6, Math.round(selectedPersons))
  );
  const custom = config.customPrices?.[clamped];
  if (typeof custom === 'number' && custom > 0) {
    return Math.round(custom);
  }
  return Math.round((config.baseTwoPersonPrice / 2) * clamped);
}

/**
 * Builds the full serving-size price breakdown (minPersons..maxPersons).
 */
export function buildPersonsPriceTable(
  config: PersonsPricingConfig
): { persons: number; label: string; price: number }[] {
  const min = Math.max(1, config.minPersons || 1);
  const max = Math.max(min, config.maxPersons || 6);
  const rows: { persons: number; label: string; price: number }[] = [];
  for (let p = min; p <= max; p++) {
    rows.push({
      persons: p,
      label: p === 1 ? '1 Person' : `${p} Persons`,
      price: calculatePersonsPrice(config, p),
    });
  }
  return rows;
}
