import { expect, test } from "vitest";
import { sectionsConflict } from "./conflicts";
import type { Section } from "../types";

const make = (days: string[], start: string, end: string): Section => ({
  courseId: "TEST 100",
  classNbr: "1",
  section: "001",
  type: "LEC",
  title: "Test",
  minCredits: 4,
  maxCredits: 4,
  meetings: [{ days, start, end, startDate: "2027-01-13", endDate: "2027-04-27" }],
});

const nine = () => make(["Mon"], "09:00", "10:00");

test("back-to-back classes don't conflict", () => {
  expect(sectionsConflict(nine(), make(["Mon"], "10:00", "11:00"))).toBe(false);
});

test("different days don't conflict", () => {
  expect(sectionsConflict(nine(), make(["Tue"], "09:00", "10:00"))).toBe(false);
});

test("first and second half of term don't conflict", () => {
  const first = nine();
  first.meetings[0].endDate = "2027-03-05";
  const second = nine();
  second.meetings[0].startDate = "2027-03-15";
  expect(sectionsConflict(first, second)).toBe(false);
});

test("a class with no set time doesn't conflict", () => {
  expect(sectionsConflict({ ...nine(), meetings: [] }, nine())).toBe(false);
});