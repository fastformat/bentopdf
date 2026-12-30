import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Changes when any text of public/locales changes. It goes in the address of
 * the files, or a browser that kept the old ones would put the old texts over
 * the ones of a new page.
 */
export function localesVersion(dir) {
  const hash = createHash('sha256');
  for (const file of fs.readdirSync(dir, { recursive: true }).sort()) {
    if (!file.endsWith('.json')) continue;
    hash.update(file).update(fs.readFileSync(path.join(dir, file)));
  }
  return hash.digest('hex').slice(0, 8);
}
