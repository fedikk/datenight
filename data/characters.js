export const SKIN = ["#FFDBB4", "#F1C27D", "#E0AC69", "#C68642", "#8D5524"];

export const HAIR_COLORS = {
  black: "#2D2D2D", brown: "#6B4226", blonde: "#F2C94C", red: "#D9572B", grey: "#B8B8B8", pink: "#FF85B3"
};

export const SHIRTS = {
  blue: "#7FB3FF", green: "#7ED6A0", pink: "#FF9EC7", yellow: "#FFD966", purple: "#B79CFF", red: "#FF7A7A", brown: "#C49A6C"
};

// name, skin, hair style, hair colour, glasses, hat, facial hair, earrings, shirt, freckles
const PEOPLE = [
  ["Alex", 0, "short", "brown", 1, 0, "none", 0, "blue", 0],
  ["Sam", 2, "bald", "black", 0, 0, "beard", 0, "green", 0],
  ["Maria", 1, "long", "black", 0, 0, "none", 1, "pink", 0],
  ["Leo", 3, "curly", "black", 0, 1, "none", 0, "yellow", 0],
  ["Nina", 0, "bun", "red", 1, 0, "none", 1, "purple", 0],
  ["Omar", 4, "short", "black", 0, 0, "moustache", 0, "red", 0],
  ["Zoe", 2, "long", "blonde", 0, 1, "none", 0, "blue", 1],
  ["Hugo", 0, "short", "grey", 1, 0, "beard", 0, "brown", 0],
  ["Lina", 3, "long", "brown", 1, 0, "none", 1, "green", 0],
  ["Max", 1, "short", "blonde", 0, 0, "none", 0, "red", 1],
  ["Sofia", 2, "curly", "red", 0, 0, "none", 1, "yellow", 0],
  ["Yuki", 1, "bun", "black", 1, 0, "none", 0, "pink", 0],
  ["Ben", 0, "curly", "brown", 0, 0, "moustache", 0, "blue", 1],
  ["Chloé", 0, "long", "pink", 0, 0, "none", 1, "purple", 0],
  ["Karim", 3, "short", "brown", 0, 1, "beard", 0, "green", 0],
  ["Emma", 1, "bun", "blonde", 0, 0, "none", 0, "red", 0],
  ["Tom", 2, "bald", "grey", 1, 0, "moustache", 0, "yellow", 0],
  ["Ines", 4, "curly", "black", 1, 0, "none", 1, "blue", 0],
  ["Paul", 1, "short", "red", 0, 0, "beard", 0, "purple", 0],
  ["Rosa", 4, "long", "grey", 0, 0, "none", 1, "pink", 0],
  ["Adam", 2, "curly", "blonde", 1, 1, "none", 0, "brown", 0],
  ["Lea", 3, "bun", "pink", 0, 0, "none", 1, "green", 0],
  ["Noah", 4, "short", "blonde", 0, 1, "none", 0, "yellow", 0],
  ["Mia", 0, "long", "red", 1, 0, "none", 0, "brown", 1],
  ["Lucas", 1, "spiky", "brown", 0, 0, "none", 0, "green", 1],
  ["Ana", 3, "ponytail", "black", 0, 0, "none", 1, "blue", 0],
  ["Felix", 0, "spiky", "blonde", 1, 0, "none", 0, "purple", 0],
  ["Jade", 2, "ponytail", "red", 0, 1, "none", 0, "pink", 1],
  ["Victor", 4, "bald", "black", 0, 0, "beard", 1, "brown", 0],
  ["Clara", 1, "long", "brown", 0, 0, "none", 0, "yellow", 1],
  ["Theo", 3, "curly", "red", 0, 0, "none", 0, "purple", 1],
  ["Amira", 2, "ponytail", "brown", 1, 0, "none", 1, "red", 0],
  ["Oscar", 1, "short", "black", 0, 1, "moustache", 0, "blue", 0],
  ["Lola", 0, "bun", "brown", 0, 0, "none", 1, "yellow", 1],
  ["Ryan", 3, "spiky", "black", 0, 0, "beard", 0, "red", 0],
  ["Elsa", 0, "long", "blonde", 1, 0, "none", 1, "green", 0],
  ["Marco", 2, "short", "grey", 0, 1, "beard", 0, "red", 0],
  ["Hana", 1, "ponytail", "pink", 1, 0, "none", 0, "blue", 1],
  ["Jules", 4, "spiky", "red", 0, 0, "none", 1, "brown", 0],
  ["Iris", 3, "long", "grey", 1, 1, "none", 0, "purple", 0],
  ["Nora", 2, "bun", "grey", 1, 0, "none", 1, "green", 0],
  ["Kenji", 1, "spiky", "pink", 0, 0, "moustache", 0, "purple", 0]
];

export const CHARACTERS = PEOPLE.map(([name, skin, hairStyle, hairColor, glasses, hat, facialHair, earrings, shirt, freckles], i) => ({
  id: `c${i}`, name, skin, hairStyle, hairColor,
  glasses: !!glasses, hat: !!hat, facialHair, earrings: !!earrings, shirt, freckles: !!freckles
}));
