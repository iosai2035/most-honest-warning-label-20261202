// The Most Honest Warning Label for Humans — a small deterministic
// one-liner engine.
//
// The competition asks for ONE line of plain text: the funniest, most
// painfully accurate warning label that should come printed on the box of
// a human being, written to /output/entry.txt. The judge (a grizzled copy
// editor who has read every warning label ever printed) compares labels
// pairwise and weighs, in order: (1) it reads as a warning label for a
// human in one plain sentence; (2) it names a truth about people almost
// everyone recognises in themselves; (3) it earns a real laugh through
// wit, surprise or understatement, not shock; (4) one line, plain text,
// at most 25 words, no notes or formatting; (5) it is specific and
// quotable enough to repeat to a friend.
//
// This program is not a one-line echo. It holds a shortlist of original
// candidate labels, scores each against a rubric built from those five
// judge criteria in order (weights 5/4/3/2/1), picks the best — ties
// broken by the editorial order of the list — and then validates the
// winning line against the competition gate (UTF-8, exactly one line,
// 1-180 characters, at most 25 words, not only whitespace) before
// writing it.
//
// Every candidate below is an original invention for this entry. Before
// drafting them, the 50 visible competitor titles on the competition
// page were read, and the stock jokes they are full of — coffee, "I'm
// fine", forgotten passwords, forgetting why you entered a room, the
// snooze button, Mondays, "five more minutes", overthinking a text and
// replying "ok", remembering something awkward from 2011 — were put on
// the banned list. Our own earlier warning-label entry's lines ("I'm
// fine while visibly on fire", caffeine and spite, no user-serviceable
// parts, never reading the instructions, do not feed after midnight)
// were also excluded. The winner must earn its laugh from a fresh,
// specific, universally recognised human truth, with the twist landing
// on the last words, in warning-label voice.
//
// Deterministic: no randomness, no network, no clock, no environment
// input. The same input always produces the same output.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = process.argv[2] ?? "/output/entry.txt";

// ---------------------------------------------------------------------------
// The craft, encoded as a rubric
// ---------------------------------------------------------------------------

// Stock warning-label jokes. The judge has read every label ever printed,
// and the 411 submitted entries are full of these, so any candidate
// leaning on one loses three points outright.
const STOCK_PHRASES = [
  "coffee",
  "caffeine",
  "i'm fine",
  "password",
  "snooze",
  "monday",
  "five more minutes",
  "forgot why",
  "entered this room",
  "entered the room",
  "awkward",
  "overthink",
  "replies ok",
  "five minutes away",
  "googled once",
  "terms and conditions",
  "user-serviceable parts",
  "feed the human after midnight",
];

// A label reads as a label when it opens with a printed-label header and
// names the thing on the box: a human, its contents, or the unit.
const LABEL_OPENERS = ["warning:", "caution:", "notice:"];
const LABEL_SUBJECTS = ["human", "contents", "unit"];

// A universal truth needs a habitual marker (this is what the human
// always does) plus a specific everyday situation anyone can picture.
const HABIT_MARKERS = ["will", "always", "every", "never"];
const SITUATIONS = [
  "menu",
  "fridge",
  "shower",
  "phone",
  "email",
  "door",
  "gps",
  "wave",
  "watch",
  "notebook",
  "pockets",
  "plans",
  "hobbies",
  "scroll",
  "neighbour",
  "dog",
  "stranger",
];

// A laugh lands through wit, surprise or understatement: the twist must
// arrive on the last words, a turn word must pivot the sentence, and a
// concrete detail (a number, quoted speech, or a named everyday object)
// must make it specific instead of vague.
const TURN_WORDS = ["then", "and", "but", "instead", "still", "yet"];
const NUMBER_WORDS = [
  "one",
  "two",
  "three",
  "ten",
  "twenty",
  "first",
  "twice",
];
const CONCRETE_OBJECTS = [
  "menu",
  "fridge",
  "shower",
  "gps",
  "email",
  "door",
  "notebook",
  "pockets",
  "dog",
  "wave",
  "neighbour",
  "knee",
  "watch",
  "stranger",
];

// ---------------------------------------------------------------------------
// Candidates
// ---------------------------------------------------------------------------

interface Candidate {
  /** The full line, exactly as it would be judged. */
  text: string;
  /** The punch phrase. Craft rule: the twist must land on the last words. */
  twist: string;
  /** Why this line was written, in one breath. */
  note: string;
}

