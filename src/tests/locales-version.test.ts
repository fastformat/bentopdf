import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { localesVersion } from '../../scripts/lib/locales-version.mjs';

describe('localesVersion', () => {
  let dir: string;
  const write = (text: string) =>
    fs.writeFileSync(path.join(dir, 'pt', 'tools.json'), text);

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'locales-'));
    fs.mkdirSync(path.join(dir, 'pt'));
    write('{"name":"old"}');
  });
  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('stays the same while the texts do not change', () => {
    expect(localesVersion(dir)).toBe(localesVersion(dir));
    expect(localesVersion(dir)).toMatch(/^[0-9a-f]{8}$/);
  });

  it('changes with a text', () => {
    const before = localesVersion(dir);
    write('{"name":"new"}');
    expect(localesVersion(dir)).not.toBe(before);
  });
});
