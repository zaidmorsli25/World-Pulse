/** Flags that are almost impossible to tell apart at small size, so they never appear together as choices. */
const TWINS: [string, string][] = [
  ["NLD", "LUX"],
  ["ROU", "TCD"],
  ["ROU", "MDA"],
  ["ROU", "AND"],
  ["IDN", "MCO"],
  ["IDN", "SGP"],
  ["AUS", "NZL"],
  ["SEN", "MLI"],
  ["GIN", "MLI"],
  ["SVK", "SVN"],
];
export const flagTwins = (a: string, b: string): boolean => TWINS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
