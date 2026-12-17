/** Watts. Grid: positive = import. Battery: positive = charging. */
export interface Totals { solar: number; home: number; grid: number; battery: number }

export interface Flows {
  solarToHome: number; solarToBattery: number; solarToGrid: number;
  batteryToHome: number; batteryToGrid: number;
  gridToHome: number; gridToBattery: number;
}

/**
 * Splits four measured totals into flows between them. Solar feeds the home first,
 * then the battery, then the grid. Each flow is capped by what both ends measured,
 * so readings taken at slightly different moments never invent power.
 */
export function computeFlows(t: Totals): Flows {
  let solar = Math.max(t.solar, 0);
  let home = Math.max(t.home, 0);
  let charge = Math.max(t.battery, 0);
  let discharge = Math.max(-t.battery, 0);
  let imported = Math.max(t.grid, 0);
  let exported = Math.max(-t.grid, 0);

  const solarToHome = Math.min(solar, home);
  solar -= solarToHome;
  home -= solarToHome;
  const solarToBattery = Math.min(solar, charge);
  solar -= solarToBattery;
  charge -= solarToBattery;
  const solarToGrid = Math.min(solar, exported);
  exported -= solarToGrid;

  const batteryToHome = Math.min(discharge, home);
  discharge -= batteryToHome;
  home -= batteryToHome;
  const batteryToGrid = Math.min(discharge, exported);

  const gridToHome = Math.min(imported, home);
  imported -= gridToHome;
  const gridToBattery = Math.min(imported, charge);

  return { solarToHome, solarToBattery, solarToGrid, batteryToHome, batteryToGrid, gridToHome, gridToBattery };
}
