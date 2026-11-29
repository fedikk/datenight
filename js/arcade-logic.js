const TTT_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

export function checkWinTTT(board, player) {
  return TTT_LINES.some(line => line.every(i => board[i] === player));
}

export function isBoardFullTTT(board) {
  return board.every(c => c !== "");
}

export function seriesWinner(scores, winsNeeded = 2) {
  if ((scores.p1 || 0) >= winsNeeded) return "p1";
  if ((scores.p2 || 0) >= winsNeeded) return "p2";
  return null;
}

export const C4_COLS = 7;
export const C4_ROWS = 6;

export function checkWinC4(board, player) {
  const at = (r, c) => r >= 0 && r < C4_ROWS && c >= 0 && c < C4_COLS && board[r * C4_COLS + c] === player;
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < C4_ROWS; r++) {
    for (let c = 0; c < C4_COLS; c++) {
      for (const [dr, dc] of directions) {
        if ([0, 1, 2, 3].every(k => at(r + dr * k, c + dc * k))) return true;
      }
    }
  }
  return false;
}

export function dropPieceC4(board, col) {
  for (let r = C4_ROWS - 1; r >= 0; r--) {
    const i = r * C4_COLS + col;
    if (board[i] === "") return i;
  }
  return -1;
}

export function isBoardFullC4(board) {
  return board.every(c => c !== "");
}

export function findPairs(cards, flipped) {
  const [a, b] = flipped;
  return a !== b && cards[a].pairId === cards[b].pairId ? [a, b] : [];
}
