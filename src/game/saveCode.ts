import { restoreRun, verifyRun } from './restoreRun';
import type { Run } from './run';

const PREFIX = 'TRENCH1.';

const pipe = async (data: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer());

function toBase64(bytes: Uint8Array): string {
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text);
}

/** Packs a run into text the player can paste into another browser. */
export async function toSaveCode(run: Run): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(run));
  return PREFIX + toBase64(await pipe(bytes, new CompressionStream('deflate-raw')));
}

/** Reads a save code. Returns null if it's damaged or isn't one. */
export async function fromSaveCode(code: string): Promise<Run | null> {
  const text = code.replace(/\s/g, '');
  if (!text.startsWith(PREFIX)) return null;
  try {
    const packed = Uint8Array.from(atob(text.slice(PREFIX.length)), c => c.charCodeAt(0));
    const run = restoreRun(JSON.parse(new TextDecoder().decode(await pipe(packed, new DecompressionStream('deflate-raw')))));
    return run && verifyRun(run);
  } catch {
    return null;
  }
}
