import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../..');
const pagesDir = path.join(root, 'src/pages');
const pages = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html'));

const parse = (file: string) =>
  new DOMParser().parseFromString(fs.readFileSync(file, 'utf8'), 'text/html');

describe('head of the tool pages', () => {
  it.each(pages)('%s has one description and one title', (page) => {
    const doc = parse(path.join(pagesDir, page));
    expect(doc.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(doc.querySelectorAll('head > title')).toHaveLength(1);
    expect(doc.title.trim()).not.toBe('');
  });

  it('has no title shared by two pages', () => {
    const titles = pages.map((p) => parse(path.join(pagesDir, p)).title.trim());
    const repeated = titles.filter((t, i) => titles.indexOf(t) !== i);
    expect(repeated).toEqual([]);
  });

  // main.ts runs in every page: a title set there replaces the one that search
  // engines should show. Only the page of a disabled tool may do it.
  it('main.ts only sets the title of a disabled tool', () => {
    const main = fs.readFileSync(path.join(root, 'src/js/main.ts'), 'utf8');
    const assignments = main.match(/document\.title\s*=.*/g) || [];
    expect(assignments).toHaveLength(1);
    expect(assignments[0]).toContain('disabledTool.title');
  });
});
