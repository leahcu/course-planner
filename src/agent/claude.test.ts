// Tests the loop with a pretend Claude, so it's free and needs no API key.
import type Anthropic from "@anthropic-ai/sdk";
import { expect, test } from "vitest";
import { reply } from "./claude";

test("runs the tool Claude asks for, then returns the answer", async () => {
  const pretendReplies = [
    { stop_reason: "tool_use", content: [{ type: "tool_use", id: "t1", name: "get_eligible_courses", input: {} }] },
    { stop_reason: "end_turn", content: [{ type: "text", text: "You could take EECS 485." }] },
  ];
  const fake = { messages: { create: async () => pretendReplies.shift() } } as unknown as Anthropic;
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: "What can I take?" }];
  const data = {
    targetTerm: "Winter 2027",
    assumedPassing: [],
    passed: [],
    eligible: [{ id: "EECS 485", title: "Web Systems", credits: 4, description: "" }],
  };

  const answer = await reply(fake, messages, data);

  expect(answer).toBe("You could take EECS 485.");
  expect(messages.map((m) => m.role)).toEqual(["user", "assistant", "user", "assistant"]);
  expect(JSON.stringify(messages[2])).toContain("EECS 485"); // the tool result went back
});