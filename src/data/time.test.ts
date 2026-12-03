import { expect, test } from "vitest";
import { parseTimeRange } from "./time";

test("works out whether the start is AM or PM", () => {
  expect(parseTimeRange("1130-1PM")).toEqual({ start: "11:30", end: "13:00" });
  expect(parseTimeRange("230-4PM")).toEqual({ start: "14:30", end: "16:00" });
  expect(parseTimeRange("11-12PM")).toEqual({ start: "11:00", end: "12:00" });
  expect(parseTimeRange("9-10AM")).toEqual({ start: "09:00", end: "10:00" });
});

test("returns null when there is no set time", () => {
  expect(parseTimeRange("ARR")).toBeNull();
});