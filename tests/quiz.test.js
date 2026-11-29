import assert from 'assert'
import { buildBoard, pickTile, awardPoints, isBoardComplete, bothReady } from '../js/quiz-logic.js'
import { QUESTIONS } from '../data/questions.js'

// question bank: 90 questions, 3 per category/points slot, ids unique
assert.equal(QUESTIONS.length, 90, 'bank has 90 questions')
assert.equal(new Set(QUESTIONS.map(q => q.id)).size, 90, 'question ids are unique')
assert.equal(QUESTIONS.filter(q => q.category === 'love' && q.points === 300).length, 3, '3 per slot')
assert.ok(QUESTIONS.filter(q => q.category === 'aboutus').every(q => q.type === 'aboutus'), 'aboutus typed')

// buildBoard returns exactly 30 tiles
const board = buildBoard(QUESTIONS)
assert.equal(board.tiles.length, 30, 'board has 30 tiles')
assert.equal(board.tiles.filter(t => t.category === 'love').length, 5, 'love has 5 tiles')
assert.equal(board.tiles.filter(t => t.category === 'aboutus').length, 5, 'aboutus has 5 tiles')
assert.deepEqual(board.scores, { p1: 0, p2: 0 }, 'scores start at 0')
for (const t of board.tiles) {
  const q = QUESTIONS.find(q => q.id === t.questionId)
  assert.ok(q, `tile ${t.id} points at a real question`)
  assert.equal(q.category, t.category, 'question category matches tile')
  assert.equal(q.points, t.points, 'question points match tile')
  assert.equal(t.answered, false, 'tiles start unanswered')
}

// pickTile returns the tile and marks it answered
const { tile, newBoard } = pickTile(board, board.tiles[0].id)
assert.equal(newBoard.tiles[0].answered, true, 'tile is now answered')
assert.equal(board.tiles[0].answered, false, 'original board not mutated')
assert.equal(tile.points, board.tiles[0].points, 'tile has correct points')

// pickTile on already-answered tile throws
assert.throws(() => pickTile(newBoard, board.tiles[0].id), /already answered/, 'throws on answered tile')

// awardPoints adds to correct player
assert.deepEqual(awardPoints({ p1: 100, p2: 0 }, 'p1', 300), { p1: 400, p2: 0 }, 'p1 score updated')
assert.deepEqual(awardPoints({ p1: 100, p2: 0 }, 'p2', 200), { p1: 100, p2: 200 }, 'p2 score updated')

// isBoardComplete
assert.equal(isBoardComplete(board), false, 'board not complete')
assert.equal(isBoardComplete({ tiles: board.tiles.map(t => ({ ...t, answered: true })) }), true, 'full board is complete')

// bothReady — true only when both p1 and p2 are ready
assert.equal(bothReady({ p1: { ready: true }, p2: null }), false, 'not both ready')
assert.equal(bothReady({ p1: { ready: true }, p2: { ready: true } }), true, 'both ready')
assert.equal(bothReady(null), false, 'null = not ready')

console.log('All quiz tests passed ✅')
