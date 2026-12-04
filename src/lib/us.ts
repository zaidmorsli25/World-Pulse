// U.S. Focus mode: the 50 states + DC, and the topics U.S. stories are filed under.
// Shared by the client (U.S. map) and the server (U.S. news tier).

export interface UsState {
  code: string;
  name: string;
  /** FIPS code, the id used by the us-atlas map file */
  fips: string;
  /** approximate geographic centre, used to place state-level stories */
  lat: number;
  lng: number;
}

export const US_STATES: UsState[] = [
  { code: "AL", name: "Alabama", fips: "01", lat: 32.8, lng: -86.8 },
  { code: "AK", name: "Alaska", fips: "02", lat: 64.0, lng: -152.0 },
  { code: "AZ", name: "Arizona", fips: "04", lat: 34.2, lng: -111.7 },
  { code: "AR", name: "Arkansas", fips: "05", lat: 34.9, lng: -92.4 },
  { code: "CA", name: "California", fips: "06", lat: 37.2, lng: -119.5 },
  { code: "CO", name: "Colorado", fips: "08", lat: 39.0, lng: -105.5 },
  { code: "CT", name: "Connecticut", fips: "09", lat: 41.6, lng: -72.7 },
  { code: "DE", name: "Delaware", fips: "10", lat: 39.0, lng: -75.5 },
  { code: "DC", name: "District of Columbia", fips: "11", lat: 38.9, lng: -77.03 },
  { code: "FL", name: "Florida", fips: "12", lat: 28.6, lng: -82.4 },
  { code: "GA", name: "Georgia", fips: "13", lat: 32.7, lng: -83.4 },
  { code: "HI", name: "Hawaii", fips: "15", lat: 20.8, lng: -156.3 },
  { code: "ID", name: "Idaho", fips: "16", lat: 44.4, lng: -114.6 },
  { code: "IL", name: "Illinois", fips: "17", lat: 40.0, lng: -89.2 },
  { code: "IN", name: "Indiana", fips: "18", lat: 39.9, lng: -86.3 },
  { code: "IA", name: "Iowa", fips: "19", lat: 42.1, lng: -93.5 },
  { code: "KS", name: "Kansas", fips: "20", lat: 38.5, lng: -98.4 },
  { code: "KY", name: "Kentucky", fips: "21", lat: 37.5, lng: -85.3 },
  { code: "LA", name: "Louisiana", fips: "22", lat: 31.1, lng: -92.0 },
  { code: "ME", name: "Maine", fips: "23", lat: 45.4, lng: -69.2 },
  { code: "MD", name: "Maryland", fips: "24", lat: 39.0, lng: -76.8 },
  { code: "MA", name: "Massachusetts", fips: "25", lat: 42.3, lng: -71.8 },
  { code: "MI", name: "Michigan", fips: "26", lat: 43.6, lng: -84.7 },
  { code: "MN", name: "Minnesota", fips: "27", lat: 46.3, lng: -94.3 },
  { code: "MS", name: "Mississippi", fips: "28", lat: 32.7, lng: -89.7 },
  { code: "MO", name: "Missouri", fips: "29", lat: 38.4, lng: -92.5 },
  { code: "MT", name: "Montana", fips: "30", lat: 47.0, lng: -109.6 },
  { code: "NE", name: "Nebraska", fips: "31", lat: 41.5, lng: -99.8 },
  { code: "NV", name: "Nevada", fips: "32", lat: 39.3, lng: -116.6 },
  { code: "NH", name: "New Hampshire", fips: "33", lat: 43.7, lng: -71.6 },
  { code: "NJ", name: "New Jersey", fips: "34", lat: 40.2, lng: -74.6 },
  { code: "NM", name: "New Mexico", fips: "35", lat: 34.4, lng: -106.1 },
  { code: "NY", name: "New York", fips: "36", lat: 42.9, lng: -75.5 },
  { code: "NC", name: "North Carolina", fips: "37", lat: 35.5, lng: -79.4 },
  { code: "ND", name: "North Dakota", fips: "38", lat: 47.5, lng: -100.5 },
  { code: "OH", name: "Ohio", fips: "39", lat: 40.3, lng: -82.8 },
  { code: "OK", name: "Oklahoma", fips: "40", lat: 35.6, lng: -97.5 },
  { code: "OR", name: "Oregon", fips: "41", lat: 43.9, lng: -120.6 },
  { code: "PA", name: "Pennsylvania", fips: "42", lat: 40.9, lng: -77.8 },
  { code: "RI", name: "Rhode Island", fips: "44", lat: 41.7, lng: -71.5 },
  { code: "SC", name: "South Carolina", fips: "45", lat: 33.9, lng: -80.9 },
  { code: "SD", name: "South Dakota", fips: "46", lat: 44.4, lng: -100.2 },
  { code: "TN", name: "Tennessee", fips: "47", lat: 35.9, lng: -86.4 },
  { code: "TX", name: "Texas", fips: "48", lat: 31.5, lng: -99.3 },
  { code: "UT", name: "Utah", fips: "49", lat: 39.3, lng: -111.7 },
  { code: "VT", name: "Vermont", fips: "50", lat: 44.1, lng: -72.7 },
  { code: "VA", name: "Virginia", fips: "51", lat: 37.5, lng: -78.8 },
  { code: "WA", name: "Washington", fips: "53", lat: 47.4, lng: -120.5 },
  { code: "WV", name: "West Virginia", fips: "54", lat: 38.6, lng: -80.6 },
  { code: "WI", name: "Wisconsin", fips: "55", lat: 44.6, lng: -89.9 },
  { code: "WY", name: "Wyoming", fips: "56", lat: 43.0, lng: -107.6 },
];

export const US_STATE_BY_CODE = new Map(US_STATES.map((s) => [s.code, s]));
export const US_STATE_BY_FIPS = new Map(US_STATES.map((s) => [s.fips, s]));
export const US_STATE_CODES = US_STATES.map((s) => s.code) as [string, ...string[]];

/** What a U.S. story is about, for the U.S. Focus filters. */
export const US_TOPICS = ["white-house", "congress", "courts", "economy", "elections", "immigration", "security", "tech", "health", "climate", "states"] as const;
export type UsTopic = (typeof US_TOPICS)[number];

export const US_TOPIC_META: Record<UsTopic, { label: string; emoji: string; color: string }> = {
  "white-house": { label: "White House", emoji: "🏛️", color: "#3e63dd" },
  congress: { label: "Congress", emoji: "🗳️", color: "#8e4ec6" },
  courts: { label: "Courts & Justice", emoji: "⚖️", color: "#12a594" },
  economy: { label: "Economy & Fed", emoji: "💵", color: "#e8a31c" },
  elections: { label: "Elections & Parties", emoji: "📊", color: "#d6409f" },
  immigration: { label: "Immigration", emoji: "🛂", color: "#0090ff" },
  security: { label: "Defense & Security", emoji: "🛡️", color: "#5b6b7d" },
  tech: { label: "Tech & AI", emoji: "💻", color: "#6e56cf" },
  health: { label: "Health & Social Policy", emoji: "🩺", color: "#ec5d5e" },
  climate: { label: "Climate & Disasters", emoji: "🌪️", color: "#2f9e6e" },
  states: { label: "States & Cities", emoji: "🏙️", color: "#7c5a3a" },
};

/** A point inside the U.S. map area (50 states and DC). */
export function inUsBounds(lat: number, lng: number) {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= 18 && lat <= 72 && lng >= -180 && lng <= -66;
}
