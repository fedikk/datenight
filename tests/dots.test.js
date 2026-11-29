import assert from 'assert'
import { freshDots, applyLine, allLines, DOTS_N } from '../js/dots-logic.js'

assert.equal(DOTS_N, 5, '5x5 boxes')
assert.equal(allLines().length, 60, '6 rows x 5 + 5 rows x 6 lines')
assert.equal(new Set(allLines()).size, 60, 'line keys are unique')

const s0 = freshDots('p1')
assert.deepEqual(s0.scores, { p1: 0, p2: 0 })
assert.equal(s0.turn, 'p1')

// a plain line passes the turn
const a = applyLine(s0, 'p1', 'h0-0')
assert.equal(a.lines['h0-0'], 'p1')
assert.equal(a.turn, 'p2', 'no box -> turn passes')
assert.equal(applyLine(a, 'p2', 'h0-0'), null, 'line already drawn')
assert.equal(applyLine(a, 'p1', 'h1-0'), null, 'not your turn')
assert.equal(applyLine(a, 'p2', 'x9-9'), null, 'unknown line')

// closing a box scores and keeps the turn
let s = { ...s0, lines: { 'h0-0': 'p1', 'h1-0': 'p2', 'v0-0': 'p1' }, turn: 'p2' }
s = applyLine(s, 'p2', 'v0-1')
assert.equal(s.boxes['0-0'], 'p2', 'box claimed by whoever closed it')
assert.equal(s.scores.p2, 1)
assert.equal(s.turn, 'p2', 'closing a box = play again')

// one line can close two boxes at once
let d = { ...s0, turn: 'p1', lines: {
  'h0-0': 'p2', 'h1-0': 'p2', 'v0-0': 'p2',     // box 0-0 missing right side v0-1
  'h0-1': 'p2', 'h1-1': 'p2', 'v0-2': 'p2'      // box 0-1 missing left side v0-1
} }
d = applyLine(d, 'p1', 'v0-1')
assert.equal(d.scores.p1, 2, 'double box')
assert.equal(d.boxes['0-0'], 'p1')
assert.equal(d.boxes['0-1'], 'p1')

// game ends when every line is drawn
const lines = Object.fromEntries(allLines().map(k => [k, 'p1']))
delete lines['h5-4']
const boxes = {}
for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) boxes[`${r}-${c}`] = r < 3 ? 'p1' : 'p2'
delete boxes['4-4']
const end = applyLine({ ...s0, lines, boxes, scores: { p1: 15, p2: 9 }, turn: 'p2' }, 'p2', 'h5-4')
assert.equal(end.scores.p2, 10)
assert.equal(end.winner, 'p1', 'most boxes wins when the grid is full')
assert.equal(applyLine(end, 'p2', 'h0-0'), null, 'no moves after the end')

console.log('All dots tests passed ✅')