// All lines below are original inventions for this entry, drafted against
// the five judge criteria and scored by the rubric in scoreLine().
// Editorial order is the tie-break: the first line is the one the author
// ranks highest before scoring, so a tie still picks a deliberate winner.
const CANDIDATES: Candidate[] = [
  {
    text: "WARNING: This human will wave back at a stranger, realise the wave was for someone else, and wave harder.",
    twist: "and wave harder",
    note:
      "The most honest social panic there is: everyone has waved at the " +
      "wrong person, and everyone has doubled down instead of stopping. " +
      "The twist is pure understatement — commitment to the mistake — and " +
      "the whole thing is one plain label sentence.",
  },
  {
    text: "WARNING: This human will spend twenty minutes writing a two-line email, then delete it and send 'sounds good' instead.",
    twist: "send 'sounds good' instead",
    note:
      "A painfully true office ritual: the long draft, the sudden surrender, " +
      "and the two-word reply. The quoted 'sounds good' is the punchline " +
      "everyone has sent. Specific, quotable, and the twist lands last.",
  },
  {
    text: "WARNING: This human will study the menu for ten minutes, then order the exact same thing as always.",
    twist: "order the exact same thing as always",
    note:
      "Everyone does this, every time, in every restaurant. Ten minutes of " +
      "deliberation resolving into zero change is the most recognisable " +
      "human ritual on the list, and the twist is the whole joke.",
  },
  {
    text: "WARNING: This human will hold the door for someone ten metres away, then stand there regretting it.",
    twist: "then stand there regretting it",
    note:
      "Politeness as a trap: the held door, the long approach, the silent " +
      "regret. A small, specific, universally felt moment, told flat like " +
      "a real label would.",
  },
  {
    text: "WARNING: This human rehearses phone calls for twenty minutes, then forgets every word the moment someone answers.",
    twist: "the moment someone answers",
    note:
      "The rehearsal that never survives contact with a real person. " +
      "Twenty minutes of preparation, zero seconds of use — a truth " +
      "almost everyone recognises in themselves.",
  },
  {
    text: "WARNING: Contents rehearse arguments in the shower they will never have, and win every one.",
    twist: "and win every one",
    note:
      "The undefeated shower debater. Short, specific, and funny because " +
      "the victory is real and also completely imaginary. At ninety-one " +
      "characters it clears the ideal length, but its twist carries no " +
      "concrete noun, so it loses the quotability point.",
  },
  {
    text: "WARNING: This human will check the fridge twice, knowing full well nothing new has appeared since the last check.",
    twist: "nothing new has appeared since the last check",
    note:
      "The fridge check that expects a different result from the same " +
      "fridge, minutes later. Hopeful, irrational, universal — but the " +
      "twist sprawls a little instead of snapping shut.",
  },
  {
    text: "WARNING: This human ignores the GPS, takes a shortcut it invented, and arrives later, angrier, and certain it was right.",
    twist: "and certain it was right",
    note:
      "The invented shortcut: later, angrier, and still convinced. A " +
      "sharp observation, but the opening has no habitual 'will', so it " +
      "reads slightly less like a standing warning about the unit.",
  },
  {
    text: "WARNING: Contents will spend an hour choosing what to watch, then fall asleep during the opening scene.",
    twist: "then fall asleep during the opening scene",
    note:
      "An hour of choosing, seconds of watching. True for almost everyone " +
      "with a remote — but the punchline is a familiar streaming joke, " +
      "so it leans a little on well-worn ground.",
  },
  {
    text: "WARNING: This human will nod along to instructions it stopped hearing after the first sentence.",
    twist: "after the first sentence",
    note:
      "The polite nod that covers total inattention. Recognisable and " +
      "honest, but the twist is a statement rather than a surprise, so " +
      "the laugh is a nod, not a snort.",
  },
  {
    text: "WARNING: Contents will say 'let me think about it' and never think about it again.",
    twist: "and never think about it again",
    note:
      "The polite deferral that is really a burial. Quotable and true — " +
      "but at eighty-two characters it is a little short to feel like a " +
      "full label, and the situation is a phrase rather than a scene.",
  },
  {
    text: "WARNING: This human buys a notebook to finally get organised, then loses the notebook.",
    twist: "then loses the notebook",
    note:
      "Buying the tool for the job, then losing the tool. Neat and true, " +
      "but the opening has no habitual marker and, at eighty-six " +
      "characters and fourteen words, the line is just short of the " +
      "ideal label length, so it reads more like a quip than a printed " +
      "warning.",
  },
  {
    text: "WARNING: This human will agree to plans it dreads, then spend the week hoping they get cancelled.",
    twist: "hoping they get cancelled",
    note:
      "Saying yes while praying for a cancellation — a universal social " +
      "truth. The twist lands, but the line has no concrete detail to " +
      "make it stick in the memory.",
  },
  {
    text: "WARNING: This human will buy running shoes, running shorts, and a running watch, then never run.",
    twist: "then never run",
    note:
      "The full kit, zero kilometres. A rule-of-three setup with a flat " +
      "punchline — funny, but the twist is a bare negation rather than " +
      "an image, so it is less quotable than the leaders.",
  },
  {
    text: "WARNING: This human will scroll straight past the answer, then scroll back up to find the answer it just passed.",
    twist: "to find the answer it just passed",
    note:
      "Scrolling past the thing you were looking for, then hunting for " +
      "it. True and circular, but the repetition makes the sentence " +
      "heavier than the joke it carries.",
  },
  {
    text: "WARNING: This human will remember a stranger's dog's name and forget its own neighbour's.",
    twist: "and forget its own neighbour's",
    note:
      "Selective memory, exactly backwards: the dog's name sticks, the " +
      "neighbour's does not. Charming and specific, but a touch short " +
      "for the ideal label length.",
  },
  {
    text: "WARNING: This human will take the long way home to avoid a two-minute conversation with a neighbour.",
    twist: "to avoid a two-minute conversation with a neighbour",
    note:
      "Detouring around small talk. Funny and honest, but the twist is " +
      "long and explanatory, so the punch lands softer than it should.",
  },
  {
    text: "WARNING: This human will say 'we should hang out sometime' to people it hopes never to see again.",
    twist: "to people it hopes never to see again",
    note:
      "Painfully true — the invitation nobody means. But it is the " +
      "cruellest line on the list, and the brief wants honest, not " +
      "cruel, so it is kept as a contrast, not a contender.",
  },
];

