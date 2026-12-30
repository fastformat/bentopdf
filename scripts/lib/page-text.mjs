// The texts of a built page that a visitor reads, in the order of the page.
export const ATTRIBUTES = ['alt', 'title', 'placeholder', 'aria-label'];
const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT']);

export const squash = (text) => text.replace(/\s+/g, ' ').trim();
export const hasLetters = (text) => /\p{L}/u.test(text);

/** Calls visit(text, write) for each text; write() keeps the spaces around it. */
export function eachText(document, visit) {
  const walk = (node) => {
    if (node.nodeType === 3) {
      const text = squash(node.data);
      if (hasLetters(text)) {
        visit(text, (value) => {
          const [, before, after] = node.data.match(/^(\s*)[\s\S]*?(\s*)$/);
          node.data = before + value + after;
        });
      }
      return;
    }
    if (node.nodeType !== 1 || SKIP.has(node.tagName)) return;
    // Already in the language of the page.
    if (node.hasAttribute('data-translated')) return;
    for (const name of ATTRIBUTES) {
      const text = squash(node.getAttribute(name) || '');
      if (hasLetters(text)) {
        visit(text, (value) => node.setAttribute(name, value));
      }
    }
    node.childNodes.forEach(walk);
  };
  walk(document.body);
}
