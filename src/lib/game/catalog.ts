import type { Rarity, Slot } from "../types";
import type { DeskId } from "./desks";

export interface ShopItem {
  id: string;
  name: string;
  slot: Slot;
  rarity: Rarity;
  price: number;
  /** Minimum rank index required to buy (0 = Recruit). */
  minRank: number;
  /** Granted for free when the player reaches `minRank`. */
  rankReward?: boolean;
  /** Granted when the player reaches this mastery level in a desk (never sold). */
  deskReward?: { desk: DeskId; level: number };
  /** Only found in gold dossier chests (never sold). */
  chestOnly?: boolean;
  /** Owned by every new player. */
  starter?: boolean;
  description: string;
  /** Renderer key + main colour used by the SVG art. */
  art: string;
  color: string;
  accent?: string;
}

const i = (x: ShopItem) => x;

/** One reward per desk at mastery levels 3, 6 and 10. Colours follow each desk's palette. */
function deskRewards(): ShopItem[] {
  type R = [Slot, string, string, string, string, string?];
  const table: Record<DeskId, [R, R, R]> = {
    security: [["accessory", "Sentinel Pin", "Worn by analysts who can read a military build-up.", "pin", "#e5484d"], ["display", "Attack Submarine Model", "A silent hunter for your shelf.", "sub", "#3a4450", "#e5484d"], ["outfit", "Joint Staff Regalia", "Dress uniform of the Security desk's top analysts.", "uniform", "#2a1418", "#ff8a8d"]],
    diplomacy: [["accessory", "Envoy's Lapel Pin", "Small, blue and recognised in every foreign ministry.", "pin", "#3e8ed0"], ["globe", "Ambassador's Armillary", "A brass sphere for plotting grand strategy.", "armillary", "#3e8ed0", "#e7b93b"], ["accessory", "Plenipotentiary Sash", "Only for those trusted to sign on their country's behalf.", "sash", "#12325e", "#86c3ff"]],
    economy: [["accessory", "Market Ticker Tie", "Gold silk patterned with tiny stock charts.", "tie", "#e0a526"], ["display", "Container Ship Model", "Carries the world's trade, one box at a time.", "ship", "#2f5d8a", "#e0a526"], ["outfit", "Central Banker's Suit", "Charcoal pinstripe for moving markets with a single sentence.", "suit", "#2b2a26", "#ffd76a"]],
    energy: [["accessory", "Pipeline Pin", "A tiny valve wheel in burnished bronze.", "pin", "#a0662f"], ["display", "LNG Carrier Model", "Four spherical tanks of super-cooled gas.", "ship", "#e8e2d4", "#a0662f"], ["outfit", "Energy Envoy Field Jacket", "Rugged, oil-proof and fit for a Gulf negotiation.", "field", "#4a3220", "#e4a86b"]],
    tech: [["headwear", "Secure Comms Headset", "Encrypted end to end. Probably.", "headset", "#241b3d", "#b9a3ff"], ["display", "Spy Satellite Model", "Watches the world from low orbit.", "satellite", "#cfd6dd", "#7c5cd6"], ["monitor", "Cyber Command Wall", "A wall of live threat feeds.", "wall", "#140f26", "#b9a3ff"]],
    power: [["flag", "Campaign Pennant", "From a rally you correctly called.", "pennant", "#d6409f"], ["display", "Speaker's Gavel", "Order! Order!", "gavel", "#5a2a44", "#ff92cf"], ["headwear", "Statesman's Laurel", "For analysts who can read any election.", "laurel", "#e7b93b"]],
    humanitarian: [["accessory", "Relief Worker Lanyard", "Access to the front line of the response.", "lanyard", "#12a594"], ["plant", "Olive Tree of Peace", "Slow-growing, deep-rooted and patient.", "olive", "#6e9a5a", "#12a594"], ["display", "Crystal Peace Dove", "A glass dove that catches the morning light.", "dove", "#d9fbf5", "#12a594"]],
    tradecraft: [["accessory", "Analyst's Spectacles", "See the evidence, not the spin.", "glasses", "#5b6b82"], ["pet", "Night-Desk Owl", "Wise, patient and awake when the cables arrive.", "owl", "#7a6a55", "#b7c6dc"], ["headwear", "Spymaster's Fedora", "Worn by those who weigh every source.", "fedora", "#1b2230", "#b7c6dc"]],
  };
  const rarity: Rarity[] = ["rare", "epic", "legendary"];
  const out: ShopItem[] = [];
  for (const [desk, rows] of Object.entries(table) as [DeskId, [R, R, R]][])
    rows.forEach(([slot, name, description, art, color, accent], k) => {
      const level = [3, 6, 10][k];
      out.push({ id: `desk-${desk}-${level}`, name, slot, rarity: rarity[k], price: 0, minRank: 0, deskReward: { desk, level }, description: `${description} Earned at ${desk === "tradecraft" ? "Tradecraft" : desk[0].toUpperCase() + desk.slice(1)} desk level ${level}.`, art, color, accent });
    });
  return out;
}

