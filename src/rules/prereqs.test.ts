import { expect, test } from "vitest";
import { meetsPrereq } from "./prereqs";
import courses from "../../data/courses/eecs.json";
import type { Course } from "../types";

const req = (id: string) => (courses as Course[]).find((c) => c.id === id)!.prereq;

test("EECS 281 needs both prerequisites", () => {
  expect(meetsPrereq(req("EECS 281"), new Set(["EECS 280", "EECS 203"]))).toBe(true);
  expect(meetsPrereq(req("EECS 281"), new Set(["EECS 280"]))).toBe(false);
});

test("EECS 201 allows EECS 280 in the same term", () => {
  expect(meetsPrereq(req("EECS 201"), new Set(), new Set(["EECS 280"]))).toBe(true);
});