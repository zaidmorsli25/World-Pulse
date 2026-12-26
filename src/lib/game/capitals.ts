/**
 * True when a capital quiz would answer itself, because the capital and the country share a name
 * ("What is the capital of Vatican City?", "Guatemala": "Guatemala City", "Tunisia": "Tunis").
 */
export function capitalGivesItselfAway(c: { name: string; capital: string | null }): boolean {
  if (!c.capital) return false;
  const name = c.name.toLowerCase();
  const capital = c.capital.toLowerCase();
  return name.includes(capital) || capital.includes(name);
}
