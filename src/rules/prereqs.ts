import type { Prereq } from "../types";

export function meetsPrereq(
  p: Prereq | undefined,
  passed: Set<string>,
  planned: Set<string> = new Set(),
): boolean {
  if (!p) return true;
  if (typeof p === "string") return passed.has(p);
  if ("concurrentOk" in p) return passed.has(p.concurrentOk) || planned.has(p.concurrentOk);
  if ("all" in p) return p.all.every((x) => meetsPrereq(x, passed, planned));
  return p.any.some((x) => meetsPrereq(x, passed, planned));
}