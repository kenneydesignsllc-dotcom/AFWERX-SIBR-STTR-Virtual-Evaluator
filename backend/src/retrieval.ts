import { chunks, docs } from './store.js';
import { Chunk, Citation } from './types.js';

const tokenize = (input: string) =>
  input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

const termFrequency = (text: string) => {
  const map = new Map<string, number>();
  for (const term of tokenize(text)) {
    map.set(term, (map.get(term) ?? 0) + 1);
  }
  return map;
};

export const createChunks = (chunkSize = 1200, overlap = 200) => {
  chunks.length = 0;
  for (const doc of docs.values()) {
    doc.pages.forEach((pageText, pageIndex) => {
      for (let start = 0; start < pageText.length; start += chunkSize - overlap) {
        const text = pageText.slice(start, start + chunkSize).trim();
        if (!text) continue;
        chunks.push({
          id: `${doc.id}-${pageIndex + 1}-${start}`,
          docId: doc.id,
          docName: doc.name,
          page: pageIndex + 1,
          text,
          terms: termFrequency(text),
        });
      }
    });
  }
  return chunks.length;
};

const scoreChunk = (queryTerms: string[], chunk: Chunk) => {
  return queryTerms.reduce((sum, term) => sum + (chunk.terms.get(term) ?? 0), 0);
};

export const retrieveChunks = (query: string, topK = 5) => {
  const queryTerms = tokenize(query);
  return [...chunks]
    .map((chunk) => ({ chunk, score: scoreChunk(queryTerms, chunk) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((item) => item.chunk);
};

export const formatCitations = (results: Chunk[]): Citation[] => {
  const uniq = new Map<string, Citation>();
  for (const result of results) {
    const key = `${result.docName}:${result.page}`;
    if (!uniq.has(key)) uniq.set(key, { docName: result.docName, page: result.page });
  }
  return [...uniq.values()];
};
