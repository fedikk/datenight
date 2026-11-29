import assert from 'assert'
import { randomFleet, freshBattleship, shoot, setReady, BS_SIZE, SHIPS } from '../js/battleship-logic.js'

assert.equal(BS_SIZE, 8)
assert.deepEqual(SHIPS, [4, 3, 3, 2])

// random fleets: right sizes, straight, inside, no overlaps
for (let i = 0; i < 300; i++) {
  const fleet = randomFleet()
  assert.deepEqual(fleet.map(s => s.cells.length), SHIPS, 'ship sizes')
  const all = fleet.flatMap(s => s.cells)
  assert.equal(new Set(all).size, all.length, 'no overlapping ships')
  for (const ship of fleet) {
    const pts = ship.cells.map(k => k.split('-').map(Number))
    assert.ok(pts.every(([r, c]) => r >= 0 && r < 8 && c >= 0 && c < 8), 'inside the sea')
    const rows = new Set(pts.map(p => p[0])), cols = new Set(pts.map(p => p[1]))
    assert.ok(rows.size === 1 || cols.size === 1, 'ship is straight')
    const line = rows.size === 1 ? pts.map(p => p[1]) : pts.map(p => p[0])
    line.sort((a, b) => a - b)
    assert.ok(line.every((v, j) => j === 0 || v === line[j - 1] + 1), 'ship is contiguous')
  }
}

// setup: both must be ready before shooting
const fleetA = [{ cells: ['0-0', '0-1', '0-2', '0-3'] }, { cells: ['2-0', '2-1', '2-2'] }, { cells: ['4-0', '4-1', '4-2'] }, { cells: ['6-0', '6-1'] }]
const fleetB = [{ cells: ['7-4', '7-5', '7-6', '7-7'] }, { cells: ['5-5', '5-6', '5-7'] }, { cells: ['3-5', '3-6', '3-7'] }, { cells: ['1-6', '1-7'] }]
let s = { ...freshBattleship('p1'), fleets: { p1: fleetA, p2: fleetB } }
assert.equal(s.phase, 'setup')
assert.equal(shoot(s, 'p1', '7-4'), null, "can't shoot during setup")
s = setReady(s, 'p1')
assert.equal(s.phase, 'setup', 'one ready is not enough')
s = setReady(s, 'p2')
assert.equal(s.phase, 'play', 'both ready -> battle')

// shooting
const miss = shoot(s, 'p1', '0-0')
assert.equal(miss.last.result, 'miss', 'empty water at 0-0 on B\'s board')
assert.equal(miss.shotsAt.p2['0-0'], 'miss')
assert.equal(miss.turn, 'p2', 'turn passes')
assert.equal(shoot(miss, 'p1', '1-1'), null, 'not your turn')
const hit = shoot(miss, 'p2', '6-1')
assert.equal(hit.last.result, 'hit')
assert.equal(hit.shotsAt.p1['6-1'], 'hit')
assert.equal(shoot({ ...hit, turn: 'p2' }, 'p2', '6-1'), null, 'same cell twice')
const sunk = shoot({ ...hit, turn: 'p2' }, 'p2', '6-0')
assert.equal(sunk.last.sunk, 2, 'second hit on the 2-ship sinks it')
assert.equal(sunk.winner, '', 'not over yet')

// sinking everything wins
let w = { ...s, turn: 'p1' }
const targets = fleetB.flatMap(sh => sh.cells)
for (const t of targets) { w = shoot({ ...w, turn: 'p1' }, 'p1', t) }
assert.equal(w.winner, 'p1', 'whole fleet sunk = win')
assert.equal(shoot({ ...w, turn: 'p1' }, 'p1', '0-0'), null, 'no shots after the end')

console.log('All battleship tests passed ✅')
