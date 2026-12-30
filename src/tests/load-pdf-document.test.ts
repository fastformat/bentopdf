import { describe, expect, it, vi } from 'vitest';
import { PDFDocument, PDFName } from 'pdf-lib';

vi.mock('../js/utils/helpers.js', () => ({
  initializeQpdf: () => Promise.reject(new Error('no qpdf in the test')),
}));

import { loadPdfDocument } from '../js/utils/load-pdf-document';

describe('loadPdfDocument', () => {
  it('lets a page with no contents be embedded', async () => {
    const source = await PDFDocument.create();
    source.addPage().node.delete(PDFName.of('Contents'));
    const loaded = await loadPdfDocument(await source.save());

    const target = await PDFDocument.create();
    const embedded = await target.embedPage(loaded.getPage(0));
    target.addPage().drawPage(embedded);

    expect((await target.save()).length).toBeGreaterThan(0);
  });
});
