// What the agent can do and how it should behave. Nothing here is specific to Claude.
import type { Course } from "../types";

export interface AgentData {
  targetTerm: string;
  assumedPassing: string[]; // current classes we assume the student passes
  eligible: Course[]; // already checked by code
  passed: string[];
}

export const SYSTEM_PROMPT = `You are an unofficial course planning helper for University of Michigan students.
- Before naming or recommending any course, call get_eligible_courses.
- Only recommend courses in that result. Never state prerequisites or offerings from your own memory.
- If a course has notes, check them and tell the student about anything that could stop them from taking it or getting credit.
- Mention which current classes you are assuming they pass.
- You don't know workload, professors or meeting times yet. Say so if asked.
- Keep answers short, and remind them to confirm their plan with an advisor.`;

export const tools = [
  {
    name: "get_eligible_courses",
    description:
      "Lists the courses this student can take in the term being planned. Offerings and prerequisites were already checked by code.",
    input_schema: { type: "object" as const, properties: {} },
  },
];

// Runs a tool and returns what the model gets to see. Grades are never included.
export function runTool(name: string, data: AgentData): string {
  if (name === "get_eligible_courses") {
    return JSON.stringify({
      term: data.targetTerm,
      assumingTheyPass: data.assumedPassing,
      alreadyPassed: data.passed,
      courses: data.eligible.map(({ id, title, credits, notes }) => ({ id, title, credits, notes })),
    });
  }
  return `There is no tool called ${name}.`;
}