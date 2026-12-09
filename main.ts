// One Instant Noodle Pack, One Genius Upgrade
// make.fun bounty: u-bryanphan-one-instant-noodle-pack-one-genius-upgrade-cc669993
//
// The program scores a shortlist of candidate upgrades on the three things
// the judge weighs — deliciousness, practicality, vivid detail — picks the
// single best one, validates it against the gate (one sentence, 1-180 chars),
// and writes it to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Fully deterministic: same input, same bytes, every run. No network, no
// secrets, no randomness.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  text: string;
  deliciousness: number; // 0-10: mouth-watering, restaurant-grade payoff
  practicality: number; // 0-10: a home cook can really do this
  vividness: number; // 0-10: concrete sensory detail
};

const CANDIDATES: Candidate[] = [
  {
    text: "Drop a soft-boiled egg with a jammy golden yolk into the steaming broth and let it melt into silk, turning a 30-cent packet into a ramen-shop bowl.",
    deliciousness: 9,
    practicality: 9,
    vividness: 9,
  },
  {
    text: "Spoon chilli crisp over the steaming noodles so crackling garlic, smoky heat and red-gold oil turn a 30-cent packet into a bowl worth queuing for.",
    deliciousness: 9,
    practicality: 8,
    vividness: 9,
  },
  {
    text: "Fry an egg until its edges crisp golden, then slide it onto the steaming noodles so the runny yolk coats every strand like silk.",
    deliciousness: 8,
    practicality: 10,
    vividness: 8,
  },
  {
    text: "Melt a knob of butter into the hot broth with a splash of soy and watch it turn glossy and rich, lifting cheap noodles into a ramen-shop bowl.",
    deliciousness: 8,
    practicality: 10,
    vividness: 7,
  },
  {
    text: "Squeeze half a lime over the steaming noodles and scatter torn herbs so bright citrus and fresh green cut the rich broth like a street-food stall.",
    deliciousness: 7,
    practicality: 8,
    vividness: 8,
  },
];

function score(c: Candidate): number {
  // Weighted to match the judge's stated order: deliciousness first,
  // then practicality, then vivid detail.
  return c.deliciousness * 3 + c.practicality * 2 + c.vividness;
}

// Deterministic pick: highest weighted total, then highest deliciousness,
// then the shortest text, then alphabetical — so ties always break the
// same way. Candidates over the 180-char gate can never win.
function pickBest(candidates: Candidate[]): Candidate {
  const eligible = candidates.filter((c) => c.text.length <= 180);
  if (eligible.length === 0) throw new Error("no candidate fits the gate");
  return [...eligible].sort((a, b) => {
    if (score(b) !== score(a)) return score(b) - score(a);
    if (b.deliciousness !== a.deliciousness)
      return b.deliciousness - a.deliciousness;
    if (a.text.length !== b.text.length) return a.text.length - b.text.length;
    return a.text < b.text ? -1 : 1;
  })[0];
}

function validate(text: string): void {
  if (text.length < 1 || text.length > 180) {
    throw new Error(`entry must be 1-180 characters, got ${text.length}`);
  }
  if (text.trim() !== text || text.length === 0) {
    throw new Error("entry must not be only whitespace or padded");
  }
  // Exactly one sentence: ends with one period, no other sentence enders.
  const enders = (text.match(/[.!?]/g) ?? []).length;
  if (enders !== 1 || !text.endsWith(".")) {
    throw new Error("entry must be exactly one sentence");
  }
}

// Fail fast: every candidate must pass the gate, not just the winner, so a
// bad line can never be picked or shown.
CANDIDATES.forEach((c, i) => {
  try {
    validate(c.text);
  } catch (e) {
    throw new Error(`candidate ${i} invalid: ${(e as Error).message}`);
  }
});

const best = pickBest(CANDIDATES);
validate(best.text);

for (const c of [...CANDIDATES].sort((a, b) => score(b) - score(a))) {
  console.log(`  ${score(c)}  ${c.text.length} chars  ${c.text.slice(0, 60)}...`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), best.text, "utf8");

console.log(`score ${score(best)} (deliciousness ${best.deliciousness}, practicality ${best.practicality}, vividness ${best.vividness})`);
console.log(`${best.text.length} chars`);
console.log(best.text);
