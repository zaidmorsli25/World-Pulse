// Placement of answer letters on map quiz questions.

export type Cand = { id: string; d: string; c: [number, number]; b: [[number, number], [number, number]] } | null;

/**
 * Where each answer letter goes. Big countries get the letter on top of them. Small ones (like
 * Kuwait or Lebanon) would be hidden under it, so their letter moves out to the side, away from
 * the other candidates, and a line points back to the country.
 */
export function placeBadges(cands: Cand[], W: number, H: number) {
  const ok = cands.filter(Boolean) as NonNullable<Cand>[];
  const mid = ok.length ? [ok.reduce((a, c) => a + c.c[0], 0) / ok.length, ok.reduce((a, c) => a + c.c[1], 0) / ok.length] : [W / 2, H / 2];
  const placed: [number, number][] = [];
  const out = cands.map((c) => {
    if (!c) return null;
    const w = c.b[1][0] - c.b[0][0];
    const h = c.b[1][1] - c.b[0][1];
    const small = Math.min(w, h) < 30 || w * h < 1400;
    let badge: [number, number] = [c.c[0], c.c[1]];
    if (small) {
      let ax = c.c[0] - mid[0];
      let ay = c.c[1] - mid[1];
      const len = Math.hypot(ax, ay);
      if (len < 8) [ax, ay] = [0.7, -0.7];
      else [ax, ay] = [ax / len, ay / len];
      const dist = Math.max(w, h) / 2 + 30;
      // Try 8 directions. Avoid landing on any other answer country; among the clear spots,
      // prefer pointing away from the group, and stay inside the map.
      let best = Infinity;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const p: [number, number] = [c.c[0] + dx * dist, c.c[1] + dy * dist];
        const overlaps = ok.filter((o) => o !== c && p[0] > o.b[0][0] - 10 && p[0] < o.b[1][0] + 10 && p[1] > o.b[0][1] - 10 && p[1] < o.b[1][1] + 10).length;
        const outside = p[0] < 14 || p[1] < 14 || p[0] > W - 14 || p[1] > H - 14 ? 1 : 0;
        const score = overlaps * 100 + outside * 50 - (dx * ax + dy * ay) * 10;
        if (score < best) {
          best = score;
          badge = p;
        }
      }
    }
    badge = clamp(badge, W, H);
    placed.push(badge);
    return { ...c, small, badge };
  });
  separate(placed, W, H);
  return out;
}

const GAP = 28; // letters are about 22px wide; keep a little air between them

function clamp(p: [number, number], W: number, H: number): [number, number] {
  return [Math.min(W - 14, Math.max(14, p[0])), Math.min(H - 14, Math.max(14, p[1]))];
}

/**
 * Push letters that sit too close apart until none overlap (in place). Clusters of small
 * neighbours, like the Low Countries, used to end up with letters stacked on each other.
 */
function separate(pts: [number, number][], W: number, H: number) {
  for (let round = 0; round < 60; round++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i]!;
        const b = pts[j]!;
        let dx = b[0] - a[0];
        let dy = b[1] - a[1];
        let d = Math.hypot(dx, dy);
        if (d >= GAP) continue;
        if (d < 0.01) [dx, dy, d] = [Math.cos(i + j), Math.sin(i + j), 1];
        const push = (GAP - d) / 2 + 0.5;
        const ux = dx / d;
        const uy = dy / d;
        const na = clamp([a[0] - ux * push, a[1] - uy * push], W, H);
        const nb = clamp([b[0] + ux * push, b[1] + uy * push], W, H);
        a[0] = na[0];
        a[1] = na[1];
        b[0] = nb[0];
        b[1] = nb[1];
        moved = true;
      }
    if (!moved) break;
  }
}

