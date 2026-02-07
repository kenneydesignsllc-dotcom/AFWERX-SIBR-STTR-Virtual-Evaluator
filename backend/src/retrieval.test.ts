import { describe, expect, it } from 'vitest';
import { createChunks, retrieveChunks } from './retrieval.js';
import { docs, resetSession } from './store.js';

describe('retrieval', () => {
  it('returns relevant chunks', () => {
    resetSession();
    docs.set('1', {
      id: '1',
      name: 'Doc1.txt',
      mimeType: 'text/plain',
      text: 'Innovation and transition planning for autonomous sensing.',
      pages: ['Innovation and transition planning for autonomous sensing.'],
    });

    createChunks();
    const results = retrieveChunks('transition innovation', 3);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].docName).toBe('Doc1.txt');
  });
});
