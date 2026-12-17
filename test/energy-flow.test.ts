import { expect, it } from 'vitest';
import { computeFlows } from '../src/energy-flow';

const zero = {
  solarToHome: 0, solarToBattery: 0, solarToGrid: 0, batteryToHome: 0, batteryToGrid: 0, gridToHome: 0, gridToBattery: 0,
};

it.each([
  ['sunny, charging', [2400, 660, 0, 1740], { solarToHome: 660, solarToBattery: 1740 }],
  ['sunny, exporting', [5000, 500, -3500, 1000], { solarToHome: 500, solarToBattery: 1000, solarToGrid: 3500 }],
  ['cloudy, battery helps', [1313, 2915, 0, -1602], { solarToHome: 1313, batteryToHome: 1602 }],
  ['night, grid charges battery', [0, 800, 6800, 6000], { gridToHome: 800, gridToBattery: 6000 }],
  ['battery sells', [0, 400, -2600, -3000], { batteryToHome: 400, batteryToGrid: 2600 }],
  ['inverter standby draw', [-5, 300, 300, 0], { gridToHome: 300 }],
  ['readings out of step', [1000, 200, 0, 0], { solarToHome: 200 }],
])('%s', (_name, [solar, home, grid, battery], expected) => {
  expect(computeFlows({ solar, home, grid, battery })).toEqual({ ...zero, ...expected });
});
