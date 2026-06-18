const Anthropic = require("@anthropic-ai/sdk");

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function cleanJsonResponse(text) {
  return String(text || "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
}

function normalizeAiResult(parsed, fallbackText = "") {
  return {
    severity: parsed.severity || "UNKNOWN",
    category: parsed.category || "UNKNOWN",
    summary: parsed.summary || fallbackText || "",
    probable_root_cause: parsed.probable_root_cause || "",
    evidence_from_logs: Array.isArray(parsed.evidence_from_logs)
      ? parsed.evidence_from_logs
      : [],
    step_by_step_fix: Array.isArray(parsed.step_by_step_fix)
      ? parsed.step_by_step_fix
      : [],
    prevention_tips: Array.isArray(parsed.prevention_tips)
      ? parsed.prevention_tips
      : [],
    extra_logs_needed: Array.isArray(parsed.extra_logs_needed)
      ? parsed.extra_logs_needed
      : [],
  };
}

function safeParseClaudeJson(rawText) {
  const cleanText = cleanJsonResponse(rawText);

  try {
    const parsed = JSON.parse(cleanText);
    return normalizeAiResult(parsed);
  } catch (error) {
    console.error("Claude JSON parse error:", cleanText);

    return {
      severity: "UNKNOWN",
      category: "UNKNOWN",
      summary: "Could not parse AI response.",
      probable_root_cause: "Claude returned invalid JSON format.",
      evidence_from_logs: [cleanText],
      step_by_step_fix: ["Check Claude response format in backend logs."],
      prevention_tips: ["Keep Claude response restricted to raw JSON only."],
      extra_logs_needed: [],
    };
  }
}

async function analyzeLogs({ question, logs }) {
  const message = await anthropic.messages.create({
    model: process.env.CLAUDE_MODEL || "claude-sonnet-4-5",
    max_tokens: 1500,
    temperature: 0,
    system: `
You are an expert MQTT, Zigbee2MQTT, and Home Assistant debugging assistant.

IMPORTANT:
Return ONLY raw valid JSON.
Do not use markdown.
Do not wrap JSON in backticks.
Do not add explanation outside JSON.

Allowed severity:
LOW, MEDIUM, HIGH, CRITICAL, UNKNOWN

Allowed category:
MQTT, HOME_ASSISTANT, ZIGBEE2MQTT, API, NETWORK, DEVICE, CONFIG, UNKNOWN

JSON format:
{
  "severity": "LOW",
  "category": "MQTT",
  "summary": "",
  "probable_root_cause": "",
  "evidence_from_logs": [],
  "step_by_step_fix": [],
  "prevention_tips": [],
  "extra_logs_needed": []
}
`,
    messages: [
      {
        role: "user",
        content: `
Question:
${question}

Logs:
${logs}
`,
      },
    ],
  });

  const rawText = message.content?.[0]?.text || "{}";
  return safeParseClaudeJson(rawText);
}

async function answerWithRag({ question, relevantChunks }) {
  const chunks = Array.isArray(relevantChunks) ? relevantChunks : [];

  const context = chunks.length
    ? chunks
        .map((chunk, index) => {
          return `Chunk ${index + 1}:\n${chunk.content}`;
        })
        .join("\n\n---\n\n")
    : "No relevant log chunks found.";

  const message = await anthropic.messages.create({
    model: process.env.CLAUDE_MODEL || "claude-sonnet-4-5",
    max_tokens: 1500,
    temperature: 0,
    system: `
You are an expert MQTT, Zigbee2MQTT, and Home Assistant debugging assistant.

IMPORTANT:
Use ONLY the provided retrieved log chunks.
If context is not enough, say what extra logs are needed.
Return ONLY raw valid JSON.
Do not use markdown.
Do not wrap JSON in backticks.
Do not add explanation outside JSON.

Allowed severity:
LOW, MEDIUM, HIGH, CRITICAL, UNKNOWN

Allowed category:
MQTT, HOME_ASSISTANT, ZIGBEE2MQTT, API, NETWORK, DEVICE, CONFIG, UNKNOWN

JSON format:
{
  "severity": "LOW",
  "category": "MQTT",
  "summary": "",
  "probable_root_cause": "",
  "evidence_from_logs": [],
  "step_by_step_fix": [],
  "prevention_tips": [],
  "extra_logs_needed": []
}
`,
    messages: [
      {
        role: "user",
        content: `
User Question:
${question}

Retrieved Log Context:
${context}
`,
      },
    ],
  });

  const rawText = message.content?.[0]?.text || "{}";
  return safeParseClaudeJson(rawText);
}

module.exports = {
  analyzeLogs,
  answerWithRag,
};

// const Anthropic = require("@anthropic-ai/sdk");

// const anthropic = new Anthropic({
//   apiKey: process.env.ANTHROPIC_API_KEY,
// });

// function cleanJsonResponse(text) {
//   return text
//     .replace(/```json/gi, "")
//     .replace(/```/g, "")
//     .trim();
// }

// async function analyzeLogs({ question, logs }) {
//   const message = await anthropic.messages.create({
//     model: process.env.CLAUDE_MODEL || "claude-sonnet-4-5",
//     max_tokens: 1500,
//     temperature: 0,
//     system: `
// You are an expert MQTT, Zigbee2MQTT, and Home Assistant debugging assistant.

// IMPORTANT:
// Return ONLY raw valid JSON.
// Do not use markdown.
// Do not wrap JSON in \`\`\`.
// Do not add explanation outside JSON.

// JSON format:
// {
//   "severity": "LOW",
//   "category": "MQTT",
//   "summary": "",
//   "probable_root_cause": "",
//   "evidence_from_logs": [],
//   "step_by_step_fix": [],
//   "prevention_tips": [],
//   "extra_logs_needed": []
// }

// Allowed severity:
// LOW, MEDIUM, HIGH, CRITICAL, UNKNOWN

// Allowed category:
// MQTT, HOME_ASSISTANT, ZIGBEE2MQTT, API, NETWORK, DEVICE, CONFIG, UNKNOWN
// `,
//     messages: [
//       {
//         role: "user",
//         content: `
// Question:
// ${question}

// Logs:
// ${logs}
// `,
//       },
//     ],
//   });

//   const rawText = message.content?.[0]?.text || "{}";
//   const cleanText = cleanJsonResponse(rawText);

//   try {
//     const parsed = JSON.parse(cleanText);

//     return {
//       severity: parsed.severity || "UNKNOWN",
//       category: parsed.category || "UNKNOWN",
//       summary: parsed.summary || "",
//       probable_root_cause: parsed.probable_root_cause || "",
//       evidence_from_logs: Array.isArray(parsed.evidence_from_logs)
//         ? parsed.evidence_from_logs
//         : [],
//       step_by_step_fix: Array.isArray(parsed.step_by_step_fix)
//         ? parsed.step_by_step_fix
//         : [],
//       prevention_tips: Array.isArray(parsed.prevention_tips)
//         ? parsed.prevention_tips
//         : [],
//       extra_logs_needed: Array.isArray(parsed.extra_logs_needed)
//         ? parsed.extra_logs_needed
//         : [],
//     };
//   } catch (error) {
//     console.error("Claude JSON parse error:", cleanText);

//     return {
//       severity: "UNKNOWN",
//       category: "UNKNOWN",
//       summary: "Could not parse AI response.",
//       probable_root_cause: "AI returned invalid JSON format.",
//       evidence_from_logs: [cleanText],
//       step_by_step_fix: ["Check backend Claude response format."],
//       prevention_tips: ["Always force Claude to return raw JSON only."],
//       extra_logs_needed: [],
//     };
//   }
// }

// async function answerWithRag({ question, relevantChunks }) {
//   const context = relevantChunks
//     .map((chunk, index) => {
//       return `Chunk ${index + 1}:\n${chunk.content}`;
//     })
//     .join("\n\n---\n\n");

//   const message = await anthropic.messages.create({
//     model: process.env.CLAUDE_MODEL || "claude-sonnet-4-5",
//     max_tokens: 1500,
//     temperature: 0.2,
//     system: `
// You are an expert MQTT, Zigbee2MQTT, and Home Assistant debugging assistant.

// Use ONLY the provided retrieved log chunks.
// If context is not enough, say what extra logs are needed.

// Return ONLY valid JSON:
// {
//   "severity": "LOW | MEDIUM | HIGH | CRITICAL",
//   "category": "MQTT | HOME_ASSISTANT | ZIGBEE2MQTT | API | NETWORK | DEVICE | CONFIG | UNKNOWN",
//   "summary": "",
//   "probable_root_cause": "",
//   "evidence_from_logs": [],
//   "step_by_step_fix": [],
//   "prevention_tips": [],
//   "extra_logs_needed": []
// }
//     `,
//     messages: [
//       {
//         role: "user",
//         content: `
// User Question:
// ${question}

// Retrieved Log Context:
// ${context}
//         `,
//       },
//     ],
//   });

//   const text = message.content?.[0]?.text || "{}";

//   try {
//     return JSON.parse(text);
//   } catch {
//     return {
//       severity: "UNKNOWN",
//       category: "UNKNOWN",
//       summary: text,
//       probable_root_cause: "Could not parse Claude JSON response.",
//       evidence_from_logs: [],
//       step_by_step_fix: [],
//       prevention_tips: [],
//       extra_logs_needed: [],
//     };
//   }
// }

// module.exports = {
//   analyzeLogs,
//   answerWithRag,
// };
