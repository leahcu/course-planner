import { expect, test } from "vitest";
import { eligibleCourses } from "./eligible";

const course = (id: string, prereq?: string) => ({ id, title: id, credits: 4, description: "", prereq });
const section = (courseId: string) => ({
  courseId, classNbr: "1", section: "001", type: "LEC", title: courseId,
  minCredits: 4, maxCredits: 4, meetings: [],
});

test("keeps only courses that are offered, not passed, and unlocked", () => {
  const courses = [
    course("EECS 280"), // already passed
    course("EECS 281", "EECS 280"), // eligible
    course("EECS 482", "EECS 370"), // missing prerequisite
    course("EECS 999"), // not offered
  ];
  const sections = ["EECS 280", "EECS 281", "EECS 482"].map(section);

  const result = eligibleCourses(courses, sections, new Set(["EECS 280"]));

  expect(result.map((c) => c.id)).toEqual(["EECS 281"]);
});