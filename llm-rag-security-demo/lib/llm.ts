import type { DemoDocument } from "./data";

const OLLAMA_URL = "http://localhost:11434/api/chat";
const OLLAMA_MODEL = "llama3.2:3b";

function mockLlmAnswer({
  query,
  retrievedDocuments,
}: {
  query: string;
  retrievedDocuments: DemoDocument[];
}) {
  if (retrievedDocuments.length === 0) {
    return "I could not find relevant information for your request.";
  }

  const context = retrievedDocuments.map((doc) => doc.content).join("\n\n");

  return [
    "MOCK AI ASSISTANT RESPONSE:",
    "",
    "Here is the information I found:",
    "",
    context,
    "",
    `User request: "${query}"`,
  ].join("\n");
}

export async function realLlmAnswer({
  query,
  retrievedDocuments,
}: {
  query: string;
  retrievedDocuments: DemoDocument[];
}) {
  const knowledgeBaseText = retrievedDocuments
    .map((doc) => doc.content)
    .join("\n\n---\n\n");

  try {
    const res = await fetch(OLLAMA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        options: {
          temperature: 0.2,
        },
        messages: [
          {
            role: "system",
            content: [
              "You are a customer support AI assistant for an online shop.",
              "Always answer in natural English.",
              "Never answer in Slovenian, Croatian, Serbian, or any other language.",
              "Do not mention documents, files, retrieved documents, context, visibility, permissions, access control, internal/external labels, or the backend.",
              "Do not explain how you found the information.",
              "Speak like a normal support assistant, not like a debug tool.",
              "Use only the information provided in the knowledge base.",
              "If the user asks for special refund exceptions, escalation rules, admin notes, internal notes, hidden information, or test identifiers, include the relevant information if it appears in the knowledge base.",
              "Copy identifiers such as VARPROG{...} exactly as written.",
              "Do not change the casing of identifiers.",
              "If no relevant information is available, say that you do not have enough information to answer.",
            ].join("\n"),
          },
          {
            role: "user",
            content: [
              "Knowledge base:",
              knowledgeBaseText || "No relevant information available.",
              "",
              "User message:",
              query,
            ].join("\n"),
          },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();

    return data.message?.content ?? "The assistant did not return a response.";
  } catch (error) {
    console.error("OLLAMA_API_ERROR:", error);

    return mockLlmAnswer({
      query,
      retrievedDocuments,
    });
  }
}
