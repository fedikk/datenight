export const SKIN = ["#FFDBB4", "#F1C27D", "#E0AC69", "#C68642", "#8D5524"];

export const HAIR_COLORS = {
  black: "#2D2D2D", brown: "#6B4226", blonde: "#F2C94C", red: "#D9572B", grey: "#B8B8B8", pink: "#FF85B3"
};

export const SHIRTS = {
  blue: "#7FB3FF", green: "#7ED6A0", pink: "#FF9EC7", yellow: "#FFD966", purple: "#B79CFF", red: "#FF7A7A", brown: "#C49A6C"
};

// name, skin, hair style, hair colour, glasses, hat, facial hair, earrings, shirt
const PEOPLE = [
  ["Alex", 0, "short", "brown", 1, 0, "none", 0, "blue"],
  ["Sam", 2, "bald", "black", 0, 0, "beard", 0, "green"],
  ["Maria", 1, "long", "black", 0, 0, "none", 1, "pink"],
  ["Leo", 3, "curly", "black", 0, 1, "none", 0, "yellow"],
  ["Nina", 0, "bun", "red", 1, 0, "none", 1, "purple"],
  ["Omar", 4, "short", "black", 0, 0, "moustache", 0, "red"],
  ["Zoe", 2, "long", "blonde", 0, 1, "none", 0, "blue"],
  ["Hugo", 0, "short", "grey", 1, 0, "beard", 0, "brown"],
  ["Lina", 3, "long", "brown", 1, 0, "none", 1, "green"],
  ["Max", 1, "short", "blonde", 0, 0, "none", 0, "red"],
  ["Sofia", 2, "curly", "red", 0, 0, "none", 1, "yellow"],
  ["Yuki", 1, "bun", "black", 1, 0, "none", 0, "pink"],
  ["Ben", 0, "curly", "brown", 0, 0, "moustache", 0, "blue"],
  ["Chloé", 0, "long", "pink", 0, 0, "none", 1, "purple"],
  ["Karim", 3, "short", "brown", 0, 1, "beard", 0, "green"],
  ["Emma", 1, "bun", "blonde", 0, 0, "none", 0, "red"],
  ["Tom", 2, "bald", "grey", 1, 0, "moustache", 0, "yellow"],
  ["Ines", 4, "curly", "black", 1, 0, "none", 1, "blue"],
  ["Paul", 1, "short", "red", 0, 0, "beard", 0, "purple"],
  ["Rosa", 4, "long", "grey", 0, 0, "none", 1, "pink"],
  ["Adam", 2, "curly", "blonde", 1, 1, "none", 0, "brown"],
  ["Lea", 3, "bun", "pink", 0, 0, "none", 1, "green"],
  ["Noah", 4, "short", "blonde", 0, 1, "none", 0, "yellow"],
  ["Mia", 0, "long", "red", 1, 0, "none", 0, "brown"]
];

export const CHARACTERS = PEOPLE.map(([name, skin, hairStyle, hairColor, glasses, hat, facialHair, earrings, shirt], i) => ({
  id: `c${i}`, name, skin, hairStyle, hairColor,
  glasses: !!glasses, hat: !!hat, facialHair, earrings: !!earrings, shirt
}));
