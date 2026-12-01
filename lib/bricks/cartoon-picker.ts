import type { Brick } from "./types";

const cartoonPicker: Brick = {
  id: "cartoon-picker",
  week: 1,
  shelf: "everyday",
  caseNo: "01",
  mapKind: "CASE FILE",
  mapTitle: "How does YouTube pick your next video?",
  toolWord: "picker",

  caseFile: {
    sparkLine: "A new case file. Let's investigate.",
    picture: "phones",
    // Captions are burned into the video, so no separate captions track.
    video: { src: "/videos/case-01.mp4", poster: "/videos/case-01-poster.jpg" },
    paragraphs: [
      "It is Sunday morning. You finish watching a cartoon video on YouTube on the family phone.",
      "Before you can blink, YouTube shows the next one. And it is one you love!",
      "Later, your sister takes the same phone. Same app. But in her profile she sees totally different cartoons recommended.",
    ],
    question: "Are you wondering why and how the app shows you this cartoon and not your sister?",
    guessTitle: "How did the app choose?",
    guesses: ["It reads your mind", "It looks at what you watch"],
    guessReply: "Good guess. Let's build it and find out.",
    explain: {
      title: "So what was the app doing?",
      highlight: "recommender",
      lines: [
        "YouTube has a helper inside it called a recommender. It doesn't read minds.",
        "It's like a friend who notices things. It looks for patterns: things that happen again and again.",
        "It sees what you watch, what you finish, and what you skip.",
        "Then it guesses what you'll like next.",
        "How does it make a good guess? Let's build one and find out.",
      ],
    },
  },

  prototype: {
    mode: "family",
    items: [
      { id: "doraemon", name: "Doraemon", short: "D" },
      { id: "shinchan", name: "Shinchan", short: "S" },
      { id: "motupatlu", name: "Motu Patlu", short: "M" },
      { id: "tomjerry", name: "Tom and Jerry", short: "T" },
      { id: "oggy", name: "Oggy and the Cockroaches", short: "O" },
    ],
    legend: 'D Doraemon, S Shinchan, M Motu Patlu, T Tom and Jerry, O Oggy. Stars out of 5. "-" means not seen.',
    meLabel: "You",
    meRatePrompt: "Rate each show you know. If you haven't watched one, tap 'Not seen'. It's fine to have seen them all.",
    notSeenLabel: "Not seen",
    raterCount: 3,
    raterChoices: ["Mum", "Dad", "Sister", "Brother", "Dadi", "Dada", "Nani", "Nana", "Cousin"],
    sample: [
      { id: "mum", label: "Mum", initial: "M", color: "#DDD0FD", values: { doraemon: 2, shinchan: 5, motupatlu: 1, tomjerry: 4, oggy: 3 }, fave: "Chhota Bheem" },
      { id: "dad", label: "Dad", initial: "D", color: "#E4F4A8", values: { doraemon: 3, shinchan: 2, motupatlu: 5, tomjerry: 1, oggy: 4 }, fave: "Mr. Bean" },
      { id: "sister", label: "Sister", initial: "S", color: "#FFE48A", values: { doraemon: 5, shinchan: 1, motupatlu: 4, tomjerry: 3, oggy: 5 }, fave: "Pokémon" },
    ],
    extras: ["Chhota Bheem", "Ninja Hattori", "Pokémon", "Peppa Pig", "Mr. Bean", "Shiva", "Bluey", "Beyblade"],
    favePrompt: "One more! Pick a show you love that is not on the list.",
    saysWhyFave: (m, show) => `${m} is your closest match. ${m}'s favourite show is ${show}, and it isn't on your list. Something new for you!`,
    sparkIntro: "Your family rated 5 shows. Now you be the app.",
    sparkFound: "You did what YouTube does!",
    compareLine: "Your job: find the person whose stars are most like yours. They have taste like you.",
    showDiffCta: "Count the differences",
    rowWord: "person",
    pickPrompt: "Who is your closest match? Tap the person with the smallest difference.",
    saysLabel: "YOUR PICKER SAYS: WATCH THIS RECOMMENDATION",
    saysTitle: (show) => `Watch ${show}`,
    saysWhy: (m, s) => `${m} is your closest match. ${m} gave it ${s} star${s === 1 ? "" : "s"}. You haven't seen it yet.`,
    patternBold: "You found a pattern.",
    patternLine: "Your match likes what you like, again and again. That's how YouTube guesses too.",
  },

  test: {
    sparkLine: "Let's try to break it. On purpose.",
    newcomer: {
      id: "tara",
      label: "Cousin Tara",
      initial: "T",
      color: "#F9C9DF",
      values: {}, // filled at runtime: same rating as you on one show you rated
      answer: { name: "baby nursery rhymes" },
    },
    intro: (item, v) => `Cousin Tara joins. She rated only one show: ${item}, ${v} star${v === 1 ? "" : "s"}. Same as you.`,
    countWord: "shows",
    saysTitle: "Tara is your best match. Watch baby nursery rhymes.",
    saysSub: "Wait. That's for babies.",
    question: "Why did it get it wrong?",
    options: [
      { id: "taste", text: "Tara has bad taste in shows." },
      { id: "few", text: "Tara rated too few shows. The match was luck." },
      { id: "broken", text: "The picker is broken." },
    ],
    correctId: "few",
    right: "One rating is one example. Too few examples make a bad guess.",
    wrong: "Nice try. Look again: how many shows did Tara rate?",
    tryAgain: "Good thinking. Every answer tells us something. Try once more.",
    closerHint: "Count Tara's stars. Then count your best match's stars. Who did your picker get to know better?",
  },

  coach: {
    keyIdea: "The app finds people whose ratings look like yours, and suggests what they liked that you haven't seen. With too few ratings, the match is just luck.",
    mustHave: [
      "It compares my ratings with other people's ratings",
      "It finds the person with taste most like mine (matching)",
      "It suggests what that person liked that I haven't seen",
    ],
    giveAway: ["taste like mine", "taste like yours", "people like me", "people like you", "too few examples", "closest match", "best match"],
    samples: [
      { kid: "youtube shows what i like", verdict: "partly", reply: "Yes, it learns what you like. Now think about your picker. Whose stars did it look at to choose a show for you?" },
      { kid: "it finds someone who rates shows like me and shows me their favourite", verdict: "got_it", reply: "You explained the whole picker. You found the pattern YouTube uses. Great detective work!" },
      { kid: "i dont know", verdict: "not_yet", reply: "That's a fine place to start. Think back to your family's stars. Whose stars looked most like yours?" },
    ],
    fallback: "Nice work, explorer. You built a picker today. Say your line to a grown-up, too.",
    rules: {
      thing: "picker",
      keywords: [
        ["rating", "ratings", "rate", "rated", "stars", "star", "compare", "compares", "gave", "what i like", "what i watch", "learns"],
        ["same", "similar", "like me", "like mine", "match", "taste", "someone who", "person who", "people who", "cousin", "sister", "brother", "family"],
        ["favourite", "favorite", "haven't seen", "not seen", "new show", "suggest", "recommend", "shows me", "they liked", "they like", "their show"],
      ],
      praise: ["Yes, it looks at people's stars.", "Yes, it finds someone a lot like you.", "Yes, it shows you something new."],
      ask: [
        "Now think about your picker. Whose stars did it look at?",
        "Out of your family, who did your picker choose, and why them?",
        "Once it found that person, how did it choose a show for you?",
      ],
      gotIt: "You explained the whole picker. You found the pattern YouTube uses. Great detective work!",
      offTopic: "Ha, fun thought! For now, back to your picker. How did it choose a show for you?",
      topicWords: ["youtube", "app", "show", "shows", "cartoon", "cartoons", "video", "videos", "picker", "pick", "watch", "likes", "like"],
    },
  },

  teach: {
    prompt: "So, what did you learn today? How does the app pick? Let's recall it out loud in one line.",
    sub: "Say it out loud first. Then type it, or tap the mic and say it again.",
    hint: "The app finds people with taste like mine.",
    cardTitle: "My show picker",
  },
};

export default cartoonPicker;
