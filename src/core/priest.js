/** The first subject that matches wins, so the more telling ones come first. */
const SUBJECTS = [
  {
    heard: /\b(sleep|slept|asleep|bed|night|late|tired|midnight|[1-5] ?am)\b/i,
    lines: [
      "The bed was right there. It has been right there all evening.",
      "Sleep was offered to you, free, and you asked to see one more.",
      "Tomorrow morning has already heard about this.",
    ],
  },
  {
    heard: /\b(work|job|boss|stud(y|ying)|exams?|homework|deadline|class|project|essay)\b/i,
    lines: [
      "The work has not moved. I checked. It is exactly where you left it.",
      "You were not resting and you were not working. There is a word for that place.",
      "A deadline is patient in the way that water is patient.",
    ],
  },
  {
    heard: /\b(friends?|family|kids?|wife|husband|partner|girlfriend|boyfriend|mum|mom|dad|ex)\b/i,
    lines: [
      "They were in the room. You were in the feed. They noticed.",
      "You know what a stranger had for lunch. Ask someone you love the same question.",
      "People are also updated regularly. You have to look up to see it.",
    ],
  },
  {
    heard: /\b(just|only|nothing|barely|quick(ly)?|(a|one) (minute|second))\b/i,
    lines: [
      "That is a small word for what the clock is showing me.",
      "Everyone in that chair says it was only a little. The chair is worn through.",
      "I did not ask how much. You brought it up yourself.",
    ],
  },
  {
    heard: /\b(bored|boring|boredom)\b/i,
    lines: [
      "Boredom was the door. You papered over it.",
      "You were bored, so you went where nothing ends. I see the reasoning.",
      "And were you less bored? Take your time. You had plenty.",
    ],
  },
];

const ANYTHING = [
  "I have heard worse. I have also heard this, word for word, from you.",
  "Thank you for being specific. Most people just sigh.",
  "I will not pretend to be surprised. It would be bad manners.",
  "It is said now. Notice that the ceiling held.",
];

/** One more confession today, one step further from comfort. */
const CLOSINGS = [
  [
    "You are forgiven. The hour is not coming back.",
    "Go gently. Go anywhere else.",
    "That will do.",
  ],
  [
    "Twice in one day. I had only just sat down.",
    "I kept the light on. I had a feeling.",
    "We both know this road. You could walk it in the dark, and you do.",
  ],
  [
    "The feed remembers what stopped you. It is learning where to stand.",
    "I have started leaving the door open. It saves you knocking.",
    "Something on the other side of that screen knows your pace by now.",
    "You keep saying I. Are you certain who is doing the scrolling?",
  ],
];

const pick = (lines, random) => lines[Math.floor(random() * lines.length)];

/** Answers a confession. `earlier` is how many came before it today. */
export function answerTo(text, earlier, random) {
  const subject = SUBJECTS.find(({ heard }) => heard.test(text));
  const closings = CLOSINGS[Math.min(earlier, CLOSINGS.length - 1)];
  return `${pick(subject?.lines ?? ANYTHING, random)} ${pick(closings, random)}`;
}
