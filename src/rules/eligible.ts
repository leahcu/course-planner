import type { Course, Section } from "../types";
import { meetsPrereq } from "./prereqs";

export function eligibleCourses(
  courses: Course[],
  sections: Section[],
  passed: Set<string>,
): Course[] {
  // The ids of courses with at least one section this term.
  const offered = new Set(sections.map((s) => s.courseId));

  return courses.filter((course) => {

    return offered.has(course.id) && !passed.has(course.id) && meetsPrereq(course.prereq, passed);

  });
}