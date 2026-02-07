import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';

export const parseFile = async (buffer: Buffer, mimeType: string, fileName: string) => {
  if (mimeType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
    const parsed = await pdfParse(buffer);
    const pages = parsed.text.split(/\f+/).map((p) => p.trim()).filter(Boolean);
    return { text: parsed.text, pages: pages.length ? pages : [parsed.text] };
  }

  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    fileName.toLowerCase().endsWith('.docx')
  ) {
    const parsed = await mammoth.extractRawText({ buffer });
    const text = parsed.value;
    return { text, pages: text.split(/\n\n+/).filter(Boolean) };
  }

  const text = buffer.toString('utf-8');
  return { text, pages: text.split(/\n\n+/).filter(Boolean) };
};
