export type UploadedDocument = {
  id: string;
  name: string;
  mimeType: string;
  text: string;
  pages: string[];
};

export type Chunk = {
  id: string;
  docId: string;
  docName: string;
  page: number;
  text: string;
  terms: Map<string, number>;
};

export type Citation = {
  docName: string;
  page: number;
};
