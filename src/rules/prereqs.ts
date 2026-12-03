import type { Prereq } from "../types";

export function meetsPrereq(p: Prereq | undefined, passed: Set<string>): boolean {
  if (!p) return true;
  if (typeof p === "string") return passed.has(p);
  if ("all" in p) return p.all.every((x) => meetsPrereq(x, passed));
  return p.any.some((x) => meetsPrereq(x, passed));
}