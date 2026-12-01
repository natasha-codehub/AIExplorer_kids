// One mission = one content file. Every mission uses the same 4 moves:
// Case file -> Prototype -> Test it -> Teach Spark, then Mission complete.
// The Prototype and Test moves use one idea: "find the closest match by
// counting differences, then use what that match did". Only the data changes.

export type Item = {
  id: string;
  name: string;
  short: string; // column letter in the table
};

export type Row = {
  id: string;
  label: string;
  initial: string;
  color: string; // avatar colour
  values: Record<string, number | null>; // null = not seen / not written down
  answer?: { name: string; detail?: string }; // preset rows: what happened next
  fave?: string; // family rows: one more show they love that is not on the list
};

type PrototypeBase = {
  items: Item[];
  legend: string; // under the table
  meLabel: string; // "You", "Today"
  sparkIntro: string; // speech bubble before the table
  sparkFound: string; // speech bubble after the match is found
  compareLine: string; // the instruction under the table
  showDiffCta: string;
  rowWord: string; // "person", "day"
  pickPrompt: string;
  saysLabel: string; // "YOUR PICKER SAYS: WATCH THIS RECOMMENDATION"
  patternLine: string; // "You found a pattern..." (bold part first)
  patternBold: string;
};

export type FamilyPrototype = PrototypeBase & {
  mode: "family";
  raterChoices: string[];
  raterCount: number;
  meRatePrompt: string;
  notSeenLabel: string;
  sample: Row[]; // used when no family is around
  extras: string[]; // shows not on the list, for "one more show you love"
  favePrompt: string;
  saysWhyFave: (match: string, show: string) => string;
  saysTitle: (show: string) => string;
  saysWhy: (match: string, stars: number) => string;
};

export type PresetPrototype = PrototypeBase & {
  mode: "preset";
  me: Record<string, number>;
  rows: Row[];
  saysTitle: (answer: string) => string;
  saysWhy: (match: string, answer: string) => string;
};

// The "brick card" the AI coach reads before it answers the kid at Teach Spark.
// The AI never shows keyIdea or giveAway words to the kid. They are there so it
// can check his line and point at the gap without saying the answer.
export type CoachCard = {
  keyIdea: string; // the idea in one line, for the AI only
  mustHave: string[]; // 2 or 3 points a good line covers
  giveAway: string[]; // words the AI must never say (checked in code too)
  samples: { kid: string; verdict: "got_it" | "partly" | "not_yet"; reply: string }[];
  fallback: string; // warm line shown when the AI is off, slow or fails a check
  // Spark's coach engine (AI_ENABLED=on). One keyword list, praise line and
  // question per must-have point, same order.
  rules?: {
    thing: string; // what he built, for the wrap-up line: "picker", "guesser"
    keywords: string[][];
    praise: string[];
    ask: string[];
    gotIt: string;
    offTopic: string;
    topicWords: string[]; // words that show he is talking about this brick at all
  };
};

export type Brick = {
  id: string;
  week: 1 | 2;
  shelf: "everyday" | "school";
  caseNo: string; // "01"
  mapKind: string; // "CASE FILE"
  mapTitle: string; // shown on the map
  toolWord: string; // "picker", "guesser"
  // Needs a grown-up to sign in first (only when PARENT_LOGIN=on in Vercel).
  gated?: boolean;
  caseFile: {
    sparkLine: string;
    picture: "phones" | "school";
    // Optional short video (60 seconds or less). Put the file in public/videos/
    // and set src to "/videos/<name>.mp4". Leave out to show the picture.
    video?: { src: string; poster?: string; captions?: string; minutes?: number };
    paragraphs: string[];
    question: string;
    guessTitle: string;
    guesses: string[];
    guessReply: string;
    // Optional short "what was the app doing?" card, shown after the first guess
    // and before the build. Names the idea without giving away the method.
    // highlight: one word to mark in the lines (the new word the kid learns).
    explain?: { title: string; lines: string[]; highlight?: string };
  };
  prototype: FamilyPrototype | PresetPrototype;
  test: {
    sparkLine: string;
    newcomer: Row; // has only one value, equal to "me" on that item
    intro: (itemName: string, value: number) => string;
    countWord: string; // "shows", "things": what gets compared
    saysTitle: string;
    saysSub: string;
    question: string;
    options: { id: string; text: string }[];
    correctId: string;
    right: string;
    wrong: string;
    // Hint ladder (optional). 1st wrong try: tryAgain, no hint. 2nd: `wrong`.
    // 3rd and after: closerHint. Never the answer.
    tryAgain?: string;
    closerHint?: string;
  };
  teach: {
    prompt: string;
    sub: string;
    hint: string;
    cardTitle: string;
  };
  // Turns on Spark's nudge at Teach Spark (with AI_ENABLED=on).
  coach?: CoachCard;
};
