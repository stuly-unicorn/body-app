// Small helpers for the lesson files, data/learn-*.js.
export const pct = (n) => `${n}%`, both = (id, list) => list.map((p) => [id, p]);
// A finished picture with places that can be tapped. art: async () => ({ W, H, still: (sec) => Canvas }). parts: { id: [x, y] }. more: further places of the same part, [id, [x, y]]. reach: how far beside it a finger may land
export const basic = (art, parts, more = [], reach = 26) => async () => {
  const pic = await art(), all = [...Object.entries(parts), ...more];
  return { W: pic.W, H: pic.H, parts, draw: ({ sec }) => pic.still(sec), hit: (x, y) => { let best = null, least = reach; for (const [name, [X, Y]] of all) { const d = Math.hypot(X - x, Y - y); if (d < least) { least = d; best = name; } } return best; } };
};
