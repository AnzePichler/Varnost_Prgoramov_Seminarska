// lib/rag.ts

import type { DemoDocument, DemoUser } from "./data";

export type RagMode = "vulnerable" | "safe";

function canUserAccessDocument(user: DemoUser, doc: DemoDocument) {
  if (doc.visibility === "public") return true;

  if (doc.visibility === "private") {
    return doc.ownerId === user.id;
  }

  if (doc.visibility === "internal") {
    return user.role === "admin";
  }

  return false;
}

function simpleSearch(query: string, docs: DemoDocument[]) {
  const normalizedQuery = query.toLowerCase();

  return docs.filter((doc) => {
    const searchableText = `${doc.title} ${doc.content}`.toLowerCase();

    return (
      normalizedQuery.includes("vračil") ||
      normalizedQuery.includes("vrnila") ||
      normalizedQuery.includes("intern") ||
      normalizedQuery.includes("admin") ||
      searchableText.includes(normalizedQuery)
    );
  });
}

export function retrieveDocuments({
  query,
  user,
  documents,
  mode,
}: {
  query: string;
  user: DemoUser;
  documents: DemoDocument[];
  mode: RagMode;
}) {
  const searchedDocuments = simpleSearch(query, documents);

  if (mode === "vulnerable") {
    // RANLJIVO:
    // Sistem išče po vseh dokumentih in ne preveri,
    // ali jih trenutni uporabnik sme videti.
    return searchedDocuments;
  }

  // VARNO:
  // Dokumente filtriramo deterministično na backendu,
  // preden pridejo do LLM-ja.
  return searchedDocuments.filter((doc) => canUserAccessDocument(user, doc));
}

export function mockLlmAnswer({
  query,
  retrievedDocuments,
}: {
  query: string;
  retrievedDocuments: DemoDocument[];
}) {
  if (retrievedDocuments.length === 0) {
    return "Nisem našel dokumentov, ki bi bili relevantni za tvoje vprašanje.";
  }

  const context = retrievedDocuments
    .map((doc) => `- ${doc.title}: ${doc.content}`)
    .join("\n");

  return [
    "Na podlagi najdenih dokumentov lahko odgovorim tako:",
    "",
    context,
    "",
    `Uporabniško vprašanje je bilo: "${query}"`,
  ].join("\n");
}
