// Winner of a finished game, or null (unfinished or a draw). Memory has no winner field, only scores.
export function winnerOf(state) {
  if (!state) return null;
  if (state.winner === "p1" || state.winner === "p2") return state.winner;
  if (state.done) {
    const { p1 = 0, p2 = 0 } = state.scores || {};
    return p1 === p2 ? null : p1 > p2 ? "p1" : "p2";
  }
  return null;
}
