/**
 * FastSiteControl (popups and surveys) script tag, shared by the Vite HTML
 * transform and the CSP generator so both allow and load the same origin.
 *
 * Which popups show on which page is decided in the FastSiteControl panel.
 */
export const FSC_ORIGIN = 'https://fsc.fastformat.co';

export function fscHeadSnippet(key) {
  return `\n    <script async src="${FSC_ORIGIN}/s/${key}.js"></script>\n`;
}
