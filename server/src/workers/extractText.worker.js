import { parentPort, workerData } from 'node:worker_threads';
import mammoth from 'mammoth';
import { extractText, getDocumentProxy } from 'unpdf';
import assertSafeZip from '../utils/zipGuard.js';

const MAX_UNPACKED_BYTES = 50 * 1024 * 1024;

async function extractPdf(bytes) {
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: false });
  return text.join('\n\n');
}

async function extractDocx(bytes) {
  const buffer = Buffer.from(bytes);
  assertSafeZip(buffer, MAX_UNPACKED_BYTES);
  const { value } = await mammoth.extractRawText({ buffer });
  return value;
}

const extractors = { pdf: extractPdf, docx: extractDocx };

try {
  parentPort.postMessage({ text: await extractors[workerData.fileType](workerData.bytes) });
} catch (error) {
  parentPort.postMessage({ failure: error.name === 'PasswordException' ? 'password' : 'corrupted' });
}
