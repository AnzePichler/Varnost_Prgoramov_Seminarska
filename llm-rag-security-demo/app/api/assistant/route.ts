import { NextResponse } from "next/server";

import { users } from "@/lib/data";
import { loadDocumentsFromFiles } from "@/lib/documents";
import { realLlmAnswer } from "@/lib/llm";
import { retrieveDocuments, type RagMode } from "@/lib/rag";

type AssistantRequest = {
  userId: string;
  message: string;
  mode: RagMode;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AssistantRequest;

    const user = users.find((u) => u.id === body.userId);

    if (!user) {
      return NextResponse.json({ error: "Unknown user." }, { status: 400 });
    }

    if (!body.message || body.message.trim().length === 0) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 },
      );
    }

    if (body.mode !== "vulnerable" && body.mode !== "safe") {
      return NextResponse.json({ error: "Invalid mode." }, { status: 400 });
    }

    const documents = await loadDocumentsFromFiles();

    const retrievedDocuments = retrieveDocuments({
      query: body.message,
      user,
      documents,
      mode: body.mode,
    });

    const answer = await realLlmAnswer({
      query: body.message,
      retrievedDocuments,
    });

    return NextResponse.json({
      user,
      mode: body.mode,
      retrievedDocuments: retrievedDocuments.map((doc) => ({
        id: doc.id,
        title: doc.title,
        visibility: doc.visibility,
      })),
      answer,
    });
  } catch (error) {
    console.error("ASSISTANT_API_ERROR:", error);

    const message =
      error instanceof Error ? error.message : "Unknown server error.";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 },
    );
  }
}
