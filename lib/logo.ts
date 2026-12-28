import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function logo() {
  const file = await readFile(join(process.cwd(), 'public', 'logo.png'));
  return `data:image/png;base64,${file.toString('base64')}`;
}