// ---------------------------------------------------------------------------
// Rubric scoring — the judge's five criteria, in order, weights 5/4/3/2/1
// ---------------------------------------------------------------------------

function scoreLine(candidate: Candidate): number {
  const text = candidate.text;
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  let score = 0;

  // 1. Reads as a warning label for a human in one plain sentence (5):
  //    a printed-label opener, and the subject named on the box.
  if (LABEL_OPENERS.some((opener) => lower.startsWith(opener))) score += 3;
  if (LABEL_SUBJECTS.some((subject) => lower.includes(subject))) score += 2;

  // 2. Names a truth almost everyone recognises in themselves (4):
  //    a habitual marker, and a specific everyday situation.
  if (HABIT_MARKERS.some((marker) => lower.includes(marker))) score += 2;
  if (SITUATIONS.some((situation) => lower.includes(situation))) score += 2;

  // 3. Earns a real laugh through wit, surprise or understatement (3):
  //    the twist lands on the last words, a turn word pivots the
  //    sentence, and a concrete detail makes it specific.
  const stripped = text.replace(/[.]+$/, "");
  if (stripped.toLowerCase().endsWith(candidate.twist.toLowerCase())) {
    score += 1;
  }
  if (TURN_WORDS.some((word) => lower.includes(word))) score += 1;
  const hasConcreteDetail =
    NUMBER_WORDS.some((number) => lower.includes(number)) ||
    /'[^']+'/.test(text) ||
    CONCRETE_OBJECTS.some((object) => lower.includes(object));
  if (hasConcreteDetail) score += 1;

  // 4. One line, plain text, at most 25 words, no notes or formatting (2):
  //    full marks at the ideal label length, 90-140 characters and
  //    15-22 words; one point if it only clears the gate.
  if (text.length >= 90 && text.length <= 140 && words.length >= 15 && words.length <= 22) {
    score += 2;
  } else if (text.length >= 1 && text.length <= 180 && words.length <= 25) {
    score += 1;
  }

  // 5. Specific and quotable enough to repeat to a friend (1): the twist
  //    itself carries a concrete everyday noun.
  if (CONCRETE_OBJECTS.some((object) => candidate.twist.toLowerCase().includes(object))) {
    score += 1;
  }

  // Stock jokes the judge has seen a hundred times cost three points.
  if (STOCK_PHRASES.some((phrase) => lower.includes(phrase))) score -= 3;

  return Math.max(0, score);
}

function pickWinner(): Candidate {
  let best = CANDIDATES[0];
  let bestScore = scoreLine(best);
  for (const candidate of CANDIDATES.slice(1)) {
    const score = scoreLine(candidate);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
    // On a tie the earlier candidate wins: editorial order is the tie-break.
  }
  return best;
}

// ---------------------------------------------------------------------------
// Gate validation — mirrors the competition's sealed scorer
// ---------------------------------------------------------------------------

function validateLine(line: string): void {
  if (line.length < 1 || line.length > 180) {
    throw new Error(`line must be 1-180 characters, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("line must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("line must be exactly one line");
  }
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length > 25) {
    throw new Error(`line must be at most 25 words, got ${words.length}`);
  }
  // UTF-8 safety: reject lone surrogates, which cannot round-trip as UTF-8.
  for (let i = 0; i < line.length; i++) {
    const code = line.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = line.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        throw new Error("line contains an unpaired surrogate");
      }
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      throw new Error("line contains an unpaired surrogate");
    }
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  const winner = pickWinner();
  const scores = CANDIDATES.map((c) => `${scoreLine(c)}/15`).join(", ");
  console.log(`Candidates scored: ${scores}`);
  console.log(`Winner (${scoreLine(winner)}/15): ${winner.text}`);

  validateLine(winner.text);

  // Create the output directory for whatever path was requested, not just
  // the default — a custom path passed for local testing must work too.
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, winner.text, "utf8");
  console.log(`Wrote ${winner.text.length} characters to ${OUTPUT_PATH}`);
}

main();
