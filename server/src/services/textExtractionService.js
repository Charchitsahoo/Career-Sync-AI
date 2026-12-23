import { Worker } from 'node:worker_threads';
import ApiError from '../utils/ApiError.js';

const WORKER_URL = new URL('../workers/extractText.worker.js', import.meta.url);
const TIMEOUT_MS = 20_000;
const MAX_WORKER_MEMORY_MB = 256;
const MIN_VISIBLE_CHARACTERS = 30;
const MAX_CHARACTERS = 100_000;

const MESSAGES = {
  password: 'This file is password-protected. Remove the password and upload it again.',
  corrupted: 'This file is corrupted or could not be read. Export it again and retry.',
  tooComplex: 'This file is too complex to process. Try a simpler version of your resume.',
  noText: 'No readable text was found. Scanned or image-only resumes are not supported.',
  tooLong: 'This document is too long to be a resume.',
};

// Parsing runs in a worker so a hostile file cannot freeze or crash the API.
function runWorker(bytes, fileType) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_URL, {
      workerData: { bytes, fileType },
      resourceLimits: { maxOldGenerationSizeMb: MAX_WORKER_MEMORY_MB },
    });

    const finish = (settle, value) => {
      clearTimeout(timer);
      worker.terminate();
      settle(value);
    };
    const timer = setTimeout(() => finish(resolve, { failure: 'tooComplex' }), TIMEOUT_MS);

    worker.once('message', (result) => finish(resolve, result));
    worker.once('error', (error) =>
      error.code === 'ERR_WORKER_OUT_OF_MEMORY'
        ? finish(resolve, { failure: 'tooComplex' })
        : finish(reject, error),
    );
    // Has no effect if a result has already arrived.
    worker.once('exit', () => finish(reject, new Error('Text extraction stopped unexpectedly')));
  });
}

// One file at a time keeps memory use within a small server's limits. Waiting
// files are held in memory too, so there is a limit on those as well.
const MAX_WAITING = 10;
let queue = Promise.resolve();
let waiting = 0;

function runInTurn(task) {
  if (waiting >= MAX_WAITING) {
    throw new ApiError(503, 'Many resumes are being processed right now. Please try again in a minute.');
  }
  waiting += 1;
  const result = queue.then(task).finally(() => {
    waiting -= 1;
  });
  queue = result.catch(() => {});
  return result;
}

function tidy(text) {
  return text
    .replaceAll('\0', '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractResumeText(buffer, fileType) {
  const result = await runInTurn(() => runWorker(new Uint8Array(buffer), fileType));
  if (result.failure) throw new ApiError(422, MESSAGES[result.failure]);

  const text = tidy(result.text);
  if (text.replace(/\s/g, '').length < MIN_VISIBLE_CHARACTERS) {
    throw new ApiError(422, MESSAGES.noText);
  }
  if (text.length > MAX_CHARACTERS) throw new ApiError(422, MESSAGES.tooLong);
  return text;
}
