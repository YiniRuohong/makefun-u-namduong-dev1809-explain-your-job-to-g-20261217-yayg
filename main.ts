import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

// The single line this repository submits to the bounty.
//
// Contract: one sentence, at most 25 words. The judge model reads this line
// from the output file, so nothing else is written there.
const SENTENCE =
  "I'm a software developer: I tell a computer exactly what to do, then find out why exactly what I said broke everything.";

const MAX_WORDS = 25;

function assertEntry(text: string): void {
  const words = text.split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    throw new Error("entry is empty");
  }
  if (words.length > MAX_WORDS) {
    throw new Error(`entry must be at most ${MAX_WORDS} words, got ${words.length}`);
  }
  if (!/[.!?]$/.test(text)) {
    throw new Error("entry must end with a single sentence-ending punctuation mark");
  }
  // A colon or comma is fine; a second "." / "!" / "?" mid-line is not.
  if (/[.!?]\s+\S/.test(text)) {
    throw new Error("entry must be exactly one sentence");
  }
}

async function writeEntry(target: string): Promise<void> {
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `${SENTENCE}\n`, "utf8");
}

async function main(): Promise<void> {
  const configured = process.env.MAKEFUN_OUTPUT;
  const preferred = configured ?? "/output/entry.txt";
  let written = preferred;

  assertEntry(SENTENCE);

  try {
    await writeEntry(preferred);
  } catch (error) {
    // An explicit MAKEFUN_OUTPUT must never be silently redirected; only the
    // container default may fall back to a local path for plain dev runs.
    if (configured) {
      throw error;
    }
    written = "out/entry.txt";
    await writeEntry(written);
    console.warn(`could not write ${preferred}; wrote ${written} instead`);
  }

  console.log(SENTENCE);
  console.log(
    `wrote ${written} (${SENTENCE.split(/\s+/).filter(Boolean).length} words)`,
  );
}

await main();