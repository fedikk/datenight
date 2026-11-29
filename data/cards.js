// 🐼 is the card back, so it can't also be a face.
const EMOJIS = ["🧸", "🐾", "🎋", "🌸", "💕", "🍜", "🎮", "🌙"];

export function generateMemoryCards() {
  const cards = [...EMOJIS, ...EMOJIS].map(pairId => ({ pairId, matched: false }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards.map((c, id) => ({ id, ...c }));
}
