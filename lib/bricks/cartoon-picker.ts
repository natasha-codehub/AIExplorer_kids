import type { Brick } from "./types";

const cartoonPicker: Brick = {
  id: "cartoon-picker",
  week: 1,
  shelf: "everyday",
  shelfLabel: "Everyday",
  cardTitle: "How does YouTube pick?",
  cardEmoji: "📺",
  cardLine: "Build a cartoon picker with your family.",
  toolWord: "picker",

  story: {
    panels: [
      { emoji: "🛋️📱", text: "It is Sunday morning. You finish a cartoon on the family phone." },
      { emoji: "✨", text: "Before you can blink, YouTube shows the next one. And it is one you love!" },
      { emoji: "👧📱", text: "Later, your sister takes the same phone. Same app. But she sees totally different cartoons." },
      { emoji: "🤔", text: "Nobody told YouTube what you like. Nobody told it what she likes. So how does it know?" },
      { emoji: "🔍", text: "Here is a secret. AI looks at lots of examples, finds a pattern, and uses it to guess. Today you will build that trick yourself." },
    ],
    question: "Why does the app show you this cartoon and not your sister?",
  },

  build: {
    mode: "family",
    intro: [
      "You will build a cartoon picker.",
      "A picker guesses what you will like.",
      "First, you rate some cartoons.",
      "Then 3 people in your family rate them too.",
      "Then you find who has taste like yours.",
    ],
    items: [
      { id: "doraemon", name: "Doraemon", emoji: "🤖" },
      { id: "shinchan", name: "Shinchan", emoji: "👦" },
      { id: "oggy", name: "Oggy and the Cockroaches", emoji: "🪳" },
      { id: "tomjerry", name: "Tom and Jerry", emoji: "🐭" },
      { id: "pokemon", name: "Pokémon", emoji: "⚡" },
      { id: "motupatlu", name: "Motu Patlu", emoji: "🍩" },
    ],
    scaleMin: 1,
    scaleMax: 5,
    scaleWord: "stars",
    meLabel: "You",
    meRatePrompt: "Rate each cartoon. Tap 'Not seen' if you have not watched it. Leave at least one 'Not seen'.",
    raterCount: 3,
    raterChoices: ["Mum", "Dad", "Sister", "Brother", "Grandma", "Grandpa", "Aunt", "Uncle", "Cousin"],
    handOverPrompt: "Give the phone to a family member.",
    notSeenLabel: "Not seen",
    compareTitle: "Count the differences",
    pickPrompt: "Who has taste most like yours? Tap the person with the smallest total.",
    useAnswerPrompt: (m) => `You have not seen these. Which one did ${m} give the most stars?`,
    ahaTitle: "Your picker says: watch",
    ahaLine: "Oh, so that's how YouTube knows.",
    ahaExplain:
      "YouTube does what you just did. It finds people with taste like yours. Then it shows you what they liked. It just does it with millions of people, very fast.",
  },

  fail: {
    title: "Make it fail",
    intro: "A new cousin joins your picker. Kabir is 4 years old. He rated only one cartoon.",
    newcomer: {
      id: "kabir",
      label: "Cousin Kabir",
      emoji: "🧒",
      values: {}, // filled at runtime: same rating as you on one cartoon you rated
      answer: { name: "Baby Songs Time", emoji: "🍼" },
    },
    wrongLine: (a) => `Your picker says Kabir is your best match. It tells you to watch ${a}!`,
    question: "Why did your picker get it wrong?",
    options: [
      { id: "few", text: "Kabir rated only one cartoon. That is too few to know his taste." },
      { id: "baby", text: "Baby shows are not allowed in the picker." },
      { id: "broken", text: "The phone made a counting mistake." },
    ],
    correctId: "few",
    hint: "Not quite. Look at how many cartoons Kabir rated.",
    lesson: "Too few examples make a bad guess.",
  },

  done: {
    sayPrompt: "How does the app pick? Say it out loud in one line.",
    targetLine: "The app finds people with taste like mine.",
    cardTitle: "I built a cartoon picker",
    cardEmoji: "📺",
  },
};

export default cartoonPicker;
