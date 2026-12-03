import { describe, expect, test } from "vitest";
import { parseTranscript } from "./parse";

// Entirely made-up student, laid out like a real unofficial transcript.
const SAMPLE = `Unofficial Transcript - Not an Official Transcript
Doe,Jane Page 1
UM ID: 00000000
Fall 2024 Undergraduate Engineering Grade Hours MSH CTP MHP
Transfer Test Credit
Advanced Placement
HISTORY 101 Sample History T 0.00 0.00 3.00 0.00
Undergraduate Engineering
Transfer Credit Accepted: 0.00 3.00 0.00
Fall 2024 Undergraduate Engineering Grade Hours MSH CTP MHP
CHEM 125 Gen Chem Lab I B 1.00 1.00 1.00 3.00
ENGR 100 Intr Engineering A- 4.00 4.00 4.00 14.80
Some Section Topic
That Wraps
MATH 115 Calculus I C- 4.00 4.00 4.00 6.80
Term Total GPA: 2.733 9.00 9.00 9.00 24.60
Cumulative Total GPA: 2.733 9.00 12.00 24.60
Summer 2025 Undergraduate Engineering Grade Hours MSH CTP MHP
Transfer Course Credit Sample Community College
MATH 116 Calculus II T 0.00 0.00 4.00 0.00
Undergraduate Engineering
Transfer Credit Accepted: 0.00 4.00 0.00
Fall 2025 Undergraduate Engineering Grade Hours MSH CTP MHP
EECS 203 Discrete Math W 4.00 0.00 0.00 0.00
STATS 250 Intr Stat A 4.00 4.00 4.00 16.00
Term Total GPA: 4.000 8.00 4.00 4.00 16.00
Fall 2026 Undergraduate Engineering Grade Hours MSH CTP MHP
Elections as of: 12/01/2026
CHEM 126 Gen Chem Lab I 1.00 0.00 0.00 0.00
EECS 280 Prog&Data Struct 4.00 0.00 0.00 0.00
Elected Term Hours 5.00
Winter 2027 Undergraduate Engineering Grade Hours MSH CTP MHP
Elections as of: 12/01/2026
EECS 281 Data Struct&Algor 4.00 0.00 0.00 0.00
Elected Term Hours 4.00
End of Unofficial Transcript`;

describe("parseTranscript", () => {
  const result = parseTranscript(SAMPLE);
  const find = (id: string) => result.completed.find((c) => c.courseId === id);

  test("reads a graded course", () => {
    expect(find("ENGR 100")).toEqual({ courseId: "ENGR 100", grade: "A-", credits: 4, term: "Fall 2024" });
  });

  test("handles a title ending in I", () => {
    expect(find("CHEM 125")?.grade).toBe("B");
  });

  test("reads AP and transfer credit", () => {
    expect(find("HISTORY 101")).toMatchObject({ grade: "T", credits: 3 });
    expect(find("MATH 116")).toMatchObject({ grade: "T", credits: 4, term: "Summer 2025" });
  });

  test("a withdrawal earns no credit", () => {
    expect(find("EECS 203")).toMatchObject({ grade: "W", credits: 0 });
  });

  test("keeps the term of each current class", () => {
    expect(result.inProgress.map((c) => `${c.courseId}, ${c.term}`)).toEqual([
      "CHEM 126, Fall 2026",
      "EECS 280, Fall 2026",
      "EECS 281, Winter 2027",
    ]);
    expect(find("CHEM 126")).toBeUndefined();
  });

  test("credit totals match, so there are no warnings", () => {
    expect(result.warnings).toEqual([]);
  });

  test("never returns the name or ID", () => {
    expect(JSON.stringify(result)).not.toMatch(/Doe|00000000/);
  });

  test("warns about a line it can't read", () => {
    const bad = parseTranscript(SAMPLE.replace("Intr Stat A 4.00 4.00 4.00 16.00", "Intr Stat ???"));
    expect(bad.warnings).toHaveLength(2); // the line itself, and the term total
  });

  test("warns when given some other document", () => {
    expect(parseTranscript("hello").warnings).toHaveLength(2);
  });
});