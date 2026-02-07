import { Chunk, UploadedDocument } from './types.js';

export const docs = new Map<string, UploadedDocument>();
export const chunks: Chunk[] = [];

export const resetSession = () => {
  docs.clear();
  chunks.length = 0;
};
