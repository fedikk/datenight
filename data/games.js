// Everything the game-night menu shows. "arcade" games open straight inside the Mini Arcade.
export const SECTIONS = [
  { key: "talk", label: "💬 Talk & Love", short: "💬 Talk" },
  { key: "brain", label: "🧠 Brain Battles", short: "🧠 Brain" },
  { key: "luck", label: "🎲 Luck & Fun", short: "🎲 Luck" }
];

export const GAMES = [
  { id: "quiz", screen: "quiz", section: "talk", emoji: "🎯", name: "Couple Quiz", desc: "How in sync are you?", time: "20 min", cover: ["#FF9EC7", "#E91E8C"] },
  { id: "draw", screen: "draw", section: "talk", emoji: "🎨", name: "Draw & Guess", desc: "One draws, one guesses", time: "10 min", cover: ["#FFD966", "#FB8C00"] },
  { id: "guesswho", screen: "arcade", section: "talk", emoji: "🕵️", name: "Guess Who?", desc: "42 cartoon people, one secret", time: "10 min", cover: ["#B79CFF", "#7E57C2"] },
  { id: "quoridor", screen: "arcade", section: "brain", emoji: "🧱", name: "Quoridor", desc: "Race & wall your partner in", time: "10 min", cover: ["#FF8A80", "#E53935"] },
  { id: "battleship", screen: "arcade", section: "brain", emoji: "🚢", name: "Battleship", desc: "Hide your fleet, sink theirs", time: "15 min", cover: ["#7FB3FF", "#1E88E5"] },
  { id: "dots", screen: "arcade", section: "brain", emoji: "✏️", name: "Dots & Boxes", desc: "Close a box, play again", time: "5 min", cover: ["#A5D6A7", "#43A047"] },
  { id: "c4", screen: "arcade", section: "brain", emoji: "🔴", name: "Connect 4", desc: "Four in a row wins", time: "5 min", cover: ["#FFAB91", "#F4511E"] },
  { id: "ttt", screen: "arcade", section: "brain", emoji: "❌", name: "Tic-tac-toe", desc: "Pandas vs hearts, best of 3", time: "2 min", cover: ["#F8BBD0", "#EC407A"] },
  { id: "ladders", screen: "arcade", section: "luck", emoji: "🐍", name: "Snakes & Ladders", desc: "Climb, slide, love squares", time: "10 min", cover: ["#80DEEA", "#00ACC1"] },
  { id: "memory", screen: "arcade", section: "luck", emoji: "🃏", name: "Memory Cards", desc: "Find the pairs together", time: "5 min", cover: ["#CE93D8", "#AB47BC"] }
];
