import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../..');
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf-8');
const { pages, messages } = JSON.parse(read('i18n/messages/pt.json')) as {
  pages: string[];
  messages: Record<string, string>;
};

/** The texts that a script shows, with {} in the place of each value. */
function shownBy(source: string): string[] {
  const calls = [
    ...source.matchAll(/show(?:Alert|Loader)\(([\s\S]*?)\);/g),
    ...source.matchAll(/new Error\(([\s\S]*?)\);/g),
    ...source.matchAll(/\.(?:textContent|title)\s*=\s*([^;]*);/g),
  ].map((match) => match[1]);
  return calls
    .flatMap((call) => [...call.matchAll(/(['"`])((?:(?!\1)[^\\]|\\.)*)\1/g)])
    .map((match) => match[2].replace(/\$\{[^}]*\}/g, '{}'))
    .filter((text) => /[A-Z][a-z]/.test(text));
}

describe('messages in Portuguese', () => {
  it.each(pages)('%s has no message without translation', (page) => {
    const script = read(`src/pages/${page}.html`).match(
      /\/(src\/js\/logic\/[\w-]+\.ts)/
    )![1];
    const shown = shownBy(read(script));
    expect(shown.length).toBeGreaterThan(3);
    const missing = shown.filter(
      (text) => !(text in messages) && !(`${text}{}` in messages)
    );
    expect(missing).toEqual([]);
  });

  it('keeps the values of each message', () => {
    const count = (text: string) => text.split('{}').length;
    for (const [text, translation] of Object.entries(messages)) {
      expect(count(translation), text).toBe(count(text));
    }
  });
});
