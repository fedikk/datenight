import assert from 'assert'
import { validateGuess, roundScores, TOTAL_ROUNDS, ROUND_MS } from '../js/draw-logic.js'
import { WORDS } from '../data/words.js'

// word bank
assert.equal(WORDS.length, 120, 'word bank has 120 words')
assert.equal(new Set(WORDS.map(w => w.toLowerCase())).size, 120, 'words are unique')

// validateGuess: case-insensitive, trimmed, non-empty
assert.equal(validateGuess('panda', 'Panda'), true)
assert.equal(validateGuess('PANDA', 'panda'), true)
assert.equal(validateGuess('  panda  ', 'panda'), true)
assert.equal(validateGuess('teddy   bear', 'teddy bear'), true, 'collapses inner spaces')
assert.equal(validateGuess('bear', 'panda'), false)
assert.equal(validateGuess('', 'panda'), false)
assert.equal(validateGuess('   ', ''), false, 'blank never matches')

// game constants from the spec
assert.equal(TOTAL_ROUNDS, 6)
assert.equal(ROUND_MS, 60000)

// roundScores: guesser +200, drawer +100, guesser +50 if guessed within first 20s (>40s left)
assert.deepEqual(roundScores({ p1: 0, p2: 0 }, 'p1', 30000), { p1: 100, p2: 200 }, 'normal guess')
assert.deepEqual(roundScores({ p1: 0, p2: 0 }, 'p1', 45000), { p1: 100, p2: 250 }, 'fast guess bonus')
assert.deepEqual(roundScores({ p1: 50, p2: 10 }, 'p2', 40000), { p1: 250, p2: 110 }, 'exactly 20s in: no bonus')

console.log('All draw tests passed ✅')
