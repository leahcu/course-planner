
import type { StudentRecord } from "../types";

export interface ParsedTranscript {
  completed: StudentRecord["completed"];
  inProgress: StudentRecord["inProgress"];
  warnings: string[]; // show these so the student can check them
}

// "Fall 2024 Undergraduate Engineering Grade Hours MSH CTP MHP"
const TERM_HEADER = /^(Fall|Winter|Spring\/Summer|Spring|Summer) (\d{4}) .*Grade Hours MSH CTP MHP$/;
const STARTS_LIKE_COURSE = /^[A-Z]{2,10} \d{3}\b/;

// Finished (or transferred) course: code, title, grade, then Hours MSH CTP MHP
// "CHEM 125 Gen Chem Lab I B+ 1.00 1.00 1.00 3.30"
const GRADED_LINE =
  /^([A-Z]{2,10}) (\d{3}) .+? ([A-E][+-]?|EX|GD|PS|LP|CR|NC|NR|ED|VI|F|S|U|P|T|W|I|Y) ((?:\d+\.\d\d ?){1,4})$/;

// Current class: same thing with no grade
// "EECS 370 Intro Computer Org 4.00 0.00 0.00 0.00"
const ELECTED_LINE = /^([A-Z]{2,10}) (\d{3}) .+? (\d+\.\d\d)(?: \d+\.\d\d){3}$/;

export function parseTranscript(text: string): ParsedTranscript {
  const completed: ParsedTranscript["completed"] = [];
  const inProgress: ParsedTranscript["inProgress"] = [];
  const warnings: string[] = [];

  if (!text.includes("Unofficial Transcript")) {
    warnings.push("This doesn't look like an unofficial transcript from Wolverine Access.");
  }

  let term = "";
  let elections = false; // true while reading current (ungraded) classes
  let sum = 0; // credits read since the last total line

  // The transcript prints a total after each block, so use it to catch missed courses.
  const checkTotal = (label: string, printed: string) => {
    if (Math.abs(Number(printed) - sum) > 0.001) {
      warnings.push(`${label}: transcript says ${Number(printed)} credits, but ${sum} were read.`);
    }
    sum = 0;
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();

    const header = line.match(TERM_HEADER);
    if (header) {
      term = `${header[1]} ${header[2]}`;
      elections = false;
      continue;
    }
    if (line.startsWith("Elections as of")) {
      elections = true;
      continue;
    }

    // "Term Total GPA: 3.917 17.00 17.00 17.00 66.60"  (the 3rd amount is CTP)
    const termTotal = line.match(/^Term Total GPA: \S+ \S+ \S+ (\d+\.\d\d)/);
    if (termTotal) {
      checkTotal(term, termTotal[1]);
      continue;
    }
    
    const transferTotal = line.match(/^Transfer Credit Accepted: \S+ (\d+\.\d\d)/);
    if (transferTotal) {
      checkTotal(`${term} transfer credit`, transferTotal[1]);
      continue;
    }
    const electedTotal = line.match(/^Elected Term Hours (\d+\.\d\d)/);
    if (electedTotal) {
      checkTotal(`${term} (current classes)`, electedTotal[1]);
      elections = false;
      continue;
    }

    // Everything else only matters if it looks like a course.
    if (!STARTS_LIKE_COURSE.test(line)) continue;

    if (term && elections) {
      // Checked first by section, because "Lab I" would look like the grade "I".
      const m = line.match(ELECTED_LINE);
      if (m) {
        const credits = Number(m[3]);
        inProgress.push({ courseId: `${m[1]} ${m[2]}`, credits, term });
        sum += credits;
        continue;
      }
    } else if (term) {
      const m = line.match(GRADED_LINE);
      if (m) {
        const amounts = m[4].trim().split(" ").map(Number);
        const credits = amounts.length === 4 ? amounts[2] : 0; // CTP = credit earned
        completed.push({ courseId: `${m[1]} ${m[2]}`, grade: m[3], credits, term });
        sum += credits;
        continue;
      }
    }

    warnings.push(`Couldn't read this line: ${line}`);
  }

  if (completed.length === 0 && inProgress.length === 0) {
    warnings.push("No courses found.");
  }

  return { completed, inProgress, warnings };
}