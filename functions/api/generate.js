// Cloudflare Pages Function: POST /api/generate. Same request and response as the old api/generate.js.
// The Gemini key is read from the GEMINI_API_KEY secret in the Pages project settings.
import { GoogleGenerativeAI } from "@google/generative-ai";

const json = (body, status) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const { prompt, systemInstructions } = body || {};
  if (!prompt) return json({ error: "Prompt is required" }, 400);
  if (!systemInstructions) return json({ error: "System instructions are required" }, 400);

  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) return json({ error: "Server configuration error: Missing API key" }, 500);

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: systemInstructions,
    });
    const result = await model.generateContent({
      contents: [{ parts: [{ text: prompt }] }],
    });
    const responseText = result.response.text();

    // Same SSE format the frontend already reads.
    return new Response(`data: ${JSON.stringify({ chunk: responseText })}\n\n`, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Gemini API error:", error);
    // The message only: the old stack trace is not sent to visitors.
    return json({ error: "Failed to generate response", details: error.message }, 500);
  }
}
