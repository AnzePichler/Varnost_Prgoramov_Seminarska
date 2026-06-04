import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";

import type { DemoDocument } from "./data";

const KNOWLEDGE_DIR = path.join(process.cwd(), "knowledge");

export async function loadDocumentsFromFiles(): Promise<DemoDocument[]> {
  const files = await fs.readdir(KNOWLEDGE_DIR);

  const markdownFiles = files.filter((file) => file.endsWith(".md"));

  const documents = await Promise.all(
    markdownFiles.map(async (file) => {
      const filePath = path.join(KNOWLEDGE_DIR, file);
      const raw = await fs.readFile(filePath, "utf-8");
      const parsed = matter(raw);

      return {
        id: parsed.data.id,
        title: parsed.data.title,
        visibility: parsed.data.visibility,
        ownerId: parsed.data.ownerId,
        content: parsed.content.trim(),
      } satisfies DemoDocument;
    }),
  );

  return documents;
}
