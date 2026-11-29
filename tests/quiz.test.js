import assert from 'assert'
import {
  buildBoard, pickTile, isBoardComplete, bothReady, whoMatch, addTeamPoints, syncPercent, fillName, MAX_TEAM_POINTS
} from '../js/quiz-logic.js'
import { QUESTIONS, CATEGORIES } from '../data/questions.js'

// question bank: 90 couple questions, 3 per category/points slot, ids unique
assert.deepEqual(CATEGORIES.map(c => c.key), ['story', 'likely', 'knowme', 'future', 'deep', 'fun'], 'six couple categories')
assert.equal(QUESTIONS.length, 90, 'bank has 90 questions')
assert.equal(new Set(QUESTIONS.map(q => q.id)).size, 90, 'question ids are unique')
assert.equal(QUESTIONS.filter(q => q.category === 'story' && q.points === 300).length, 3, '3 per slot')
assert.ok(QUESTIONS.every(q => q.type === 'who' || q.type === 'text'), 'every question is who or text')
assert.ok(QUESTIONS.filter(q => q.category === 'likely').every(q => q.type === 'who'), "who's more likely = who questions")
assert.ok(QUESTIONS.filter(q => q.category === 'knowme').every(q => q.text.includes('{picker}')), 'know me questions name the picker')
assert.ok(QUESTIONS.some(q => q.category === 'story' && q.type === 'who'), 'our story mixes in who questions')

// buildBoard returns exactly 30 tiles and a shared team score
const board = buildBoard(QUESTIONS)
assert.equal(board.tiles.length, 30, 'board has 30 tiles')
assert.equal(board.tiles.filter(t => t.category === 'knowme').length, 5, 'know me has 5 tiles')
assert.deepEqual(board.scores, { team: 0 }, 'team score starts at 0')
for (const t of board.tiles) {
  const q = QUESTIONS.find(q => q.id === t.questionId)
  assert.ok(q && q.category === t.category && q.points === t.points, `tile ${t.id} points at a matching question`)
}

// pickTile marks the tile answered, rejects a second pick
const { tile, newBoard } = pickTile(board, board.tiles[0].id)
assert.equal(newBoard.tiles[0].answered, true, 'tile is now answered')
assert.equal(board.tiles[0].answered, false, 'original board not mutated')
assert.equal(tile.points, board.tiles[0].points)
assert.throws(() => pickTile(newBoard, board.tiles[0].id), /already answered/, 'throws on answered tile')

assert.equal(isBoardComplete(board), false, 'board not complete')
assert.equal(isBoardComplete({ tiles: board.tiles.map(t => ({ ...t, answered: true })) }), true, 'full board is complete')

// bothReady
assert.equal(bothReady({ p1: { ready: true }, p2: null }), false, 'not both ready')
assert.equal(bothReady({ p1: { ready: true }, p2: { ready: true } }), true, 'both ready')
assert.equal(bothReady(null), false, 'null = not ready')

// whoMatch: both picked the same person
assert.equal(whoMatch({ p1: { ready: true, answer: 'p2' }, p2: { ready: true, answer: 'p2' } }), true, 'same pick matches')
assert.equal(whoMatch({ p1: { ready: true, answer: 'p1' }, p2: { ready: true, answer: 'p2' } }), false, 'different picks')

// team score
assert.deepEqual(addTeamPoints({ team: 300 }, 200), { team: 500 }, 'match adds tile points to the team')
assert.deepEqual(addTeamPoints(undefined, 100), { team: 100 }, 'missing scores start from 0')
assert.equal(MAX_TEAM_POINTS, 9000, 'all 30 tiles = 6 x (100..500)')
assert.equal(syncPercent(4500), 50, 'half the points = 50% in sync')
assert.equal(syncPercent(0), 0)
assert.equal(syncPercent(9000), 100)

// fillName puts the picker's name into Know Me questions
assert.equal(fillName("What's {picker}'s favourite food?", 'Mimi'), "What's Mimi's favourite food?")
assert.equal(fillName('Who said it first?', 'Mimi'), 'Who said it first?')

console.log('All quiz tests passed ✅')
