/** Hong Kong and Macau are parts of China, so they do not count as countries on its border. */
const NOT_COUNTRIES = new Set(["HKG", "MAC"]);

/** The countries that share a land border with `c`, leaving out map entries that are not countries. */
export const neighboursOf = <T>(c: { borders: string[] }, byId: Map<string, T>): T[] =>
  c.borders.filter((id) => !NOT_COUNTRIES.has(id)).map((id) => byId.get(id)).filter((x): x is T => x !== undefined);
