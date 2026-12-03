// Chat with the course planner in your terminal.
// Usage: npx tsx --env-file=.env.local scripts/chat.ts ~/Downloads/unofficialtranscript.pdf
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import Anthropic from "@anthropic-ai/sdk";
import { extractText, getDocumentProxy } from "unpdf";
import { reply } from "../src/agent/claude";
import { loadCourses, loadSections } from "../src/data/load";
import { eligibleCourses } from "../src/rules/eligible";
import { passedCourses } from "../src/rules/grades";
import { parseTranscript } from "../src/transcript/parse";

async function main() {
  const path = process.argv[2];
  const targetTerm = process.argv[3] ?? "Winter 2027";
  if (!path) throw new Error("Give the path to your transcript PDF.");
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("No ANTHROPIC_API_KEY. Put it in .env.local and run with --env-file=.env.local");
  }

  // The transcript is read here on your computer. Its text is not sent to Claude.
  const pdf = await getDocumentProxy(new Uint8Array(readFileSync(path)));
  const { text } = await extractText(pdf, { mergePages: false });
  const { completed, inProgress, warnings } = parseTranscript(text.join("\n"));
  if (warnings.length) console.log("Warnings:\n" + warnings.join("\n"));

  const passed = passedCourses({ completed, inProgress, programs: [] }, "C", targetTerm);
  const data = {
    targetTerm,
    assumedPassing: inProgress.filter((c) => c.term !== targetTerm).map((c) => c.courseId),
    eligible: eligibleCourses(loadCourses(), loadSections(targetTerm), new Set(passed.map((c) => c.courseId))),
    passed: passed.map((c) => c.courseId),
  };

  const client = new Anthropic();
  const messages: Anthropic.MessageParam[] = [];
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  console.log(`Ask about your ${targetTerm} classes. Type "quit" to stop.`);

  while (true) {
    const question = (await terminal.question("\nYou: ")).trim();
    if (question === "quit") break;
    if (!question) continue;
    messages.push({ role: "user", content: question });
    console.log("\nPlanner: " + (await reply(client, messages, data)));
  }
  terminal.close();
}

main();