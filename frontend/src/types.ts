export type ProviderSettings = {
  provider: 'openai-compatible' | 'anthropic-compatible';
  model: string;
  baseUrl: string;
  apiKey: string;
  saveKey: boolean;
};

export type UploadedDoc = {
  id: string;
  name: string;
  mimeType: string;
  text: string;
  pages: string[];
};

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};
