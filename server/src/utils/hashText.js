import { createHash } from 'node:crypto';

export default function hashText(text) {
  return createHash('sha256').update(text).digest('hex');
}