export const CATALOG: ShopItem[] = [
  // ---------------------------------------------------------------- outfits
  i({ id: "outfit-casual", name: "Field Notes Sweater", slot: "outfit", rarity: "common", price: 0, minRank: 0, starter: true, description: "Comfortable knitwear for early-morning reading.", art: "sweater", color: "#5b7fa6" }),
  i({ id: "outfit-blazer", name: "Analyst Blazer", slot: "outfit", rarity: "common", price: 120, minRank: 0, description: "A crisp blazer for your first briefings.", art: "blazer", color: "#3d4f66", accent: "#e8e2d4" }),
  i({ id: "outfit-navy-suit", name: "Navy Two-Piece Suit", slot: "outfit", rarity: "uncommon", price: 250, minRank: 0, description: "Tailored navy suit, the summit classic.", art: "suit", color: "#1f2f4f", accent: "#c94c4c" }),
  i({ id: "outfit-field-jacket", name: "Correspondent Field Jacket", slot: "outfit", rarity: "uncommon", price: 300, minRank: 1, description: "Many pockets, all of them full of notebooks.", art: "field", color: "#6b7a4b", accent: "#d8c99b" }),
  i({ id: "outfit-dress-uniform", name: "Ceremonial Dress Uniform", slot: "outfit", rarity: "rare", price: 600, minRank: 2, description: "Military-style parade uniform with gold piping. Purely ceremonial.", art: "uniform", color: "#2c3e2d", accent: "#e0b84a" }),
  i({ id: "outfit-diplomat", name: "Diplomatic Morning Coat", slot: "outfit", rarity: "rare", price: 700, minRank: 3, description: "Formal coat for treaty signings.", art: "suit", color: "#22252b", accent: "#9aa7b8" }),
  i({ id: "outfit-admiral", name: "Naval Dress Whites", slot: "outfit", rarity: "epic", price: 1200, minRank: 5, description: "Brilliant white naval-style dress uniform.", art: "uniform", color: "#f1f1ee", accent: "#d4a73a" }),
  i({ id: "outfit-strategist", name: "Midnight Strategist Suit", slot: "outfit", rarity: "legendary", price: 2500, minRank: 7, description: "Deep midnight suit with a subtle star-map lining.", art: "suit", color: "#151a3a", accent: "#ffd76a" }),
  i({ id: "outfit-officer", name: "Diplomatic Officer Suit", slot: "outfit", rarity: "rare", price: 0, minRank: 5, rankReward: true, description: "Awarded on promotion to Diplomatic Officer.", art: "suit", color: "#2e4057", accent: "#7fb7be" }),
  i({ id: "outfit-global", name: "Global Strategist Regalia", slot: "outfit", rarity: "legendary", price: 0, minRank: 9, rankReward: true, description: "The highest honour in WorldPulse.", art: "uniform", color: "#3b1f5c", accent: "#ffd76a" }),

  // ---------------------------------------------------------------- headwear
  i({ id: "hw-fedora", name: "Foreign Desk Fedora", slot: "headwear", rarity: "uncommon", price: 220, minRank: 0, description: "Old-school correspondent style.", art: "fedora", color: "#5a4632" }),
  i({ id: "hw-beret", name: "Blue Beret", slot: "headwear", rarity: "uncommon", price: 200, minRank: 1, description: "A sky-blue beret.", art: "beret", color: "#4a90d9" }),
  i({ id: "hw-headset", name: "Comms Headset", slot: "headwear", rarity: "rare", price: 450, minRank: 2, description: "Always on the line with the situation room.", art: "headset", color: "#2b2f36", accent: "#57d38c" }),
  i({ id: "hw-officer-cap", name: "Officer's Peaked Cap", slot: "headwear", rarity: "rare", price: 500, minRank: 3, description: "Peaked cap with a gold band. Ceremonial.", art: "cap", color: "#1f2a3a", accent: "#e0b84a" }),
  i({ id: "hw-laurel", name: "Golden Laurel", slot: "headwear", rarity: "legendary", price: 2000, minRank: 8, description: "For scholars of world affairs.", art: "laurel", color: "#e7b93b" }),

  // ---------------------------------------------------------------- accessories
  i({ id: "acc-lanyard", name: "Press Lanyard", slot: "accessory", rarity: "common", price: 60, minRank: 0, description: "Access all areas (almost).", art: "lanyard", color: "#d64545" }),
  i({ id: "acc-glasses", name: "Reading Glasses", slot: "accessory", rarity: "common", price: 80, minRank: 0, description: "For the fine print in trade agreements.", art: "glasses", color: "#222" }),
  i({ id: "acc-tie-red", name: "Summit Red Tie", slot: "accessory", rarity: "common", price: 90, minRank: 0, description: "A confident red tie.", art: "tie", color: "#b8323a" }),
  i({ id: "acc-earpiece", name: "Security Earpiece", slot: "accessory", rarity: "uncommon", price: 180, minRank: 1, description: "Coiled earpiece. Very serious.", art: "earpiece", color: "#cfd6dd" }),
  i({ id: "acc-observer-pin", name: "Observer Pin", slot: "accessory", rarity: "uncommon", price: 0, minRank: 1, rankReward: true, description: "Awarded on promotion to Observer.", art: "pin", color: "#4aa3df" }),
  i({ id: "acc-medal", name: "Service Medal", slot: "accessory", rarity: "rare", price: 550, minRank: 3, description: "Recognition for dedicated study.", art: "medal", color: "#e0b84a", accent: "#3a6ea5" }),
  i({ id: "acc-sash", name: "Diplomatic Sash", slot: "accessory", rarity: "epic", price: 1100, minRank: 5, description: "Worn at state receptions.", art: "sash", color: "#6a2c91", accent: "#ffd76a" }),

  // ---------------------------------------------------------------- HQ building rooms (the Office and Library are free)
  i({ id: "room-situation", name: "Situation Room", slot: "room", rarity: "rare", price: 300, minRank: 0, description: "Screens that track every story on the map, region by region.", art: "situation", color: "#1a2433" }),
  i({ id: "room-briefing", name: "Briefing Room", slot: "room", rarity: "epic", price: 450, minRank: 1, description: "Practise telling facts from claims and opinions, the core skill of reading the news.", art: "briefing", color: "#3a4f7a" }),
  i({ id: "room-rooftop", name: "Rooftop Observatory", slot: "room", rarity: "legendary", price: 700, minRank: 2, description: "A telescope over the world's capitals. How many can you name?", art: "rooftop", color: "#2d86cc" }),

  // ---------------------------------------------------------------- HQ backgrounds
  i({ id: "bg-basement", name: "Basement Office", slot: "background", rarity: "common", price: 0, minRank: 0, starter: true, description: "Humble beginnings, with a small window.", art: "basement", color: "#5d6b7a" }),
  i({ id: "bg-city", name: "City Skyline Office", slot: "background", rarity: "uncommon", price: 300, minRank: 0, description: "A view over a glittering capital.", art: "city", color: "#3f5f8a" }),
  i({ id: "bg-harbor", name: "Harbour View", slot: "background", rarity: "rare", price: 650, minRank: 2, description: "Watch the container ships come in.", art: "harbor", color: "#2f7fa8" }),
  i({ id: "bg-alpine", name: "Alpine Summit Retreat", slot: "background", rarity: "rare", price: 700, minRank: 3, description: "Where the quiet negotiations happen.", art: "alpine", color: "#6f9fc9" }),
  i({ id: "bg-situation", name: "Situation Room", slot: "background", rarity: "epic", price: 1500, minRank: 5, description: "Low light, many screens, big decisions.", art: "situation", color: "#1a2433" }),
  i({ id: "bg-embassy", name: "Embassy Study", slot: "background", rarity: "epic", price: 0, minRank: 6, rankReward: true, description: "Awarded on promotion to Ambassador.", art: "embassy", color: "#6b3e2e" }),
  i({ id: "bg-orbital", name: "Orbital Station View", slot: "background", rarity: "legendary", price: 3000, minRank: 7, description: "The whole planet through the window.", art: "orbital", color: "#0b1026" }),

  // ---------------------------------------------------------------- desks
  i({ id: "desk-folding", name: "Folding Desk", slot: "desk", rarity: "common", price: 0, minRank: 0, starter: true, description: "It wobbles a little.", art: "desk", color: "#9c7b55" }),
  i({ id: "desk-oak", name: "Oak Writing Desk", slot: "desk", rarity: "uncommon", price: 260, minRank: 0, description: "Solid oak, brass handles.", art: "desk", color: "#7a4f2a", accent: "#d4a73a" }),
  i({ id: "desk-glass", name: "Glass Executive Desk", slot: "desk", rarity: "rare", price: 600, minRank: 2, description: "Sleek, modern, spotless.", art: "desk-glass", color: "#9fd3e6" }),
  i({ id: "desk-command", name: "Command Console", slot: "desk", rarity: "epic", price: 1300, minRank: 4, description: "Glowing controls and a strategic overview.", art: "desk-command", color: "#24364d", accent: "#57d3c9" }),
  i({ id: "desk-wartable", name: "Strategist's Map Table", slot: "desk", rarity: "legendary", price: 0, minRank: 7, rankReward: true, description: "Awarded on promotion to Senior Strategist.", art: "desk-command", color: "#3b2a1a", accent: "#ffd76a" }),

  // ---------------------------------------------------------------- wall maps
  i({ id: "map-poster", name: "Paper Map Poster", slot: "wallmap", rarity: "common", price: 0, minRank: 0, starter: true, description: "Pinned at the corners.", art: "map", color: "#e9e1c8" }),
  i({ id: "map-antique", name: "Antique Atlas Map", slot: "wallmap", rarity: "uncommon", price: 280, minRank: 0, description: "Sepia tones in a carved frame.", art: "map", color: "#d9c08e", accent: "#6b4a2b" }),
  i({ id: "map-corkboard", name: "Analyst Corkboard", slot: "wallmap", rarity: "rare", price: 0, minRank: 3, rankReward: true, description: "Awarded on promotion to Junior Analyst. Red string included.", art: "cork", color: "#c49a6c" }),
  i({ id: "map-digital", name: "Digital World Map", slot: "wallmap", rarity: "rare", price: 800, minRank: 2, description: "A large glowing display.", art: "map-digital", color: "#0f2742", accent: "#4fd1ff" }),
  i({ id: "map-holo", name: "Holographic Map Wall", slot: "wallmap", rarity: "legendary", price: 2600, minRank: 7, description: "A shimmering hologram of the world.", art: "map-digital", color: "#160f33", accent: "#c08bff" }),

  // ---------------------------------------------------------------- monitors
  i({ id: "mon-laptop", name: "Trusty Laptop", slot: "monitor", rarity: "common", price: 0, minRank: 0, starter: true, description: "Covered in stickers.", art: "laptop", color: "#a9b4c2" }),
  i({ id: "mon-dual", name: "Dual Monitors", slot: "monitor", rarity: "uncommon", price: 350, minRank: 0, description: "Twice the news feeds.", art: "dual", color: "#2a2f37", accent: "#5fb3ff" }),
  i({ id: "mon-analyst", name: "Analyst Workstation", slot: "monitor", rarity: "rare", price: 0, minRank: 4, rankReward: true, description: "Awarded on promotion to Intelligence Analyst.", art: "dual", color: "#1d2a24", accent: "#57d38c" }),
  i({ id: "mon-wall", name: "Intelligence Monitor Wall", slot: "monitor", rarity: "epic", price: 1400, minRank: 4, description: "9 screens of world updates.", art: "wall", color: "#141b24", accent: "#ffb347" }),

  // ---------------------------------------------------------------- bookshelves
  i({ id: "shelf-crate", name: "Crate Bookshelf", slot: "bookshelf", rarity: "common", price: 0, minRank: 0, starter: true, description: "Stacked fruit crates. It works.", art: "shelf", color: "#b08a5b" }),
  i({ id: "shelf-oak", name: "Oak Bookcase", slot: "bookshelf", rarity: "uncommon", price: 240, minRank: 0, description: "Room for every almanac.", art: "shelf", color: "#6e4527" }),
  i({ id: "shelf-library", name: "Library Wall", slot: "bookshelf", rarity: "rare", price: 650, minRank: 2, description: "Floor-to-ceiling history and economics.", art: "shelf-tall", color: "#4d2f1c" }),

  // ---------------------------------------------------------------- flags
  i({ id: "flag-pennant", name: "WorldPulse Pennant", slot: "flag", rarity: "common", price: 60, minRank: 0, description: "Show your colours.", art: "pennant", color: "#2f80ed" }),
  i({ id: "flag-blue", name: "Blue Globe Banner", slot: "flag", rarity: "uncommon", price: 150, minRank: 0, description: "A banner with a white world emblem.", art: "banner", color: "#4b92db" }),
  i({ id: "flag-row", name: "Flags of the World Row", slot: "flag", rarity: "rare", price: 500, minRank: 2, description: "A row of colourful flags on poles.", art: "flagrow", color: "#d64545" }),

  // ---------------------------------------------------------------- globes
  i({ id: "globe-desk", name: "Desk Globe", slot: "globe", rarity: "common", price: 120, minRank: 0, description: "Spin it while thinking.", art: "globe", color: "#3d8fd1", accent: "#8a6a3b" }),
  i({ id: "globe-researcher", name: "Researcher's Globe", slot: "globe", rarity: "uncommon", price: 0, minRank: 2, rankReward: true, description: "Awarded on promotion to Researcher.", art: "globe", color: "#2c9c7a", accent: "#c0c6cc" }),
  i({ id: "globe-brass", name: "Brass Armillary Globe", slot: "globe", rarity: "rare", price: 520, minRank: 2, description: "Rings of polished brass.", art: "armillary", color: "#d4a73a" }),
  i({ id: "globe-floating", name: "Levitating Globe", slot: "globe", rarity: "epic", price: 1600, minRank: 5, description: "Floats over a magnetic base.", art: "globe-float", color: "#4fb3ff", accent: "#1d2430" }),

  // ---------------------------------------------------------------- more office pieces (Nov 2026 update)
  i({ id: "desk-standing", name: "Standing Desk", slot: "desk", rarity: "uncommon", price: 340, minRank: 1, description: "For reading the news on your feet.", art: "desk", color: "#d9d2c3", accent: "#3d4f66" }),
  i({ id: "desk-resolute", name: "Carved Partners Desk", slot: "desk", rarity: "epic", price: 1700, minRank: 5, description: "Heavy carved timber, built for treaty-sized paperwork.", art: "desk", color: "#5a3620", accent: "#e0b84a" }),
  i({ id: "map-blueprint", name: "Shipping Lanes Chart", slot: "wallmap", rarity: "uncommon", price: 320, minRank: 1, description: "Every major sea route, in blueprint blue.", art: "map", color: "#2f5d9e", accent: "#e9eef2" }),
  i({ id: "mon-curved", name: "Curved Ultrawide", slot: "monitor", rarity: "rare", price: 700, minRank: 2, description: "One huge screen for 6 news feeds side by side.", art: "dual", color: "#20252d", accent: "#ff7ab6" }),
  i({ id: "shelf-ladder", name: "Library Ladder Shelf", slot: "bookshelf", rarity: "epic", price: 1250, minRank: 4, description: "Tall shelves with a rolling brass ladder.", art: "shelf-tall", color: "#7a4a2a" }),
  i({ id: "flag-un", name: "Blue Assembly Banner", slot: "flag", rarity: "rare", price: 420, minRank: 2, description: "A sky-blue banner with a laurel-wrapped globe.", art: "banner", color: "#5b9bd5" }),
  i({ id: "globe-night", name: "Night Lights Globe", slot: "globe", rarity: "rare", price: 680, minRank: 3, description: "Shows the planet's cities glowing after dark.", art: "globe", color: "#14213d", accent: "#ffd76a" }),
  i({ id: "bg-desert", name: "Desert Observatory", slot: "background", rarity: "rare", price: 800, minRank: 3, description: "Clear skies over red dunes.", art: "desert", color: "#d9874a" }),
  i({ id: "bg-rainforest", name: "Rainforest Field Station", slot: "background", rarity: "epic", price: 1300, minRank: 4, description: "Research hut under a green canopy.", art: "rainforest", color: "#2f7a4a" }),

  // ---------------------------------------------------------------- plants, lamps, rugs
  i({ id: "plant-fern", name: "Potted Fern", slot: "plant", rarity: "common", price: 0, minRank: 0, starter: true, description: "It forgives you for forgetting to water it.", art: "fern", color: "#3f9b5a", accent: "#c9763a" }),
  i({ id: "plant-monstera", name: "Monstera", slot: "plant", rarity: "uncommon", price: 160, minRank: 0, description: "Big split leaves, big personality.", art: "monstera", color: "#2f8a4e", accent: "#e9e1cf" }),
  i({ id: "plant-bonsai", name: "Bonsai Tree", slot: "plant", rarity: "rare", price: 480, minRank: 2, description: "Patience, in tree form.", art: "bonsai", color: "#4e8c3a", accent: "#2b3a55" }),
  i({ id: "plant-olive", name: "Olive Tree", slot: "plant", rarity: "epic", price: 950, minRank: 4, description: "The olive branch: a symbol of peace since ancient times.", art: "olive", color: "#7d9a5a", accent: "#b9a27a" }),
  i({ id: "lamp-desk", name: "Banker's Lamp", slot: "lamp", rarity: "common", price: 90, minRank: 0, description: "Green glass shade, warm light.", art: "lamp-banker", color: "#2f7a4a", accent: "#d4a73a" }),
  i({ id: "lamp-arc", name: "Arc Floor Lamp", slot: "lamp", rarity: "uncommon", price: 260, minRank: 1, description: "A sweeping brass arc over your reading chair.", art: "lamp-arc", color: "#d4a73a", accent: "#fff3c4" }),
  i({ id: "lamp-globe", name: "Lantern of the Seas", slot: "lamp", rarity: "rare", price: 560, minRank: 2, description: "A ship's lantern that glows like a lighthouse.", art: "lamp-lantern", color: "#b0302f", accent: "#ffd76a" }),
  i({ id: "rug-woven", name: "Woven Rug", slot: "rug", rarity: "common", price: 0, minRank: 0, starter: true, description: "Soft underfoot.", art: "rug", color: "#b5462f", accent: "#e8c07a" }),
  i({ id: "rug-compass", name: "Compass Rose Rug", slot: "rug", rarity: "uncommon", price: 220, minRank: 0, description: "North is always where you left it.", art: "rug-compass", color: "#2b3a55", accent: "#e0b84a" }),
  i({ id: "rug-map", name: "World Map Rug", slot: "rug", rarity: "rare", price: 520, minRank: 2, description: "Walk across continents on your way to the desk.", art: "rug-map", color: "#2d86cc", accent: "#7dba67" }),
  i({ id: "rug-silk", name: "Silk Road Carpet", slot: "rug", rarity: "epic", price: 1100, minRank: 4, description: "Patterned after carpets traded along old caravan routes.", art: "rug", color: "#7a2a3a", accent: "#e0b84a" }),

  // ---------------------------------------------------------------- office pets (they follow you around the HQ)
  i({ id: "pet-cat", name: "Office Cat", slot: "pet", rarity: "uncommon", price: 400, minRank: 0, description: "Naps on reports. Follows you from floor to floor.", art: "cat", color: "#e0974a", accent: "#fff3e0" }),
  i({ id: "pet-dog", name: "Loyal Beagle", slot: "pet", rarity: "uncommon", price: 450, minRank: 1, description: "Always happy to see you back from a briefing.", art: "dog", color: "#a8703a", accent: "#fbf3e6" }),
  i({ id: "pet-parrot", name: "Talking Parrot", slot: "pet", rarity: "rare", price: 750, minRank: 2, description: "Repeats headlines. Mostly correctly.", art: "parrot", color: "#2fa35a", accent: "#e5484d" }),
  i({ id: "pet-fox", name: "Arctic Fox", slot: "pet", rarity: "epic", price: 1400, minRank: 4, description: "A snowy companion from the far north.", art: "cat", color: "#eef2f5", accent: "#9fb4c7" }),
  i({ id: "pet-owl", name: "Night Owl", slot: "pet", rarity: "legendary", price: 2400, minRank: 6, description: "Wise, watchful, and up for the late news.", art: "owl", color: "#8a6a4a", accent: "#ffd76a" }),

  // ---------------------------------------------------------------- collectibles (display shelf, cosmetic only)
  i({ id: "col-airliner", name: "Airliner Model", slot: "display", rarity: "common", price: 150, minRank: 0, description: "A long-haul airliner in desk scale.", art: "airliner", color: "#e8edf2", accent: "#2f80ed" }),
  i({ id: "col-tank-classic", name: "Classic Tank Model", slot: "display", rarity: "uncommon", price: 300, minRank: 0, description: "A museum-style historical tank model.", art: "tank", color: "#6b7a4b" }),
  i({ id: "col-jet", name: "Jet Fighter Model", slot: "display", rarity: "uncommon", price: 320, minRank: 1, description: "Die-cast display jet on a stand.", art: "jet", color: "#8b98a7" }),
  i({ id: "col-rover", name: "Planetary Rover Model", slot: "display", rarity: "uncommon", price: 400, minRank: 1, description: "6 wheels, 1 curious robot.", art: "rover", color: "#c9ccd1", accent: "#d4a73a" }),
  i({ id: "col-frigate", name: "Frigate Model", slot: "display", rarity: "rare", price: 600, minRank: 2, description: "A grey naval frigate on a wooden base.", art: "ship", color: "#7d8a99" }),
  i({ id: "col-tank-modern", name: "Modern Tank Model", slot: "display", rarity: "rare", price: 650, minRank: 2, description: "Desert-camo display model.", art: "tank", color: "#b59a6a" }),
  i({ id: "col-sub", name: "Submarine Model", slot: "display", rarity: "rare", price: 700, minRank: 3, description: "Sleek and silent.", art: "sub", color: "#2b323b" }),
  i({ id: "col-satellite", name: "Comms Satellite Model", slot: "display", rarity: "rare", price: 750, minRank: 3, description: "Gold foil and solar panels.", art: "satellite", color: "#d4a73a", accent: "#2f5d9e" }),
  i({ id: "col-icebreaker", name: "Polar Icebreaker Model", slot: "display", rarity: "epic", price: 1200, minRank: 4, description: "Bright red hull for Arctic routes.", art: "ship", color: "#c8372d" }),
  i({ id: "col-rocket", name: "Heavy-Lift Rocket Model", slot: "display", rarity: "epic", price: 1400, minRank: 4, description: "Ready for launch.", art: "rocket", color: "#f2f2f2", accent: "#d64545" }),
  i({ id: "col-carrier", name: "Aircraft Carrier Model", slot: "display", rarity: "epic", price: 1500, minRank: 5, description: "A huge flat-top with tiny aircraft.", art: "carrier", color: "#6f7c8b" }),
  i({ id: "col-station", name: "Space Station Model", slot: "display", rarity: "legendary", price: 2800, minRank: 7, description: "Modules, trusses and huge solar wings.", art: "station", color: "#cfd6dd", accent: "#d4a73a" }),
  i({ id: "col-dove", name: "Peace Dove Statuette", slot: "display", rarity: "rare", price: 560, minRank: 2, description: "Porcelain dove with an olive sprig.", art: "dove", color: "#f4f4f2", accent: "#7d9a5a" }),
  i({ id: "col-gavel", name: "Summit Gavel", slot: "display", rarity: "uncommon", price: 280, minRank: 1, description: "Calls any meeting to order.", art: "gavel", color: "#7a4f2a", accent: "#d4a73a" }),
  i({ id: "col-hourglass", name: "Negotiator's Hourglass", slot: "display", rarity: "rare", price: 620, minRank: 3, description: "For when the deadline really matters.", art: "hourglass", color: "#d4a73a", accent: "#f2d9a0" }),
  i({ id: "col-golden-globe", name: "Golden Globe Trophy", slot: "display", rarity: "legendary", price: 0, minRank: 8, rankReward: true, description: "Awarded on promotion to Geopolitical Expert.", art: "trophy", color: "#e7b93b" }),

  // ---------------------------------------------------------------- desk mastery rewards (levels 3, 6 and 10)
  ...deskRewards(),

  // ---------------------------------------------------------------- gold-chest finds
  i({ id: "chest-black-cat", name: "Midnight Cat", slot: "pet", rarity: "epic", price: 0, minRank: 0, chestOnly: true, description: "A sleek black cat that only naps on classified files.", art: "cat", color: "#1d1f26", accent: "#f7c552" }),
  i({ id: "chest-aurora-globe", name: "Aurora Floating Globe", slot: "globe", rarity: "legendary", price: 0, minRank: 0, chestOnly: true, description: "A levitating globe that glows with polar lights.", art: "globe-float", color: "#3bd6b3", accent: "#a35ce6" }),
  i({ id: "chest-gold-armillary", name: "Navigator's Gold Armillary", slot: "globe", rarity: "epic", price: 0, minRank: 0, chestOnly: true, description: "Brass rings tracing the heavens, as used by early ocean navigators.", art: "armillary", color: "#e7b93b", accent: "#7a4f2a" }),
  i({ id: "chest-classic-airliner", name: "Classic Propliner Model", slot: "display", rarity: "epic", price: 0, minRank: 0, chestOnly: true, description: "A silver piston airliner from the golden age of air travel.", art: "airliner", color: "#d9dde3", accent: "#c8372d" }),
  i({ id: "chest-lunar-rover", name: "Lunar Rover Model", slot: "display", rarity: "legendary", price: 0, minRank: 0, chestOnly: true, description: "A gold-foil rover ready for the far side of the Moon.", art: "rover", color: "#e7b93b", accent: "#cfd6dd" }),
  i({ id: "chest-silk-road-rug", name: "Silk Road Map Rug", slot: "rug", rarity: "epic", price: 0, minRank: 0, chestOnly: true, description: "Hand-knotted with the caravan routes from Xi'an to Venice.", art: "rug-map", color: "#7a2633", accent: "#e7b93b" }),
  i({ id: "chest-harbour-lantern", name: "Harbour Master's Lantern", slot: "lamp", rarity: "rare", price: 0, minRank: 0, chestOnly: true, description: "Once lit the quay of a busy trading port.", art: "lamp-lantern", color: "#2f3a45", accent: "#ffcf6a" }),
  i({ id: "chest-crimson-banner", name: "Crimson Summit Banner", slot: "flag", rarity: "epic", price: 0, minRank: 0, chestOnly: true, description: "Hung over the hall at a summit that ran three days late.", art: "banner", color: "#9b1c2c", accent: "#e7b93b" }),
  i({ id: "chest-moon-bonsai", name: "Moonlight Bonsai", slot: "plant", rarity: "epic", price: 0, minRank: 0, chestOnly: true, description: "A silver-leafed bonsai that seems to glow at night.", art: "bonsai", color: "#9fd3c7", accent: "#5a4632" }),
  i({ id: "chest-macaw", name: "Scarlet Macaw", slot: "pet", rarity: "legendary", price: 0, minRank: 0, chestOnly: true, description: "Squawks 'Breaking news!' whenever a briefing lands.", art: "parrot", color: "#d8332f", accent: "#2f7fd8" }),
  i({ id: "chest-icebreaker-gold", name: "Gilded Icebreaker Model", slot: "display", rarity: "legendary", price: 0, minRank: 0, chestOnly: true, description: "A gold-plated hull for the Arctic routes everyone is racing for.", art: "ship", color: "#d4a73a", accent: "#f2f2f2" }),
  i({ id: "chest-cosmic-desk", name: "Starlight Command Desk", slot: "desk", rarity: "legendary", price: 0, minRank: 0, chestOnly: true, description: "A command desk inlaid with a map of the night sky.", art: "desk-command", color: "#1b1f4a", accent: "#ffd76a" }),
];

