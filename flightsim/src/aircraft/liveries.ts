export const LIVERIES = [
  { id: "original", name: "Original", color: [1, 1, 1], style: 0 },
  { id: "coastal", name: "Coastal teal", color: [0.03, 0.56, 0.53], style: 1 },
  { id: "rescue", name: "Rescue red", color: [0.8, 0.08, 0.12], style: 1 },
  { id: "sunrise", name: "Sunrise gold", color: [0.95, 0.6, 0.05], style: 1 },
  { id: "executive", name: "Executive charcoal", color: [0.09, 0.12, 0.15], style: 2 },
  { id: "arctic", name: "Arctic blue", color: [0.08, 0.36, 0.8], style: 2 },
  { id: "forest", name: "Forest green", color: [0.15, 0.34, 0.16], style: 3 },
] as const;
export type LiveryId = typeof LIVERIES[number]["id"];
export function getLivery(id: string) { return LIVERIES.find(l => l.id === id) ?? LIVERIES[0]; }