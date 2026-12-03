// Prints the courses you could take. Nothing is saved or sent anywhere.
// Usage: npx tsx scripts/show-eligible.ts ~/Downloads/unofficialtranscript.pdf ["Winter 2027"]
import { readFileSync } from "node:fs";
import { extractText, getDocumentProxy } from "unpdf";
import { loadCourses, loadSections } from "../src/data/load";
import { eligibleCourses } from "../src/rules/eligible";
import { passedCourses } from "../src/rules/grades";
import { parseTranscript } from "../src/transcript/parse";

async function main() {
  const path = process.argv[2];
  const targetTerm = process.argv[3] ?? "Winter 2027";
  if (!path) throw new Error("Give the path to your transcript PDF.");

  const pdf = await getDocumentProxy(new Uint8Array(readFileSync(path)));
  const { text } = await extractText(pdf, { mergePages: false });
  const { completed, inProgress, warnings } = parseTranscript(text.join("\n"));
  if (warnings.length) console.log("Warnings:\n" + warnings.join("\n"));

  const passed = passedCourses({ completed, inProgress, programs: [] }, "C", targetTerm);
  const eligible = eligibleCourses(
    loadCourses(),
    loadSections(targetTerm),
    new Set(passed.map((c) => c.courseId)),
  );

  const assumed = inProgress.filter((c) => c.term !== targetTerm).map((c) => c.courseId);
  console.log("Assuming you pass:", assumed.join(", ") || "nothing in progress");
  console.log(`\nCourses you can take in ${targetTerm}: ${eligible.length}`);
  console.table(eligible.map((c) => ({ id: c.id, title: c.title, credits: c.credits })));
}

main();