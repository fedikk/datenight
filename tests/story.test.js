import assert from 'assert'
import { togetherSince, nextAnniversary, monthiversary, milestone, nameKey, STORY_START } from '../js/story-logic.js'
import { winnerOf } from '../js/records-logic.js'

assert.equal(STORY_START.getFullYear(), 2019)
assert.equal(STORY_START.getMonth(), 11, 'December')
assert.equal(STORY_START.getDate(), 19)

// live counter: calendar days since 19/12/2019 + time of day
assert.deepEqual(togetherSince(new Date(2026, 10, 29, 14, 22, 9)), { days: 2537, hours: 14, minutes: 22, seconds: 9 })
assert.deepEqual(togetherSince(new Date(2019, 11, 19, 0, 0, 0)), { days: 0, hours: 0, minutes: 0, seconds: 0 })
assert.equal(togetherSince(new Date(2020, 11, 19, 12)).days, 366, '2020 is a leap year')

// next anniversary
assert.deepEqual(nextAnniversary(new Date(2026, 10, 29, 9)), { years: 7, daysLeft: 20, isToday: false })
assert.deepEqual(nextAnniversary(new Date(2026, 11, 19, 23, 59)), { years: 7, daysLeft: 0, isToday: true })
assert.deepEqual(nextAnniversary(new Date(2026, 11, 20, 1)), { years: 8, daysLeft: 364, isToday: false })

// the 19th of every other month
assert.equal(monthiversary(new Date(2027, 0, 19)), 85, '85 months on 19/01/2027')
assert.equal(monthiversary(new Date(2027, 0, 18)), 0, 'not the 19th')
assert.equal(monthiversary(new Date(2026, 11, 19)), 0, 'the anniversary itself is celebrated separately')

// round-number milestones
assert.equal(milestone(2600), 2600)
assert.equal(milestone(3000), 3000)
assert.equal(milestone(2537), 0)
assert.equal(milestone(0), 0)

// names as database keys
assert.equal(nameKey('  Fedi '), 'fedi')
assert.equal(nameKey('Mimi.#$[]/'), 'mimi')
assert.equal(nameKey('Chloé'), 'chloé')

// who won a finished arcade game (memory has no winner field, only scores)
assert.equal(winnerOf({ winner: 'p1' }), 'p1')
assert.equal(winnerOf({ winner: 'draw' }), null)
assert.equal(winnerOf({ winner: '' }), null)
assert.equal(winnerOf({ done: true, scores: { p1: 3, p2: 5 } }), 'p2')
assert.equal(winnerOf({ done: true, scores: { p1: 4, p2: 4 } }), null)
assert.equal(winnerOf(null), null)

console.log('All story tests passed ✅')
