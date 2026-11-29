export const BS_SIZE = 8;
export const SHIPS = [4, 3, 3, 2];

const other = p => (p === "p1" ? "p2" : "p1");

// A fleet is [{ cells: ["r-c", ...] }, ...] in SHIPS order.
export function randomFleet(rand = Math.random) {
  for (;;) {
    const taken = new Set();
    const fleet = [];
    let ok = true;
    for (const size of SHIPS) {
      let placed = null;
      for (let tries = 0; tries < 100 && !placed; tries++) {
        const horizontal = rand() < 0.5;
        const r = Math.floor(rand() * (horizontal ? BS_SIZE : BS_SIZE - size + 1));
        const c = Math.floor(rand() * (horizontal ? BS_SIZE - size + 1 : BS_SIZE));
        const cells = Array.from({ length: size }, (_, i) => (horizontal ? `${r}-${c + i}` : `${r + i}-${c}`));
        if (cells.every(k => !taken.has(k))) placed = cells;
      }
      if (!placed) { ok = false; break; }
      placed.forEach(k => taken.add(k));
      fleet.push({ cells: placed });
    }
    if (ok) return fleet;
  }
}

export function freshBattleship(starter = "p1") {
  return {
    phase: "setup",
    fleets: { p1: randomFleet(), p2: randomFleet() },
    ready: { p1: false, p2: false },
    shotsAt: {},
    turn: starter,
    starter,
    winner: "",
    last: null
  };
}

export function setReady(s, player) {
  const ready = { ...s.ready, [player]: true };
  return { ...s, ready, phase: ready.p1 && ready.p2 ? "play" : "setup" };
}

const fleetCells = fleet => Object.values(fleet).map(ship => Object.values(ship.cells));

export function shoot(s, shooter, cell) {
  if (s.phase !== "play" || s.winner || s.turn !== shooter) return null;
  const target = other(shooter);
  const already = s.shotsAt?.[target] || {};
  if (already[cell]) return null;
  const ships = fleetCells(s.fleets[target]);
  const hitShip = ships.find(cells => cells.includes(cell));
  const shots = { ...already, [cell]: hitShip ? "hit" : "miss" };
  const sunk = hitShip && hitShip.every(k => shots[k] === "hit") ? hitShip.length : null;
  const allSunk = ships.every(cells => cells.every(k => shots[k] === "hit"));
  return {
    ...s,
    shotsAt: { ...(s.shotsAt || {}), [target]: shots },
    turn: target,
    winner: allSunk ? shooter : "",
    last: { by: shooter, cell, result: hitShip ? "hit" : "miss", sunk }
  };
}
