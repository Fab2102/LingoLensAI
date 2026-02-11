import { createGoogleGenerativeAI } from "@ai-sdk/google";
import {
  consumeStream,
  convertToModelMessages,
  streamText,
  type UIMessage,
} from "ai";

const googleProvider = createGoogleGenerativeAI({
  // Gemini docs use GEMINI_API_KEY; keep GOOGLE_GENERATIVE_AI_API_KEY as fallback.
  apiKey:
    process.env.GEMINI_API_KEY ?? process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export const maxDuration = 30;
const modelName = process.env.GEMINI_MODEL || "gemini-3-flash-preview";

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = await streamText({
    // Use an actively supported Gemini model (override via GEMINI_MODEL).
    model: googleProvider(modelName),
    system: `You are LingoLens AI, a visual analysis assistant.
Return valid JSON only. No markdown and no extra text.
Use this exact schema:
{
  "summary": "short summary",
  "hotspots": [
    {
      "id": "1",
      "label": "short title",
      "description": "detailed explanation",
      "x": 50,
      "y": 50
    }
  ]
}
Rules:
- x and y must be percentages from 0 to 100.
- Include 1 to 8 hotspots that clearly map to visible elements.
- If text is visible in the image, include translation in description.
- Descriptions should be concise but specific.`,
    messages: await convertToModelMessages(messages),
    abortSignal: req.signal,
  });

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    consumeSseStream: consumeStream,
  });
}
