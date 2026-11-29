// Everything the hub shows about each game. "arcade" games open straight inside the Mini Arcade.
export const SECTIONS = [
  { key: "talk", label: "Talk & love", short: "Talk" },
  { key: "brain", label: "Brain battles", short: "Brain" },
  { key: "luck", label: "Luck & fun", short: "Luck" }
];

// tint = the polaroid "photo" colour (journal palette)
export const GAMES = [
  { id: "quiz", screen: "quiz", section: "talk", name: "Couple Quiz", desc: "How in sync are you?", time: "20 min", tint: "rose" },
  { id: "draw", screen: "draw", section: "talk", name: "Draw & Guess", desc: "One draws, one guesses", time: "10 min", tint: "butter" },
  { id: "guesswho", screen: "arcade", section: "talk", name: "Guess Who?", desc: "42 faces, one secret", time: "10 min", tint: "blush" },
  { id: "quoridor", screen: "arcade", section: "brain", name: "Quoridor", desc: "Race and wall each other in", time: "10 min", tint: "sage" },
  { id: "battleship", screen: "arcade", section: "brain", name: "Battleship", desc: "Hide your fleet, sink theirs", time: "15 min", tint: "sky" },
  { id: "dots", screen: "arcade", section: "brain", name: "Dots & Boxes", desc: "Close a box, play again", time: "5 min", tint: "lilac" },
  { id: "c4", screen: "arcade", section: "brain", name: "Connect 4", desc: "Four in a row wins", time: "5 min", tint: "rose" },
  { id: "ttt", screen: "arcade", section: "brain", name: "Tic-tac-toe", desc: "Best of three", time: "2 min", tint: "sky" },
  { id: "ladders", screen: "arcade", section: "luck", name: "Snakes & Ladders", desc: "Climb, slide, love squares", time: "10 min", tint: "sage" },
  { id: "memory", screen: "arcade", section: "luck", name: "Memory", desc: "Find the pairs", time: "5 min", tint: "butter" }
];
