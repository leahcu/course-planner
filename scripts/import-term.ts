// Usage: npx tsx scripts/import-term.ts <csv file> <SUBJECT> [SUBJECT ...]
// Example: npx tsx scripts/import-term.ts data/raw/winter-2027.csv EECS MATH
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { parseTimeRange } from "../src/data/time";
import type { Meeting, Section, TermData } from "../src/types";

const [csvPath, ...subjectArgs] = process.argv.slice(2);
if (!csvPath || subjectArgs.length === 0) {
  console.error("Usage: npx tsx scripts/import-term.ts <csv file> <SUBJECT> [SUBJECT ...]");
  process.exit(1);
}
const wanted = new Set(subjectArgs.map((s) => s.toUpperCase()));

const rows: Record<string, string>[] = parse(readFileSync(csvPath, "utf8"), {
  columns: true,
  bom: true,
  trim: true,
  skip_empty_lines: true,
});

const DAYS = [
  ["M", "Mon"], ["T", "Tue"], ["W", "Wed"], ["TH", "Thu"],
  ["F", "Fri"], ["S", "Sat"], ["SU", "Sun"],
] as const;

// "01/13/2027" -> "2027-01-13"
const isoDate = (d: string) => {
  const [month, day, year] = d.split("/");
  return `${year}-${month}-${day}`;
};

const sections = new Map<string, Section>();
const found = new Set<string>();
const terms = new Set<string>();

for (const row of rows) {
  // "Electrical Engineering And Computer Science (EECS)" -> "EECS"
  const subject = row["Subject"].match(/\(([^()]+)\)$/)?.[1];
  if (!subject || !wanted.has(subject)) continue;
  if (row["Component"] === "MID") continue; // exam dates, not weekly classes

  found.add(subject);
  terms.add(row["Term"]);

  // One class can span several rows, so group by class number.
  const classNbr = row["Class Nbr"];
  let section = sections.get(classNbr);
  if (!section) {
    const [min, max = min] = row["Units"].split("-").map(Number);
    section = {
      // The file puts a space inside the quotes: " 281"
      courseId: `${subject} ${row["Catalog Nbr"].trim()}`,
      classNbr,
      section: row["Section"],
      type: row["Component"],
      title: row["Course Title"],
      minCredits: min,
      maxCredits: max,
      meetings: [],
    };
    sections.set(classNbr, section);
  }

  const time = parseTimeRange(row["Time"]);
  const days = DAYS.filter(([column]) => row[column]).map(([, name]) => name);
  if (!time || days.length === 0) continue;

  const meeting: Meeting = {
    days,
    ...time,
    startDate: isoDate(row["Start Date"]),
    endDate: isoDate(row["End Date"]),
  };
  const isNew = !section.meetings.some((m) => JSON.stringify(m) === JSON.stringify(meeting));
  if (isNew) section.meetings.push(meeting);
}

for (const subject of wanted) {
  if (!found.has(subject)) console.warn(`Warning: no classes found for ${subject}`);
}
if (terms.size !== 1) {
  console.error(`Expected one term, found ${terms.size}. Nothing written.`);
  process.exit(1);
}

// One folder per term, one file per subject: data/terms/winter-2027/eecs.json
const [term] = terms;
const outDir = `data/terms/${term.toLowerCase().replace(/\s+/g, "-")}`;
mkdirSync(outDir, { recursive: true });

for (const subject of found) {
  const output: TermData = {
    term,
    sections: [...sections.values()].filter((s) => s.courseId.startsWith(`${subject} `)),
  };
  const outPath = `${outDir}/${subject.toLowerCase()}.json`;
  writeFileSync(outPath, JSON.stringify(output, null, 2));

  const courses = new Set(output.sections.map((s) => s.courseId));
  console.log(`Wrote ${output.sections.length} sections (${courses.size} courses) to ${outPath}`);
}