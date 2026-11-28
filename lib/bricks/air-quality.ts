import type { Brick } from "./types";

const airQuality: Brick = {
  id: "air-quality",
  week: 1,
  shelf: "school",
  shelfLabel: "School",
  cardTitle: "Will the air be bad tomorrow?",
  cardEmoji: "🌫️",
  cardLine: "Build an air guesser from past days.",
  toolWord: "guesser",

  story: {
    panels: [
      { emoji: "🏫🏃‍♀️", text: "Meera's school has sports day tomorrow. She has practised her race for weeks." },
      { emoji: "😷", text: "But last year, sports day was cancelled. The air was too smoky to run." },
      { emoji: "📱", text: "Her dad checks an app. It says: 'Air tomorrow: Bad'." },
      { emoji: "🤔", text: "Tomorrow has not happened yet. So how can an app know?" },
      { emoji: "🔍", text: "Here is a secret. AI looks at lots of examples, finds a pattern, and uses it to guess. Today you will build that trick yourself." },
    ],
    question: "How can an app guess tomorrow's air before tomorrow comes?",
  },

  build: {
    mode: "preset",
    intro: [
      "You will build an air guesser.",
      "You have notes from 4 past days.",
      "Each note has wind, smoke and traffic.",
      "Each note also says what the air was like the next day.",
      "You will find the past day most like today.",
    ],
    items: [
      { id: "wind", name: "Wind", emoji: "🌬️" },
      { id: "smoke", name: "Smoke", emoji: "🔥" },
      { id: "traffic", name: "Traffic", emoji: "🚗" },
    ],
    scaleMin: 1,
    scaleMax: 5,
    scaleWord: "points",
    scaleHint: "1 means very little. 5 means a lot.",
    meLabel: "Today",
    meDescription: "Here is today. No wind. Lots of smoke from farm fires. Lots of traffic.",
    me: { wind: 1, smoke: 4, traffic: 4 },
    rows: [
      { id: "mon", label: "Monday", emoji: "📅", values: { wind: 4, smoke: 1, traffic: 3 }, answer: { name: "Clean", emoji: "🟢" } },
      { id: "tue", label: "Tuesday", emoji: "📅", values: { wind: 1, smoke: 5, traffic: 4 }, answer: { name: "Bad", emoji: "🔴" } },
      { id: "wed", label: "Wednesday", emoji: "📅", values: { wind: 3, smoke: 3, traffic: 2 }, answer: { name: "Okay", emoji: "🟡" } },
      { id: "thu", label: "Thursday", emoji: "📅", values: { wind: 2, smoke: 2, traffic: 5 }, answer: { name: "Okay", emoji: "🟡" } },
    ],
    compareTitle: "Count the differences",
    pickPrompt: "Which past day is most like today? Tap the day with the smallest total.",
    useAnswerPrompt: (m) => `What was the air like the day after ${m}? That is your guess for tomorrow.`,
    answerChoices: [
      { name: "Clean", emoji: "🟢" },
      { name: "Okay", emoji: "🟡" },
      { name: "Bad", emoji: "🔴" },
    ],
    ahaTitle: "Your guesser says: air tomorrow will be",
    ahaLine: "Oh, so that's how the air app knows.",
    ahaExplain:
      "Air apps do what you just did. They find past days that look like today. Then they check what happened next. They just use thousands of days, very fast.",
  },

  fail: {
    title: "Make it fail",
    intro: "A new note is added. Someone was in a hurry. They wrote down only the traffic.",
    newcomer: {
      id: "rush",
      label: "Rushed note",
      emoji: "📝",
      values: { wind: null, smoke: null, traffic: 4 },
      answer: { name: "Clean", emoji: "🟢" },
    },
    wrongLine: (a) => `Your guesser says the rushed note is most like today. It guesses the air will be ${a}! But today has lots of smoke and no wind.`,
    question: "Why did your guesser get it wrong?",
    options: [
      { id: "few", text: "The note had only one thing written down. That is too little to compare." },
      { id: "traffic", text: "Traffic does not change the air at all." },
      { id: "broken", text: "The phone made a counting mistake." },
    ],
    correctId: "few",
    hint: "Not quite. Look at how many things the rushed note wrote down.",
    lesson: "Too few examples make a bad guess.",
  },

  done: {
    sayPrompt: "How does the air app guess? Say it out loud in one line.",
    targetLine: "The app finds past days like today and checks what happened next.",
    cardTitle: "I built an air guesser",
    cardEmoji: "🌫️",
  },
};

export default airQuality;
