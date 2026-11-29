import assert from 'assert'
import { CHARACTERS } from '../data/characters.js'
import { freshGuessWho, ask, answer, guess, toggleDown } from '../js/guesswho-logic.js'

// 24 characters, every trait well spread so yes/no questions are useful
assert.equal(CHARACTERS.length, 24, '24 characters')
assert.equal(new Set(CHARACTERS.map(c => c.id)).size, 24, 'unique ids')
assert.equal(new Set(CHARACTERS.map(c => c.name)).size, 24, 'unique names')
const count = key => CHARACTERS.reduce((m, c) => ({ ...m, [c[key]]: (m[c[key]] || 0) + 1 }), {})
assert.deepEqual(Object.values(count('animal')), [4, 4, 4, 4, 4, 4], '6 animals x 4')
assert.deepEqual(Object.values(count('accessory')), [6, 6, 6, 6], '4 accessories x 6')
assert.deepEqual(Object.values(count('color')), [6, 6, 6, 6], '4 colours x 6')
assert.deepEqual(Object.values(count('snack')), [8, 8, 8], '3 snacks x 8')
assert.equal(new Set(CHARACTERS.map(c => `${c.animal}${c.accessory}${c.color}${c.snack}`)).size, 24, 'no two look the same')

// secrets
for (let i = 0; i < 50; i++) {
  const s = freshGuessWho('p1')
  assert.ok(CHARACTERS.some(c => c.id === s.secrets.p1) && CHARACTERS.some(c => c.id === s.secrets.p2), 'secrets are real characters')
  assert.notEqual(s.secrets.p1, s.secrets.p2, 'different secret characters')
}

const s0 = { ...freshGuessWho('p1'), secrets: { p1: CHARACTERS[0].id, p2: CHARACTERS[5].id } }

// ask -> answer -> turn passes
assert.equal(ask(s0, 'p2', 'Hat?'), null, "can't ask on partner's turn")
assert.equal(ask(s0, 'p1', '   '), null, 'empty question')
const asked = ask(s0, 'p1', ' Does your character wear a hat? ')
assert.deepEqual(asked.pending, { by: 'p1', text: 'Does your character wear a hat?' })
assert.equal(ask(asked, 'p1', 'Another?'), null, 'one question at a time')
assert.equal(answer(asked, 'p1', true), null, "you can't answer your own question")
const answered = answer(asked, 'p2', false)
assert.equal(answered.pending, null)
assert.deepEqual(answered.log.at(-1), { by: 'p1', text: 'Does your character wear a hat?', yes: false })
assert.equal(answered.turn, 'p2', 'turn passes after the answer')
assert.equal(guess(asked, 'p1', CHARACTERS[5].id), null, "can't guess while a question is waiting")

// crossing out cards is per player and toggles
const down = toggleDown(s0, 'p1', CHARACTERS[3].id)
assert.equal(down.down.p1[CHARACTERS[3].id], true)
assert.equal(toggleDown(down, 'p1', CHARACTERS[3].id).down.p1[CHARACTERS[3].id], undefined, 'tap again to restore')

// guessing
const right = guess(s0, 'p1', CHARACTERS[5].id)
assert.equal(right.winner, 'p1', 'right guess wins')
assert.deepEqual(right.lastGuess, { by: 'p1', id: CHARACTERS[5].id, correct: true })
const wrong = guess(s0, 'p1', CHARACTERS[6].id)
assert.equal(wrong.winner, 'p2', 'wrong guess loses')
assert.equal(guess(s0, 'p2', CHARACTERS[0].id), null, 'only on your turn')
assert.equal(ask(right, 'p2', 'Hat?'), null, 'game over')

console.log('All guess who tests passed ✅')
