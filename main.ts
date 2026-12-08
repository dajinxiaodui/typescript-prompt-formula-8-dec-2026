// One-Shot TypeScript Prompt Formula
//
// Writes the reusable prompt formula — the text a developer pastes to an
// AI coding agent to ship a clean, zero-bug TypeScript app in a single
// pass — to /output/entry.txt (override with --out <path>).
//
// The formula stays generic by default: its placeholders ({APP}, {GOAL},
// {STACK}, {VARIANT}) are left in place so the text can be pasted as-is
// for any project. Pass --app, --goal, --stack or --variant to specialise
// it for one project. Standard library only; runs on Node 22.18+ with
// type stripping (node main.ts).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const FORMULA = `You are a senior TypeScript engineer. Build {APP} in one pass: {GOAL}. Stack: {STACK}.

Non-negotiable rules:
1. strict mode on; no any, as any, @ts-ignore, @ts-expect-error, or non-null ! — exact types, unions, exhaustive narrowing.
2. Every function returns a typed Result<T, E> or discriminated union; no exceptions across boundaries, no silent catch, no console.log.
3. Validate all input at the boundary (parse, don't assert); fail loudly with a clear message.
4. Test every behaviour first: happy path, edge cases, and each error branch.
5. npm run build and npm run lint must both exit 0; fix the code, never weaken the config.
Variant {VARIANT}: minimal ships the core flow and its tests only.

Before calling it shipped, show proof: build and lint output with exit 0, the full test run, and a checklist mapping each requirement to its file:line. Ambiguous? Take the strictest safe reading and note it.`;

// Defaults keep the placeholder tokens visible: the default output is the
// reusable formula itself, ready to paste for any project.
const DEFAULTS: Record<string, string> = {
  APP: "{APP}",
  GOAL: "{GOAL}",
  STACK: "{STACK}",
  VARIANT: "{VARIANT}",
};

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--") && i + 1 < argv.length) {
      out[arg.slice(2)] = argv[i + 1];
      i++;
    }
  }
  return out;
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const values: Record<string, string> = { ...DEFAULTS };
  if (args.app) values.APP = args.app;
  if (args.goal) values.GOAL = args.goal;
  if (args.stack) values.STACK = args.stack;
  if (args.variant) values.VARIANT = args.variant;

  let text = FORMULA;
  for (const [key, value] of Object.entries(values)) {
    text = text.replaceAll(`{${key}}`, value);
  }

  const chars = [...text].length;
  if (chars < 1 || chars > 1000) {
    throw new Error(`entry must be 1-1000 characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }

  const outPath = args.out ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, text, "utf8");
  console.log(`wrote ${chars} characters to ${outPath}`);
}

main();
