import { useEffect, useMemo, useState } from 'react';
import { ChatMessage, ProviderSettings, UploadedDoc } from './types';

const SESSION_KEYS = {
  docs: 've_docs',
  chat: 've_chat',
  settings: 've_settings',
};

const defaultSettings: ProviderSettings = {
  provider: 'openai-compatible',
  model: 'gpt-4o-mini',
  baseUrl: '',
  apiKey: '',
  saveKey: false,
};

export const App = () => {
  const [settings, setSettings] = useState<ProviderSettings>(defaultSettings);
  const [docs, setDocs] = useState<UploadedDoc[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [prompt, setPrompt] = useState('');
  const [report, setReport] = useState('');
  const selectedDoc = useMemo(() => docs.find((d) => d.id === selectedDocId), [docs, selectedDocId]);

  useEffect(() => {
    const docData = sessionStorage.getItem(SESSION_KEYS.docs);
    const chatData = sessionStorage.getItem(SESSION_KEYS.chat);
    const settingsData = sessionStorage.getItem(SESSION_KEYS.settings);
    if (docData) setDocs(JSON.parse(docData));
    if (chatData) setChat(JSON.parse(chatData));
    if (settingsData) setSettings(JSON.parse(settingsData));
  }, []);

  useEffect(() => {
    sessionStorage.setItem(SESSION_KEYS.docs, JSON.stringify(docs));
  }, [docs]);

  useEffect(() => {
    sessionStorage.setItem(SESSION_KEYS.chat, JSON.stringify(chat));
  }, [chat]);

  useEffect(() => {
    sessionStorage.setItem(SESSION_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const body = new FormData();
    [...files].forEach((f) => body.append('files', f));
    const response = await fetch('/api/upload', { method: 'POST', body });
    const payload = await response.json();
    const nextDocs = [...docs, ...payload.documents];
    setDocs(nextDocs);
    setSelectedDocId(nextDocs[0]?.id ?? '');
    await fetch('/api/index', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  };

  const sendMessage = async () => {
    if (!prompt.trim()) return;
    const userMessage: ChatMessage = { role: 'user', content: prompt };
    setChat((prev) => [...prev, userMessage]);
    setPrompt('');
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: userMessage.content, settings }),
    });
    const payload = await response.json();
    setChat((prev) => [...prev, { role: 'assistant', content: payload.response }]);
  };

  const runEvaluation = async () => {
    const response = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ focus: 'full package evaluation' }),
    });
    const payload = await response.json();
    setReport(JSON.stringify(payload, null, 2));
  };

  const clearSession = async () => {
    sessionStorage.clear();
    setDocs([]);
    setSelectedDocId('');
    setChat([]);
    setReport('');
    setSettings(defaultSettings);
    await fetch('/api/clear', { method: 'POST' });
  };

  return (
    <div className="app">
      <header>
        <h1>SBIR/STTR Virtual Evaluator</h1>
        <div className="header-controls">
          <input
            type="password"
            placeholder="API key"
            value={settings.apiKey}
            onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
          />
          <label>
            <input type="checkbox" checked={settings.saveKey} onChange={(e) => setSettings({ ...settings, saveKey: e.target.checked })} />
            Save for session
          </label>
          <select value={settings.provider} onChange={(e) => setSettings({ ...settings, provider: e.target.value as ProviderSettings['provider'] })}>
            <option value="openai-compatible">OpenAI-compatible</option>
            <option value="anthropic-compatible">Anthropic-compatible</option>
          </select>
          <input value={settings.model} onChange={(e) => setSettings({ ...settings, model: e.target.value })} placeholder="model" />
          <input value={settings.baseUrl} onChange={(e) => setSettings({ ...settings, baseUrl: e.target.value })} placeholder="optional base URL" />
          <button onClick={clearSession}>Clear Session</button>
        </div>
      </header>

      <main>
        <section className="left">
          <div className="upload-row">
            <input type="file" multiple accept=".pdf,.docx,.txt,.md" onChange={(e) => uploadFiles(e.target.files)} />
          </div>
          <div className="doc-list">
            {docs.map((doc) => (
              <button key={doc.id} className={doc.id === selectedDocId ? 'active' : ''} onClick={() => setSelectedDocId(doc.id)}>
                {doc.name}
              </button>
            ))}
          </div>
          <article className="viewer">
            {selectedDoc ? <pre>{selectedDoc.text}</pre> : <p>Upload and select a document to view it.</p>}
          </article>
        </section>

        <section className="right">
          <div className="chat-history">
            {chat.map((m, idx) => (
              <div key={idx} className={`msg ${m.role}`}>
                <strong>{m.role}:</strong>
                <pre>{m.content}</pre>
              </div>
            ))}
          </div>
          <div className="composer">
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Ask evaluator..." />
            <button onClick={sendMessage}>Send</button>
            <button onClick={runEvaluation}>Run Evaluation</button>
          </div>
          {report && <pre className="report">{report}</pre>}
        </section>
      </main>
    </div>
  );
};