export const CATALOG_BY_ID = new Map(CATALOG.map((x) => [x.id, x]));
export const STARTER_ITEMS = CATALOG.filter((x) => x.starter).map((x) => x.id);
export const MAX_DISPLAY = 5;

export const RARITY_STYLE: Record<Rarity, { label: string; color: string; glow: string }> = {
  common: { label: "Common", color: "#9aa5b1", glow: "rgba(154,165,177,0.35)" },
  uncommon: { label: "Uncommon", color: "#3fbf6f", glow: "rgba(63,191,111,0.4)" },
  rare: { label: "Rare", color: "#3b8beb", glow: "rgba(59,139,235,0.45)" },
  epic: { label: "Epic", color: "#a35ce6", glow: "rgba(163,92,230,0.5)" },
  legendary: { label: "Legendary", color: "#f2a93b", glow: "rgba(242,169,59,0.55)" },
};

export const SLOT_LABEL: Record<Slot, string> = {
  outfit: "Outfits",
  headwear: "Headwear",
  accessory: "Accessories",
  background: "Office Styles",
  desk: "Desks",
  wallmap: "Wall Maps",
  monitor: "Monitors",
  bookshelf: "Bookshelves",
  flag: "Flags",
  globe: "Globes",
  display: "Collectibles",
  room: "Building Floors",
  plant: "Plants",
  lamp: "Lamps",
  rug: "Rugs",
  pet: "Office Pets",
};
