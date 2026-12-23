import { inflateRawSync } from 'node:zlib';

const END_OF_DIRECTORY = Buffer.from('PK\x05\x06', 'latin1');
const DIRECTORY_ENTRY = 0x02014b50;
const DEFLATED = 8;

// A DOCX is a zip, and a tiny zip can expand to gigabytes. Unpack each entry
// against a shared budget, because the sizes declared in the file can lie.
// Throws if the zip is malformed or exceeds the budget.
export default function assertSafeZip(buffer, maxTotalBytes) {
  const end = buffer.lastIndexOf(END_OF_DIRECTORY);
  if (end === -1) throw new Error('Not a zip file');

  const entryCount = buffer.readUInt16LE(end + 10);
  let position = buffer.readUInt32LE(end + 16);
  let remaining = maxTotalBytes;

  for (let index = 0; index < entryCount; index += 1) {
    if (buffer.readUInt32LE(position) !== DIRECTORY_ENTRY) throw new Error('Bad zip directory');

    const method = buffer.readUInt16LE(position + 10);
    const compressedSize = buffer.readUInt32LE(position + 20);
    const header = buffer.readUInt32LE(position + 42);
    const start = header + 30 + buffer.readUInt16LE(header + 26) + buffer.readUInt16LE(header + 28);
    const data = buffer.subarray(start, start + compressedSize);

    // zlib throws as soon as the output would pass maxOutputLength.
    remaining -=
      method === DEFLATED && data.length > 0
        ? inflateRawSync(data, { maxOutputLength: Math.max(remaining, 1) }).length
        : data.length;
    if (remaining < 0) throw new Error('Zip expands beyond the limit');

    position +=
      46 +
      buffer.readUInt16LE(position + 28) +
      buffer.readUInt16LE(position + 30) +
      buffer.readUInt16LE(position + 32);
  }
}
