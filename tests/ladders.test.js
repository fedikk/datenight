import assert from 'assert'
import { LAST, LADDERS, SNAKES, LOVE, LOVE_PROMPTS, freshLadders, move, applyRoll } from '../js/ladders-logic.js'

assert.equal(LAST, 48, '48 squares')
for (const [from, to] of Object.entries(LADDERS)) assert.ok(Number(to) > Number(from), `ladder ${from} goes up`)
for (const [from, to] of Object.entries(SNAKES)) assert.ok(Number(to) < Number(from), `snake ${from} goes down`)
const ends = [...Object.keys(LADDERS), ...Object.values(LADDERS), ...Object.keys(SNAKES), ...Object.values(SNAKES), ...LOVE].map(Number)
assert.equal(new Set(ends).size, ends.length, 'no square is used by two ladders/snakes/love squares')
assert.ok(ends.every(n => n > 1 && n < LAST), 'start and finish stay plain')
assert.ok(LOVE_PROMPTS.length >= 8, 'a handful of love prompts')

// moving: step path, ladders, snakes, bounce-back
assert.deepEqual(move(0, 3), { path: [1, 2, 3], landing: 3, final: LADDERS[3], via: 'ladder' }, 'ladder at 3')
const snakeHead = Number(Object.keys(SNAKES)[0])
assert.deepEqual(move(snakeHead - 2, 2), { path: [snakeHead - 1, snakeHead], landing: snakeHead, final: SNAKES[snakeHead], via: 'snake' }, 'snake slide')
assert.deepEqual(move(0, 1), { path: [1], landing: 1, final: 1, via: null }, 'plain move')
assert.deepEqual(move(45, 3).final, 48, 'exact roll finishes')
assert.deepEqual(move(46, 4), { path: [47, 48, 47, 46], landing: 46, final: 46, via: null }, 'too high bounces back from the finish')

// rolling
const s0 = freshLadders('p1')
assert.deepEqual(s0.pos, { p1: 0, p2: 0 })
assert.equal(applyRoll(s0, 'p2', 3), null, 'not your turn')
assert.equal(applyRoll(s0, 'p1', 7), null, 'dice only go to 6')
assert.equal(applyRoll(s0, 'p1', 0), null, 'dice start at 1')
const r = applyRoll(s0, 'p1', 3)
assert.equal(r.pos.p1, LADDERS[3], 'climbed')
assert.equal(r.turn, 'p2', 'turn passes')
assert.equal(r.moves, 1, 'move counter for animations')
assert.deepEqual({ ...r.last, love: undefined }, { by: 'p1', roll: 3, from: 0, path: [1, 2, 3], to: LADDERS[3], via: 'ladder', love: undefined })
assert.equal(r.last.love, null, 'no love prompt on a ladder')

const loveSq = LOVE[0]
const l = applyRoll({ ...s0, pos: { p1: loveSq - 2, p2: 0 } }, 'p1', 2, () => 0)
assert.equal(l.last.love, 0, 'landing on a love square picks a prompt')

const win = applyRoll({ ...s0, pos: { p1: 46, p2: 10 } }, 'p1', 2)
assert.equal(win.winner, 'p1', 'reaching 48 wins')
assert.equal(applyRoll({ ...win, turn: 'p2' }, 'p2', 2), null, 'no rolls after the end')

console.log('All snakes & ladders tests passed ✅')
