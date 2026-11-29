import assert from 'assert'
import {
  freshQuoridor, validMoves, wallValid, applyMove, applyWall, hasPath, QSIZE, WALLS_EACH
} from '../js/quoridor-logic.js'

const sorted = cells => cells.map(p => `${p.r},${p.c}`).sort()

assert.equal(QSIZE, 9)
assert.equal(WALLS_EACH, 10)

const s0 = freshQuoridor('p1')
assert.deepEqual(s0.pawns, { p1: { r: 8, c: 4 }, p2: { r: 0, c: 4 } }, 'pawns start mid-edge, facing each other')
assert.deepEqual(s0.wallsLeft, { p1: 10, p2: 10 })
assert.equal(s0.turn, 'p1')

// basic moves from the bottom edge: up, left, right (no down, off-board)
assert.deepEqual(sorted(validMoves(s0, 'p1')), sorted([{ r: 7, c: 4 }, { r: 8, c: 3 }, { r: 8, c: 5 }]), 'start moves')

// a horizontal wall right above p1 blocks moving up
const hw = { ...s0, walls: [{ r: 7, c: 4, o: 'h' }] }
assert.ok(!sorted(validMoves(hw, 'p1')).includes('7,4'), 'h wall blocks the move up')
// the same wall anchored one column left also covers col 4
const hw2 = { ...s0, walls: [{ r: 7, c: 3, o: 'h' }] }
assert.ok(!sorted(validMoves(hw2, 'p1')).includes('7,4'), 'h wall covering cols 3-4 blocks too')
// a vertical wall to the right blocks moving right
const vw = { ...s0, walls: [{ r: 7, c: 4, o: 'v' }] }
assert.ok(!sorted(validMoves(vw, 'p1')).includes('8,5'), 'v wall blocks the move right')

// jumping straight over an adjacent pawn
const face = { ...s0, pawns: { p1: { r: 5, c: 4 }, p2: { r: 4, c: 4 } } }
assert.ok(sorted(validMoves(face, 'p1')).includes('3,4'), 'straight jump over the partner')
assert.ok(!sorted(validMoves(face, 'p1')).includes('4,4'), "can't land on the partner")
// wall behind the partner -> diagonal side-steps instead
const faceWall = { ...face, walls: [{ r: 3, c: 4, o: 'h' }] }
const fm = sorted(validMoves(faceWall, 'p1'))
assert.ok(!fm.includes('3,4') && fm.includes('4,3') && fm.includes('4,5'), 'diagonal jump when blocked behind')

// wall validity: bounds, overlap, crossing
assert.equal(wallValid(s0, { r: 8, c: 0, o: 'h' }), false, 'anchor row 8 is off the wall grid')
assert.equal(wallValid(s0, { r: 3, c: 3, o: 'h' }), true, 'free wall is fine')
const w1 = { ...s0, walls: [{ r: 3, c: 3, o: 'h' }] }
assert.equal(wallValid(w1, { r: 3, c: 3, o: 'h' }), false, 'same spot')
assert.equal(wallValid(w1, { r: 3, c: 4, o: 'h' }), false, 'overlapping horizontal')
assert.equal(wallValid(w1, { r: 3, c: 2, o: 'h' }), false, 'overlapping horizontal (left)')
assert.equal(wallValid(w1, { r: 3, c: 3, o: 'v' }), false, 'crossing at the same anchor')
assert.equal(wallValid(w1, { r: 3, c: 5, o: 'h' }), true, 'touching end to end is fine')
const v1 = { ...s0, walls: [{ r: 3, c: 3, o: 'v' }] }
assert.equal(wallValid(v1, { r: 4, c: 3, o: 'v' }), false, 'overlapping vertical')
assert.equal(wallValid(v1, { r: 5, c: 3, o: 'v' }), true, 'stacked vertical is fine')

// a wall may never fully cut off a player's path
const almost = { ...s0, walls: [0, 2, 4, 6].map(c => ({ r: 4, c, o: 'h' })) } // covers cols 0-7 between rows 4/5
assert.equal(hasPath(almost, 'p1'), true, 'col 8 still open')
assert.equal(wallValid(almost, { r: 3, c: 7, o: 'v' }), true, 'a wall that keeps a path is allowed')
assert.equal(wallValid(almost, { r: 4, c: 7, o: 'h' }), false, 'overlaps existing wall at c=6')
// p1 in the bottom-left corner with a wall on its right: a lid on top would trap it
const corner = { ...s0, pawns: { p1: { r: 8, c: 0 }, p2: { r: 0, c: 4 } }, walls: [{ r: 7, c: 0, o: 'v' }] }
assert.equal(wallValid(corner, { r: 6, c: 0, o: 'h' }), false, 'trapping a pawn is rejected')
assert.equal(wallValid(corner, { r: 5, c: 0, o: 'h' }), true, 'a lid one row higher still leaves a way out')

// applying moves and walls
const m = applyMove(s0, 'p1', { r: 7, c: 4 })
assert.deepEqual(m.pawns.p1, { r: 7, c: 4 })
assert.equal(m.turn, 'p2', 'turn passes')
assert.equal(applyMove(s0, 'p1', { r: 6, c: 4 }), null, 'illegal move rejected')
assert.equal(applyMove(s0, 'p2', { r: 1, c: 4 }), null, 'not your turn')
const w = applyWall(s0, 'p1', { r: 2, c: 2, o: 'v' })
assert.equal(w.wallsLeft.p1, 9, 'wall used up')
assert.equal(w.walls.length, 1)
assert.equal(w.turn, 'p2')
assert.equal(applyWall({ ...s0, wallsLeft: { p1: 0, p2: 10 } }, 'p1', { r: 2, c: 2, o: 'v' }), null, 'no walls left')

// winning: p1 reaches row 0
const near = { ...s0, pawns: { p1: { r: 1, c: 0 }, p2: { r: 8, c: 8 } } }
assert.equal(applyMove(near, 'p1', { r: 0, c: 0 }).winner, 'p1', 'reaching the far row wins')
const nearP2 = { ...s0, turn: 'p2', pawns: { p1: { r: 0, c: 8 }, p2: { r: 7, c: 0 } } }
assert.equal(applyMove(nearP2, 'p2', { r: 8, c: 0 }).winner, 'p2', 'p2 wins on row 8')

console.log('All quoridor tests passed ✅')
