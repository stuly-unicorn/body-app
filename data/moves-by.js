// Four levels of one side. A level is a line of move names with + between them, or { goal, avoid, next, moves }.
export const by = (red, orange, yellow, green) => Object.fromEntries(Object.entries({ red, orange, yellow, green }).map(([k, v]) => [k, typeof v === 'string' ? { moves: v.split(' + ') } : { ...v, moves: v.moves.split(' + ') }]));
