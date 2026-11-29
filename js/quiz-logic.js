import { CATEGORIES, POINTS } from "../data/questions.js";

export const MAX_TEAM_POINTS = CATEGORIES.length * POINTS.reduce((a, b) => a + b, 0);

export function buildBoard(questions) {
  const tiles = [];
  for (const { key } of CATEGORIES) {
    for (const points of POINTS) {
      const options = questions.filter(q => q.category === key && q.points === points);
      const q = options[Math.floor(Math.random() * options.length)];
      tiles.push({ id: `${key}-${points}`, category: key, points, questionId: q.id, answered: false });
    }
  }
  return { tiles, scores: { team: 0 } };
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

export function isBoardComplete(board) {
  return board.tiles.every(t => t.answered);
}

export function bothReady(revealReady) {
  return revealReady?.p1?.ready === true && revealReady?.p2?.ready === true;
}

export function whoMatch(revealReady) {
  return bothReady(revealReady) && revealReady.p1.answer === revealReady.p2.answer;
}

export function addTeamPoints(scores, points) {
  return { team: (scores?.team || 0) + points };
}

export function syncPercent(team) {
  return Math.round((team / MAX_TEAM_POINTS) * 100);
}

export function fillName(text, name) {
  return text.replaceAll("{picker}", name);
}
