export const CATEGORIES = [
  { key: "story", label: "💕 Our Story", short: "💕 Story" },
  { key: "likely", label: "🤔 Who's More Likely", short: "🤔 Likely" },
  { key: "knowme", label: "🐼 Know Me", short: "🐼 Know Me" },
  { key: "future", label: "🔮 Dreams & Future", short: "🔮 Future" },
  { key: "deep", label: "💬 Deep Talk", short: "💬 Deep" },
  { key: "fun", label: "😂 Just for Fun", short: "😂 Fun" }
];

export const POINTS = [100, 200, 300, 400, 500];

// "who" = each player secretly taps one of your two names; plain strings = each player types an answer.
// {picker} is replaced with the name of whoever picked the tile.
const who = text => ({ type: "who", text });

const BANK = {
  story: {
    100: ["In which city did we first meet?", who("Who said 'I love you' first?"), who("Who made the first move?")],
    200: ["Where did we go on our first date?", who("Who sent the very first message?"), "In which month did we become official?"],
    300: ["Which song feels like 'our song'?", who("Who fell for the other first?"), "What was our first trip or day out together?"],
    400: ["What did we eat on our first date?", who("Who was more nervous on our first date?"), "Describe our early days in 3 words."],
    500: ["What's our favourite memory together so far?", "What was the first gift we gave each other?", who("Who has changed the most since we met?")]
  },
  likely: {
    100: [who("Who is more likely to fall asleep during a movie?"), who("Who is more likely to eat the last slice?"), who("Who is more likely to be late?")],
    200: [who("Who is more likely to cry at a sad movie?"), who("Who is more likely to get lost, even with GPS?"), who("Who is more likely to start a pillow fight?")],
    300: [who("Who is more likely to forget an important date?"), who("Who is more likely to adopt a pet without asking?"), who("Who is more likely to spend all our money on snacks?")],
    400: [who("Who is more likely to win an argument?"), who("Who is more likely to say sorry first?"), who("Who is more likely to plan a surprise date?")],
    500: [who("Who is more likely to cry happy tears at a big life moment?"), who("Who is more likely to become famous?"), who("Who is more likely to survive a zombie apocalypse?")]
  },
  knowme: {
    100: ["What's {picker}'s favourite food?", "What's {picker}'s favourite colour?", "What's {picker}'s go-to drink?"],
    200: ["What's {picker}'s favourite movie or show?", "What's {picker}'s dream pet?", "What's {picker}'s favourite season?"],
    300: ["What would {picker} do with a totally free day?", "What's {picker}'s biggest pet peeve?", "What's {picker}'s secret hidden talent?"],
    400: ["What's {picker}'s biggest fear?", "What's {picker}'s most-used emoji?", "Which celebrity is {picker}'s secret crush?"],
    500: ["What's {picker}'s love language: words, hugs, gifts, time or help?", "What's {picker}'s dream job?", "What little thing always makes {picker}'s day better?"]
  },
  future: {
    100: ["Beach holiday or mountain cabin?", "City life or countryside?", "Cats, dogs or a pet panda? 🐼"],
    200: ["Which country should we visit next?", "What should our next date night be?", "What should we cook together next?"],
    300: ["Where should we live in 10 years?", "What skill should we learn together?", "What's one thing on our couple bucket list?"],
    400: ["What slightly crazy thing would our dream house have?", "How should we celebrate our next anniversary?", "If we won the lottery, what's the first thing we'd do?"],
    500: ["What tradition do we want to start as a couple?", "What does our perfect lazy Sunday look like in 5 years?", "What's one big dream we want to make real together?"]
  },
  deep: {
    100: ["What's one word that describes our relationship?", "What's our favourite way to spend time together?", "What are we best at as a team?"],
    200: ["What makes us laugh the most together?", "What's something we always agree on?", "What's the best advice we've given each other?"],
    300: ["What's something we've learned from each other?", "When do we feel closest to each other?", "What's our biggest strength as a couple?"],
    400: ["What's one thing we could do better as a couple?", "What's a hard moment we got through together?", "What do we argue about most? (Be honest 😅)"],
    500: ["What does 'home' mean to us?", "When did we know this was something special?", "What do we want to be like as a couple when we're old?"]
  },
  fun: {
    100: [who("Who's the better cook?"), who("Who takes longer to get ready?"), who("Who's the better dancer?")],
    200: ["If we were a famous duo, who would we be?", "What would our couple name be? (like Brangelina)", who("Who steals the blanket?")],
    300: ["If we were two animals, which ones would we be?", "What would our reality show be called?", who("Who would win in a race?")],
    400: ["Which emoji best describes us as a couple?", "If our love story was a movie, what genre would it be?", who("Who's funnier?")],
    500: ["What would our theme song be?", "If we opened a restaurant together, what would it serve?", "What would our panda names be? 🐼"]
  }
};

export const QUESTIONS = Object.entries(BANK).flatMap(([category, byPoints]) =>
  Object.entries(byPoints).flatMap(([points, list]) =>
    list.map((item, i) => ({
      id: `${category}-${points}-${i}`,
      category,
      points: Number(points),
      type: typeof item === "string" ? "text" : item.type,
      text: typeof item === "string" ? item : item.text
    }))
  )
);
