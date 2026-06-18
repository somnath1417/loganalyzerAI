const Anthropic = require("@anthropic-ai/sdk");

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function cleanYamlResponse(text) {
  return String(text || "")
    .replace(/```yaml/gi, "")
    .replace(/```yml/gi, "")
    .replace(/```/g, "")
    .trim();
}

async function generateAutomationYaml({ request, logs }) {
  const message = await anthropic.messages.create({
    model: process.env.CLAUDE_MODEL || "claude-sonnet-4-5",
    max_tokens: 2000,
    temperature: 0,
    system: `
You are a Home Assistant automation expert.

Generate ONLY valid Home Assistant automation YAML.

Rules:
- Return YAML only.
- Do not use markdown.
- Do not wrap in backticks.
- Do not explain outside YAML.
- Use safe Home Assistant automation syntax.
- Include alias, description, trigger, condition, action, mode.
- If entity_id is unclear, use placeholder entity IDs like light.bedroom_light.
- If logs/context suggest better entity names, use those.
- Prefer readable automation structure.
`,
    messages: [
      {
        role: "user",
        content: `
Automation Request:
${request}

Optional Logs / Context:
${logs || "No logs provided"}
`,
      },
    ],
  });

  const rawText = message.content?.[0]?.text || "";
  return cleanYamlResponse(rawText);
}

module.exports = {
  generateAutomationYaml,
};
