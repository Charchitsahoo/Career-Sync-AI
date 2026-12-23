import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Hosts such as Render inject variables directly, so the file is optional.
const envFile = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const read = (name, fallback = '') => (process.env[name] ?? '').trim() || fallback;
// Values still holding a "<placeholder>" from .env.example count as missing.
const isMissing = (value) => !value || value.includes('<');

const nodeEnv = read('NODE_ENV', 'development');
const isProduction = nodeEnv === 'production';
const port = Number(read('PORT', '5000'));
const mongoUri = read('MONGODB_URI');
const jwtSecret = read('JWT_SECRET');
const jwtExpiresIn = read('JWT_EXPIRES_IN', '7d');
const clientOrigins = read('CLIENT_ORIGINS', isProduction ? '' : 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// All problems are listed at once, so they can be fixed in one go. Only names
// and rules are shown, never values.
const problems = [];

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  problems.push('PORT must be a number between 1 and 65535');
}
// A guessable secret would let anyone forge a login.
if (isMissing(jwtSecret) || jwtSecret.length < 32) {
  problems.push('JWT_SECRET must be a random value of at least 32 characters');
}
// A plain number would be read as milliseconds.
if (!/^[1-9]\d*[mhd]$/.test(jwtExpiresIn)) {
  problems.push('JWT_EXPIRES_IN must be a time such as 12h or 7d');
}
for (const origin of clientOrigins) {
  if (!URL.canParse(origin) || new URL(origin).origin !== origin) {
    problems.push('CLIENT_ORIGINS must hold full addresses without a path, such as https://example.com');
    break;
  }
}
// In development the server also starts without these.
if (isProduction) {
  if (isMissing(mongoUri)) problems.push('MONGODB_URI is not set');
  if (clientOrigins.length === 0) problems.push('CLIENT_ORIGINS is not set');
}

if (problems.length > 0) {
  console.error('The server cannot start. Fix these environment variables (see .env.example):');
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

const env = Object.freeze({
  nodeEnv,
  isProduction,
  // Render sets this by itself.
  isRender: read('RENDER') === 'true',
  port,
  mongoUri: isMissing(mongoUri) ? '' : mongoUri,
  jwtSecret,
  jwtExpiresIn,
  // Optional: without a key everything except AI analysis works.
  geminiApiKey: read('GEMINI_API_KEY'),
  geminiModel: read('GEMINI_MODEL', 'gemini-3.5-flash-lite'),
  clientOrigins,
});

export default env;
