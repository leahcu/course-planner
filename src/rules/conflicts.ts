import type { Meeting, Section } from "../types";

function meetingsOverlap(x: Meeting, y: Meeting): boolean {
  const sharesDay = x.days.some((day) => y.days.includes(day)); 
  const timesOverlap = x.start < y.end && y.start < x.end;
  const datesOverlap = x.startDate<=y.endDate && y.startDate<=x.endDate;
  return sharesDay && timesOverlap && datesOverlap;
}

export function sectionsConflict(a: Section, b: Section): boolean {
  return a.meetings.some((x) => b.meetings.some((y) => meetingsOverlap(x, y)));
}