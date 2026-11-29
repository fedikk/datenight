export const QSIZE = 9;
export const WALLS_EACH = 10;

// A wall {r, c, o} sits in the gap after row r ("h") or column c ("v") and is two squares long.
const GOAL_ROW = { p1: 0, p2: QSIZE - 1 };
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const other = p => (p === "p1" ? "p2" : "p1");
const inside = ({ r, c }) => r >= 0 && r < QSIZE && c >= 0 && c < QSIZE;
const same = (a, b) => a.r === b.r && a.c === b.c;

export function freshQuoridor(starter = "p1") {
  return {
    pawns: { p1: { r: QSIZE - 1, c: 4 }, p2: { r: 0, c: 4 } },
    walls: [],
    wallsLeft: { p1: WALLS_EACH, p2: WALLS_EACH },
    turn: starter,
    starter,
    winner: ""
  };
}

const wallsOf = s => Object.values(s.walls || {});
const hasWall = (walls, r, c, o) => walls.some(w => w.r === r && w.c === c && w.o === o);

function blocked(walls, a, b) {
  if (b.r === a.r + 1) return hasWall(walls, a.r, a.c, "h") || hasWall(walls, a.r, a.c - 1, "h");
  if (b.r === a.r - 1) return hasWall(walls, b.r, a.c, "h") || hasWall(walls, b.r, a.c - 1, "h");
  if (b.c === a.c + 1) return hasWall(walls, a.r, a.c, "v") || hasWall(walls, a.r - 1, a.c, "v");
  if (b.c === a.c - 1) return hasWall(walls, a.r, b.c, "v") || hasWall(walls, a.r - 1, b.c, "v");
  return true;
}

const step = (from, [dr, dc]) => ({ r: from.r + dr, c: from.c + dc });
const canStep = (walls, a, b) => inside(b) && !blocked(walls, a, b);

export function validMoves(s, player) {
  const walls = wallsOf(s);
  const me = s.pawns[player];
  const them = s.pawns[other(player)];
  const moves = [];
  for (const d of DIRS) {
    const n = step(me, d);
    if (!canStep(walls, me, n)) continue;
    if (!same(n, them)) { moves.push(n); continue; }
    const jump = step(n, d);
    if (canStep(walls, n, jump)) { moves.push(jump); continue; }
    const sides = d[0] === 0 ? [[-1, 0], [1, 0]] : [[0, -1], [0, 1]];
    for (const sd of sides) {
      const diag = step(n, sd);
      if (canStep(walls, n, diag) && !same(diag, me)) moves.push(diag);
    }
  }
  return moves;
}

export function hasPath(s, player) {
  const walls = wallsOf(s);
  const start = s.pawns[player];
  const seen = new Set([`${start.r},${start.c}`]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift();
    if (cur.r === GOAL_ROW[player]) return true;
    for (const d of DIRS) {
      const n = step(cur, d);
      const key = `${n.r},${n.c}`;
      if (!seen.has(key) && canStep(walls, cur, n)) { seen.add(key); queue.push(n); }
    }
  }
  return false;
}

export function wallValid(s, wall) {
  const { r, c, o } = wall;
  if (!(o === "h" || o === "v") || r < 0 || c < 0 || r > QSIZE - 2 || c > QSIZE - 2) return false;
  const walls = wallsOf(s);
  if (walls.some(w => w.r === r && w.c === c)) return false;
  if (o === "h" && (hasWall(walls, r, c - 1, "h") || hasWall(walls, r, c + 1, "h"))) return false;
  if (o === "v" && (hasWall(walls, r - 1, c, "v") || hasWall(walls, r + 1, c, "v"))) return false;
  const next = { ...s, walls: [...walls, { r, c, o }] };
  return hasPath(next, "p1") && hasPath(next, "p2");
}

export function applyMove(s, player, to) {
  if (s.winner || s.turn !== player) return null;
  if (!validMoves(s, player).some(m => same(m, to))) return null;
  return {
    ...s,
    pawns: { ...s.pawns, [player]: { r: to.r, c: to.c } },
    turn: other(player),
    winner: to.r === GOAL_ROW[player] ? player : ""
  };
}

export function applyWall(s, player, wall) {
  if (s.winner || s.turn !== player || !(s.wallsLeft?.[player] > 0)) return null;
  if (!wallValid(s, wall)) return null;
  return {
    ...s,
    walls: [...wallsOf(s), { r: wall.r, c: wall.c, o: wall.o }],
    wallsLeft: { ...s.wallsLeft, [player]: s.wallsLeft[player] - 1 },
    turn: other(player)
  };
}
