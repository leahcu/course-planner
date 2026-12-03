// The agent loop. This is the only file that talks to Claude.
import Anthropic from "@anthropic-ai/sdk";
import { type AgentData, runTool, SYSTEM_PROMPT, tools } from "./tools";

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5";

// Takes the conversation so far, returns Claude's answer.
export async function reply(
  client: Anthropic,
  messages: Anthropic.MessageParam[],
  data: AgentData,
): Promise<string> {
  // At most 5 rounds, so a bug can't loop forever and run up a bill.
  for (let round = 0; round < 5; round++) {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 8000,
      system: SYSTEM_PROMPT,
      tools,
      messages,
    });

    // Remember what Claude said, including any tool requests.
    messages.push({ role: "assistant", content: response.content });

    
    if (response.stop_reason !== "tool_use") {
      return response.content.map((block) => (block.type === "text" ? block.text : "")).join("");
    }


    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type === "tool_use") {
        console.log(`  [using ${block.name}]`);
        // BLANK 2: run the tool Claude named, using the student's data.
        results.push({ type: "tool_result", tool_use_id: block.id, content:  runTool(block.name, data)});
      }
    }

    // BLANK 3: send the results back. Which role is your code speaking as?
    messages.push({ role: "user", content: results });
  }

  return "Sorry, I got stuck. Try asking another way.";
}