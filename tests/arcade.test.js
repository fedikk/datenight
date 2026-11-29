import assert from 'assert'
import {
  checkWinTTT, isBoardFullTTT, seriesWinner, checkWinC4, dropPieceC4, isBoardFullC4, findPairs
} from '../js/arcade-logic.js'
import { generateMemoryCards } from '../data/cards.js'

// --- Tic-tac-toe ---
const tttRow = ['p1','p1','p1','','','','','','']
assert.equal(checkWinTTT(tttRow, 'p1'), true, 'ttt row win')
assert.equal(checkWinTTT(tttRow, 'p2'), false, 'ttt row win not p2')
assert.equal(checkWinTTT(['p2','','','p2','','','p2','',''], 'p2'), true, 'ttt col win')
assert.equal(checkWinTTT(['p1','','','','p1','','','','p1'], 'p1'), true, 'ttt diag win')
assert.equal(checkWinTTT(['','','p2','','p2','','p2','',''], 'p2'), true, 'ttt anti-diag win')
const tttNone = ['p1','p2','p1','p1','p2','p1','p2','p1','p2']
assert.equal(checkWinTTT(tttNone, 'p1'), false, 'ttt no win p1')
assert.equal(checkWinTTT(tttNone, 'p2'), false, 'ttt no win p2')
assert.equal(isBoardFullTTT(tttNone), true, 'ttt board full')
assert.equal(isBoardFullTTT(tttRow), false, 'ttt board not full')

// best of 3: first to 2 wins takes the series
assert.equal(seriesWinner({ p1: 1, p2: 1 }), null, 'no series winner yet')
assert.equal(seriesWinner({ p1: 2, p2: 0 }), 'p1', 'p1 wins series')
assert.equal(seriesWinner({ p1: 1, p2: 2 }), 'p2', 'p2 wins series')

// --- Connect 4 (index = row * 7 + col, row 0 = top, row 5 = bottom) ---
const empty = () => Array(42).fill('')
const c4h = empty(); c4h[35] = c4h[36] = c4h[37] = c4h[38] = 'p1'
assert.equal(checkWinC4(c4h, 'p1'), true, 'c4 horizontal win')
assert.equal(checkWinC4(c4h, 'p2'), false, 'c4 horizontal not p2')
const c4v = empty(); c4v[0] = c4v[7] = c4v[14] = c4v[21] = 'p2'
assert.equal(checkWinC4(c4v, 'p2'), true, 'c4 vertical win')
const c4dr = empty(); c4dr[0] = c4dr[8] = c4dr[16] = c4dr[24] = 'p1'
assert.equal(checkWinC4(c4dr, 'p1'), true, 'c4 diagonal down-right win')
const c4dl = empty(); c4dl[6] = c4dl[12] = c4dl[18] = c4dl[24] = 'p2'
assert.equal(checkWinC4(c4dl, 'p2'), true, 'c4 diagonal down-left win')
const wrap = empty(); wrap[4] = wrap[5] = wrap[6] = wrap[7] = 'p1'
assert.equal(checkWinC4(wrap, 'p1'), false, 'c4 does not wrap across rows')
const three = empty(); three[35] = three[36] = three[37] = 'p1'
assert.equal(checkWinC4(three, 'p1'), false, 'c4 three in a row is not a win')

const c4drop = empty()
assert.equal(dropPieceC4(c4drop, 0), 35, 'drop into empty col lands at bottom')
c4drop[35] = 'p1'
assert.equal(dropPieceC4(c4drop, 0), 28, 'drop into col with one piece')
c4drop[0] = c4drop[7] = c4drop[14] = c4drop[21] = c4drop[28] = 'p1'
assert.equal(dropPieceC4(c4drop, 0), -1, 'full col returns -1')
assert.equal(isBoardFullC4(empty()), false, 'empty c4 not full')
assert.equal(isBoardFullC4(Array(42).fill('p1')), true, 'full c4 board')

// --- Memory ---
const cards = [
  { id: 0, pairId: '🐼' }, { id: 1, pairId: '🎋' },
  { id: 2, pairId: '🐼' }, { id: 3, pairId: '🎋' }
]
assert.deepEqual(findPairs(cards, [0, 2]), [0, 2], 'matching pair found')
assert.deepEqual(findPairs(cards, [0, 1]), [], 'non-matching pair')
assert.deepEqual(findPairs(cards, [0, 0]), [], 'same card twice is not a pair')

const deck = generateMemoryCards()
assert.equal(deck.length, 16, '16 memory cards')
const counts = {}
for (const c of deck) counts[c.pairId] = (counts[c.pairId] || 0) + 1
assert.equal(Object.keys(counts).length, 8, '8 different pairs')
assert.ok(Object.values(counts).every(n => n === 2), 'each emoji appears twice')
assert.ok(deck.every(c => c.matched === false), 'cards start unmatched')

console.log('All arcade tests passed ✅')
