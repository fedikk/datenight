import { CATEGORIES, POINTS } from "../data/questions.js";

export function buildBoard(questions) {
  const tiles = [];
  for (const { key } of CATEGORIES) {
    for (const points of POINTS) {
      const options = questions.filter(q => q.category === key && q.points === points);
      const q = options[Math.floor(Math.random() * options.length)];
      tiles.push({ id: `${key}-${points}`, category: key, points, questionId: q.id, answered: false });
    }
  }
  return { tiles, scores: { p1: 0, p2: 0 } };
}

export function pickTile(board, tileId) {
  const tile = board.tiles.find(t => t.id === tileId);
  if (!tile) throw new Error(`no tile ${tileId}`);
  if (tile.answered) throw new Error("already answered");
  return {
    tile,
    newBoard: { ...board, tiles: board.tiles.map(t => (t.id === tileId ? { ...t, answered: true } : t)) }
  };
}

export function awardPoints(scores, playerId, points) {
  return { ...scores, [playerId]: (scores[playerId] || 0) + points };
}

export function isBoardComplete(board) {
  return board.tiles.every(t => t.answered);
}

export function bothReady(revealReady) {
  return revealReady?.p1?.ready === true && revealReady?.p2?.ready === true;
}
