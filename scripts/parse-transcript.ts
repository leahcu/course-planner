// Shows what the app reads from a transcript. Nothing is saved or sent anywhere.
// Usage: npx tsx scripts/parse-transcript.ts ~/Downloads/transcript.pdf
import { readFileSync } from "node:fs";
import { extractText, getDocumentProxy } from "unpdf";
import { parseTranscript } from "../src/transcript/parse";

async function main() {
  const path = process.argv[2];
  if (!path) throw new Error("Give the path to a PDF.");

  const pdf = await getDocumentProxy(new Uint8Array(readFileSync(path)));
  const { text } = await extractText(pdf, { mergePages: false });
  const { completed, inProgress, warnings } = parseTranscript(text.join("\n"));

  console.table(completed);
  console.log("Current classes:");
  console.table(inProgress);
  console.log("Warnings:", warnings.length ? "\n" + warnings.join("\n") : "none");
}

main();