export const TOTAL_ROUNDS = 6;
export const ROUND_MS = 60000;
const FAST_GUESS_REMAINING_MS = 40000;

const normalize = s => s.trim().toLowerCase().replace(/\s+/g, " ");

export function validateGuess(guess, word) {
  const g = normalize(guess);
  return g.length > 0 && g === normalize(word);
}

export function roundScores(scores, drawer, remainingMs) {
  const guesser = drawer === "p1" ? "p2" : "p1";
  const bonus = remainingMs > FAST_GUESS_REMAINING_MS ? 50 : 0;
  return {
    ...scores,
    [drawer]: (scores[drawer] || 0) + 100,
    [guesser]: (scores[guesser] || 0) + 200 + bonus
  };
}
