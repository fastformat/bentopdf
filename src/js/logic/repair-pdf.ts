import { showLoader, hideLoader, showAlert } from '../ui.js';
import {
  downloadFile,
  initializeQpdf,
  readFileAsArrayBuffer,
} from '../utils/helpers.js';
import { state } from '../state.js';
import JSZip from 'jszip';
import { isPyMuPDFAvailable, loadPyMuPDF } from '../utils/pymupdf-loader.js';
import { deduplicateFileName } from '../utils/deduplicate-filename.js';
import { batchDecryptIfNeeded } from '../utils/password-prompt.js';
import type { QpdfInstanceExtended } from '@/types';

/** The build of qpdf for the browser stops at damage that MuPDF recovers from. */
async function repairWithPyMuPDF(file: File): Promise<Uint8Array | null> {
  if (!isPyMuPDFAvailable()) return null;
  try {
    const pymupdf = await loadPyMuPDF();
    const document = await pymupdf.open(
      new Blob([await file.arrayBuffer()], { type: 'application/pdf' })
    );
    try {
      return document.pageCount > 0 ? Uint8Array.from(document.save()) : null;
    } finally {
      document.close();
    }
  } catch (error) {
    console.warn(`PyMuPDF could not repair ${file.name}:`, error);
    return null;
  }
}

export async function repairPdfFile(file: File): Promise<Uint8Array | null> {
  const inputPath = '/input.pdf';
  const outputPath = '/repaired_form.pdf';
  let qpdf: QpdfInstanceExtended;

  try {
    qpdf = await initializeQpdf();
    const fileBuffer = await readFileAsArrayBuffer(file);
    const uint8Array = new Uint8Array(fileBuffer as ArrayBuffer);

    qpdf.FS.writeFile(inputPath, uint8Array);

    const args = [inputPath, '--decrypt', outputPath];

    try {
      qpdf.callMain(args);
    } catch (e) {
      console.warn(`QPDF execution warning for ${file.name}:`, e);
    }

    let repairedData: Uint8Array | null = null;
    try {
      repairedData = qpdf.FS.readFile(outputPath, { encoding: 'binary' });
    } catch (e) {
      console.warn(`Failed to read output for ${file.name}:`, e);
    }

    try {
      try {
        qpdf.FS.unlink(inputPath);
      } catch (e) {
        console.warn(e);
      }
      try {
        qpdf.FS.unlink(outputPath);
      } catch (e) {
        console.warn(e);
      }
    } catch (cleanupError) {
      console.warn('Cleanup error:', cleanupError);
    }

    return repairedData;
  } catch (error) {
    console.error(`Error repairing ${file.name}:`, error);
    return null;
  }
}

export async function repairPdf() {
  if (state.files.length === 0) {
    showAlert('No Files', 'Please select one or more PDF files.');
    return;
  }

  const successfulRepairs: { name: string; data: Uint8Array }[] = [];
  const failedRepairs: string[] = [];

  try {
    const decryptedFiles = await batchDecryptIfNeeded(state.files);
    showLoader('Initializing repair engine...');
    state.files = decryptedFiles;

    for (let i = 0; i < state.files.length; i++) {
      const file = state.files[i];
      showLoader(`Repairing ${file.name} (${i + 1}/${state.files.length})...`);

      let repairedData = await repairPdfFile(file);
      if (!repairedData || repairedData.length === 0) {
        // initializeQpdf() hides the loader.
        showLoader(
          `Repairing ${file.name} (${i + 1}/${state.files.length})...`
        );
        repairedData = await repairWithPyMuPDF(file);
      }

      if (repairedData && repairedData.length > 0) {
        successfulRepairs.push({
          name: `repaired-${file.name}`,
          data: repairedData,
        });
      } else {
        failedRepairs.push(file.name);
      }
    }

    hideLoader();

    if (successfulRepairs.length === 0) {
      showAlert(
        'Repair Failed',
        'Unable to repair any of the uploaded PDF files.'
      );
      return;
    }

    if (failedRepairs.length > 0) {
      const failedList = failedRepairs.join(', ');
      showAlert(
        'Partial Success',
        `Repaired ${successfulRepairs.length} file(s). Failed to repair: ${failedList}`
      );
    }

    if (successfulRepairs.length === 1) {
      const file = successfulRepairs[0];
      const blob = new Blob([new Uint8Array(file.data)], {
        type: 'application/pdf',
      });
      downloadFile(blob, file.name);
    } else {
      showLoader('Creating ZIP archive...');
      const zip = new JSZip();
      const usedNames = new Set<string>();
      successfulRepairs.forEach((file) => {
        const zipEntryName = deduplicateFileName(file.name, usedNames);
        zip.file(zipEntryName, file.data);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      downloadFile(zipBlob, 'repaired_pdfs.zip');
      hideLoader();
    }

    if (failedRepairs.length === 0) {
      showAlert('Success', 'All files repaired successfully!');
    }
  } catch (error: unknown) {
    console.error('Critical error during repair:', error);
    hideLoader();
    showAlert(
      'Error',
      'An unexpected error occurred during the repair process.'
    );
  }
}
