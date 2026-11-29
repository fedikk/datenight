export const ANIMALS = [
  { key: "panda", emoji: "🐼", label: "Panda" },
  { key: "bear", emoji: "🐻", label: "Bear" },
  { key: "cat", emoji: "🐱", label: "Cat" },
  { key: "fox", emoji: "🦊", label: "Fox" },
  { key: "bunny", emoji: "🐰", label: "Bunny" },
  { key: "koala", emoji: "🐨", label: "Koala" }
];
export const ACCESSORIES = [
  { key: "hat", emoji: "🎩", label: "Top hat" },
  { key: "glasses", emoji: "👓", label: "Glasses" },
  { key: "bow", emoji: "🎀", label: "Bow" },
  { key: "none", emoji: "", label: "Nothing" }
];
export const COLORS = [
  { key: "pink", hex: "#FFD6E8", label: "Pink" },
  { key: "blue", hex: "#D6E9FF", label: "Blue" },
  { key: "yellow", hex: "#FFF3C4", label: "Yellow" },
  { key: "green", hex: "#D8F5D6", label: "Green" }
];
export const SNACKS = [
  { key: "strawberry", emoji: "🍓", label: "Strawberry" },
  { key: "donut", emoji: "🍩", label: "Donut" },
  { key: "noodles", emoji: "🍜", label: "Noodles" }
];

const NAMES = [
  "Bao", "Mochi", "Kiki", "Luna", "Coco", "Pip", "Taro", "Nala",
  "Momo", "Suki", "Yuzu", "Bubbles", "Peach", "Biscuit", "Ziggy", "Hazel",
  "Noodle", "Pudding", "Toffee", "Olive", "Maple", "Sprout", "Waffle", "Tofu"
];

// Every animal wears each accessory once; colour and snack rotate so every trait splits the board evenly.
export const CHARACTERS = ANIMALS.flatMap((animal, a) =>
  ACCESSORIES.map((acc, k) => {
    const i = a * ACCESSORIES.length + k;
    return {
      id: `c${i}`,
      name: NAMES[i],
      animal: animal.key,
      accessory: acc.key,
      color: COLORS[(a + k) % COLORS.length].key,
      snack: SNACKS[(a + 2 * k) % SNACKS.length].key
    };
  })
);

export const look = (list, key) => list.find(x => x.key === key);
