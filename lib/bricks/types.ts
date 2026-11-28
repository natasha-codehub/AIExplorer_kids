// One brick = one content file. Every brick uses the same 5-screen template.
// The Build and Fail screens use one idea: "find the closest match by counting
// differences, then use what that match did". Only the data changes.

export type Item = {
  id: string;
  name: string;
  emoji: string;
};

export type StoryPanel = {
  emoji: string;
  text: string;
};

// A row the kid compares himself (or "today") against.
export type Row = {
  id: string;
  label: string;
  emoji: string;
  values: Record<string, number | null>; // null = not seen / not written down
  answer?: { name: string; emoji: string }; // preset rows: what happened next
};

type BuildBase = {
  intro: string[]; // short steps shown before building
  items: Item[]; // things being compared (cartoons, weather signs)
  scaleMin: number;
  scaleMax: number;
  scaleWord: string; // "stars", "points"
  meLabel: string; // "You", "Today"
  compareTitle: string;
  pickPrompt: string; // "Who has taste most like yours?"
  ahaTitle: string; // "Your picker says:"
  ahaLine: string; // "Oh, so that's how YouTube knows."
  ahaExplain: string;
};

// The kid and his family type in ratings live on the device.
export type FamilyBuild = BuildBase & {
  mode: "family";
  raterCount: number;
  raterChoices: string[]; // "Mum", "Dad" ... only kept in memory, never logged
  meRatePrompt: string;
  handOverPrompt: string;
  notSeenLabel: string;
  useAnswerPrompt: (matchLabel: string) => string;
};

// Rows are written in the content file (past days etc.).
export type PresetBuild = BuildBase & {
  mode: "preset";
  meDescription: string;
  me: Record<string, number>;
  rows: Row[];
  scaleHint: string;
  useAnswerPrompt: (matchLabel: string) => string;
  answerChoices: { name: string; emoji: string }[];
};

export type FailOption = { id: string; text: string };

export type Brick = {
  id: string;
  week: 1 | 2;
  shelf: "everyday" | "school";
  shelfLabel: string;
  cardTitle: string;
  cardEmoji: string;
  cardLine: string;
  toolWord: string; // "picker", "guesser": used in shared screen text
  story: {
    panels: StoryPanel[];
    question: string;
  };
  build: FamilyBuild | PresetBuild;
  fail: {
    title: string;
    intro: string;
    newcomer: Row; // has only one value, equal to "me" on that item
    wrongLine: (answer: string) => string;
    question: string;
    options: FailOption[];
    correctId: string;
    hint: string;
    lesson: string;
  };
  done: {
    sayPrompt: string;
    targetLine: string;
    cardTitle: string;
    cardEmoji: string;
  };
};
