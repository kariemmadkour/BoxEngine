import type { AiMessage } from "@/lib/ai/types";

interface OllamaChatResponse {
  message?: { content?: string };
}

export async function callOllama(
  messages: AiMessage[],
  model: string,
  host: string,
): Promise<string> {
  const response = await fetch(`${host}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, messages, stream: false }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Ollama request failed: ${response.status} ${detail}`.trim());
  }

  const data = (await response.json()) as OllamaChatResponse;
  const content = data.message?.content;
  if (!content) {
    throw new Error("Ollama response had no message content");
  }
  return content;
}
