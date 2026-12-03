import type { StudentRecord } from "../types";
import type { PassedCourse } from "./requirements";

// Best to worst: an earlier position means a better grade.
const LETTERS = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "D-", "E"];

export function countsAsPassed(grade: string, minGrade: string): boolean {
  if(grade === "T"){
    return true;
  }
  const position = LETTERS.indexOf(grade);
  if(position === -1){
    return false;
  }
  return position <= LETTERS.indexOf(minGrade);
}

export function passedCourses(
  record: StudentRecord,
  minGrade: string,
  targetTerm: string,
): PassedCourse[] {
  // 1. Keep the completed courses whose grade counts (filter).
    const done = record.completed.filter((c) => countsAsPassed(c.grade, minGrade));
  // 2. Keep the current classes that aren't in targetTerm (filter).
    const current = record.inProgress.filter((c) => c.term !== targetTerm);
  // 3. Return completed then current, each as { courseId, credits } (map).
  return [...done, ...current].map((c) => ({ courseId: c.courseId, credits: c.credits }));
}