/**
 * Keeps the Tab key inside the window (lesson, drill, crisis, briefing) that covers the screen.
 *
 * Returns which control should get focus next, or null to let the browser move focus normally.
 * `inside` is false when focus is still on something hidden behind the window.
 */
export function trapTarget<T>(controls: T[], active: T | null, inside: boolean, shift: boolean): T | null {
  if (!controls.length) return null;
  const first = controls[0]!;
  const last = controls[controls.length - 1]!;
  if (!inside) return shift ? last : first;
  if (shift && active === first) return last;
  if (!shift && active === last) return first;
  return null;
}
