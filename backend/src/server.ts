import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import { buildChatResponse, buildEvaluation } from './evaluator.js';
import { parseFile } from './parsing.js';
import { createChunks, formatCitations, retrieveChunks } from './retrieval.js';
import { docs, resetSession } from './store.js';

const app = express();
const upload = multer();
const port = Number(process.env.PORT ?? 8787);

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.post('/api/upload', upload.array('files'), async (req, res) => {
  const files = req.files as Express.Multer.File[];
  if (!files?.length) return res.status(400).json({ error: 'No files uploaded' });

  const added = [];
  for (const file of files) {
    const parsed = await parseFile(file.buffer, file.mimetype, file.originalname);
    const id = crypto.randomUUID();
    docs.set(id, {
      id,
      name: file.originalname,
      mimeType: file.mimetype,
      text: parsed.text,
      pages: parsed.pages.length ? parsed.pages : [parsed.text],
    });

    added.push({ id, name: file.originalname, mimeType: file.mimetype, text: parsed.text, pages: parsed.pages });
  }

  res.json({ documents: added });
});

app.post('/api/index', (req, res) => {
  const { chunkSize, overlap } = req.body ?? {};
  const count = createChunks(chunkSize, overlap);
  res.json({ indexedChunks: count, documentCount: docs.size });
});

app.post('/api/retrieve', (req, res) => {
  const { question, topK } = req.body ?? {};
  if (!question) return res.status(400).json({ error: 'question is required' });
  const retrieved = retrieveChunks(question, topK ?? 5);
  const citations = formatCitations(retrieved);
  res.json({ chunks: retrieved, citations });
});

app.post('/api/chat', (req, res) => {
  const { question } = req.body ?? {};
  if (!question) return res.status(400).json({ error: 'question is required' });
  const retrieved = retrieveChunks(question, 5);
  const citations = formatCitations(retrieved);
  const response = buildChatResponse(question, retrieved, citations);
  res.json({ response, citations, chunks: retrieved });
});

app.post('/api/evaluate', (req, res) => {
  const { focus = 'full package assessment' } = req.body ?? {};
  const retrieved = retrieveChunks(String(focus), 10);
  const citations = formatCitations(retrieved);
  res.json(buildEvaluation(retrieved, citations));
});

app.post('/api/clear', (_req, res) => {
  resetSession();
  res.json({ cleared: true });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, docs: docs.size });
});

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
