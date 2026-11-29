export const CATEGORIES = [
  { key: "love", label: "💕 Love" },
  { key: "movies", label: "🎬 Movies" },
  { key: "food", label: "🍕 Food & Travel" },
  { key: "silly", label: "😂 Silly & Dares" },
  { key: "aboutus", label: "🐼 About Us" },
  { key: "random", label: "🎲 Random" }
];

export const POINTS = [100, 200, 300, 400, 500];

const PERFORM = "(Performance! The other player decides 😄)";

// [text, answer] — 3 per point value per category. About Us has no answer: both players reveal.
const BANK = {
  love: {
    100: [
      ["What flower is most associated with Valentine's Day?", "The rose 🌹"],
      ["Which Roman god of love shoots arrows at people?", "Cupid"],
      ["What does 'XOXO' mean at the end of a message?", "Hugs and kisses"]
    ],
    200: [
      ["In which city was the famous 'love lock' bridge, the Pont des Arts?", "Paris"],
      ["Which Shakespeare play has the line 'Wherefore art thou Romeo?'", "Romeo and Juliet"],
      ["In many countries, which finger wears the wedding ring?", "The ring finger (4th finger) of the left hand"]
    ],
    300: [
      ["Which bird is a famous symbol of lifelong love: swans, pigeons or parrots?", "Swans 🦢"],
      ["What is the traditional gift for a 1st wedding anniversary?", "Paper"],
      ["Which monument did Shah Jahan build in memory of his wife?", "The Taj Mahal"]
    ],
    400: [
      ["Which hormone is nicknamed the 'cuddle hormone'?", "Oxytocin"],
      ["What is the traditional gift for a 25th wedding anniversary?", "Silver"],
      ["In Greek mythology, who is the goddess of love?", "Aphrodite"]
    ],
    500: [
      ["Which 1942 film features the song 'As Time Goes By'?", "Casablanca"],
      ["What do sea otters do while sleeping so they don't drift apart?", "They hold hands 🦦"],
      ["What is the traditional gift for a 50th wedding anniversary?", "Gold"]
    ]
  },
  movies: {
    100: [
      ["In 'Titanic', what is the name of Leonardo DiCaprio's character?", "Jack Dawson"],
      ["What kind of animal is Po in 'Kung Fu Panda'?", "A giant panda 🐼"],
      ["Which Disney princess falls in love with a Beast?", "Belle"]
    ],
    200: [
      ["In 'Shrek', what does Fiona turn into at night?", "An ogre"],
      ["Which movie has the line 'You had me at hello'?", "Jerry Maguire"],
      ["In 'Up', what does Carl tie to his house to make it fly?", "Balloons 🎈"]
    ],
    300: [
      ["What is the name of the snowman in 'Frozen'?", "Olaf"],
      ["Who wrote the novel 'The Notebook'?", "Nicholas Sparks"],
      ["Which 2016 musical stars Ryan Gosling and Emma Stone?", "La La Land"]
    ],
    400: [
      ["In 'Kung Fu Panda', what animal is Po's adoptive dad, Mr. Ping?", "A goose"],
      ["In 'Friends', Phoebe says Ross and Rachel are each other's… what?", "Lobster 🦞"],
      ["In 'Beauty and the Beast', what object is Lumière?", "A candelabra (candlestick)"]
    ],
    500: [
      ["In 'Ghost' (1990), what do Sam and Molly famously make together?", "Pottery"],
      ["In what year was the first 'Shrek' released?", "2001"],
      ["In 'Pride and Prejudice', what is Mr. Darcy's first name?", "Fitzwilliam"]
    ]
  },
  food: {
    100: [
      ["What is the main ingredient in guacamole?", "Avocado 🥑"],
      ["What do giant pandas eat almost all day long?", "Bamboo 🎋"],
      ["Which country is the home of pizza?", "Italy"]
    ],
    200: [
      ["Which country does sushi come from?", "Japan"],
      ["What is the main ingredient of hummus?", "Chickpeas"],
      ["Which spiky fruit is famous (and banned in some hotels) for its smell?", "Durian"]
    ],
    300: [
      ["What is the capital city of Japan?", "Tokyo"],
      ["Which spice is the most expensive in the world by weight?", "Saffron"],
      ["What is couscous made from?", "Semolina (durum wheat)"]
    ],
    400: [
      ["Tromsø is a famous Northern Lights town. Which country is it in?", "Norway"],
      ["Which Italian city is built on canals and famous for gondolas?", "Venice"],
      ["Which Chinese city is home to the famous Giant Panda Breeding Base?", "Chengdu"]
    ],
    500: [
      ["Which country has the most islands in the world?", "Sweden"],
      ["Which Spanish rice dish is cooked with saffron in a wide pan?", "Paella"],
      ["Which nut is marzipan made from?", "Almonds"]
    ]
  },
  silly: {
    100: [
      ["Dare: Do your best panda impression for 10 seconds! 🐼", PERFORM],
      ["What's heavier: a kilo of feathers or a kilo of bricks?", "Neither, they both weigh 1 kg!"],
      ["Dare: Make the most dramatic love-confession face you can 😍", PERFORM]
    ],
    200: [
      ["How many legs does a spider have?", "8"],
      ["Dare: Sing the chorus of a love song, badly, on purpose 🎤", PERFORM],
      ["What has keys but can't open locks?", "A piano 🎹"]
    ],
    300: [
      ["Dare: Talk like a pirate until your next turn 🏴‍☠️", PERFORM],
      ["Can a kangaroo jump higher than a house?", "Yes, houses can't jump 🦘"],
      ["What gets wetter the more it dries?", "A towel"]
    ],
    400: [
      ["Dare: Invent a brand-new cute nickname for your partner, right now 💕", PERFORM],
      ["Which animal can sleep standing up: horses, cats or pandas?", "Horses 🐴"],
      ["Dare: Tell your partner your worst pun. They decide if it's worth points 😂", PERFORM]
    ],
    500: [
      ["Dare: Dance like nobody's watching for 15 seconds 💃", PERFORM],
      ["About how many hours a day does a panda spend eating: 4, 8 or 14?", "About 14 hours 🎋"],
      ["Dare: Describe your partner in a 20-second epic movie-trailer voice 🎬", PERFORM]
    ]
  },
  aboutus: {
    100: [
      ["What is your partner's ultimate comfort food?"],
      ["What is your partner's favourite colour?"],
      ["What would your partner order at a coffee shop?"]
    ],
    200: [
      ["What would your partner order at a restaurant?"],
      ["What is your partner's all-time favourite movie?"],
      ["If your partner could have any pet, what would it be?"]
    ],
    300: [
      ["What is your partner's dream holiday destination?"],
      ["What is your partner's secret hidden talent?"],
      ["Which song reminds you of the two of you?"]
    ],
    400: [
      ["What is your partner's most-used emoji?"],
      ["What would your partner do with a totally free day?"],
      ["What is your partner most scared of?"]
    ],
    500: [
      ["What silly habit of yours does your partner secretly find cute?"],
      ["When did you first know you liked each other?"],
      ["Describe your partner's perfect dream date."]
    ]
  },
  random: {
    100: [
      ["How many days are in a leap year?", "366"],
      ["What colour do you get when you mix red and white?", "Pink 💕"],
      ["What is the largest ocean on Earth?", "The Pacific Ocean"]
    ],
    200: [
      ["How many continents are there?", "7"],
      ["Which planet is known as the Red Planet?", "Mars"],
      ["What colour are a giant panda's ears?", "Black 🐼"]
    ],
    300: [
      ["Which country lends pandas to zoos around the world ('panda diplomacy')?", "China"],
      ["What is the hardest natural substance?", "Diamond 💎"],
      ["How many hearts does an octopus have?", "3"]
    ],
    400: [
      ["What is the smallest prime number?", "2"],
      ["Which element has the chemical symbol 'Au'?", "Gold"],
      ["Who painted the Mona Lisa?", "Leonardo da Vinci"]
    ],
    500: [
      ["Roughly how much does a newborn giant panda weigh: 100 g, 1 kg or 5 kg?", "About 100 g 🐼"],
      ["What is the only mammal capable of true flight?", "The bat 🦇"],
      ["In what year did humans first land on the Moon?", "1969"]
    ]
  }
};

export const QUESTIONS = Object.entries(BANK).flatMap(([category, byPoints]) =>
  Object.entries(byPoints).flatMap(([points, list]) =>
    list.map(([text, answer], i) => ({
      id: `${category}-${points}-${i}`,
      category,
      points: Number(points),
      text,
      answer: answer ?? "",
      type: category === "aboutus" ? "aboutus" : "standard"
    }))
  )
);
