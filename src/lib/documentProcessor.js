import * as pdfjsLib from 'pdfjs-dist';
import { createWorker } from 'tesseract.js';

// Setup PDF.js worker using unpkg CDN matching version
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '3.11.174'}/pdf.worker.min.js`;

/**
 * Extract text from digital PDF using PDF.js
 */
export async function extractTextFromPdf(file, onProgress = () => {}) {
  try {
    onProgress({ status: 'Loading PDF file...', progress: 10 });
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdfDoc = await loadingTask.promise;
    
    const numPages = pdfDoc.numPages;
    let fullText = '';
    
    for (let i = 1; i <= numPages; i++) {
      onProgress({ 
        status: `Extracting text from page ${i} of ${numPages}...`, 
        progress: Math.round(10 + (i / numPages) * 70) 
      });
      
      const page = await pdfDoc.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      
      if (pageText.trim().length > 0) {
        fullText += `--- Page ${i} ---\n` + pageText + '\n\n';
      }
    }

    // If PDF is scanned (little or no digital text extracted), fall back to OCR on the first page canvas
    if (fullText.trim().length < 50 && numPages > 0) {
      onProgress({ status: 'Scanned document detected. Initiating OCR vision processing...', progress: 50 });
      const firstPage = await pdfDoc.getPage(1);
      const viewport = firstPage.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await firstPage.render({ canvasContext: ctx, viewport }).promise;
      const imageUrl = canvas.toDataURL('image/png');
      
      const ocrResult = await extractTextFromImage(imageUrl, onProgress);
      return ocrResult;
    }

    onProgress({ status: 'Extraction complete', progress: 100 });
    return fullText.trim();
  } catch (error) {
    console.error('PDF extraction error:', error);
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}

/**
 * Extract text from Image using Tesseract.js OCR
 */
export async function extractTextFromImage(imageSource, onProgress = () => {}) {
  let worker = null;
  try {
    onProgress({ status: 'Initializing Tesseract OCR engine...', progress: 20 });
    
    worker = await createWorker('eng');
    
    onProgress({ status: 'Recognizing text & medical abbreviations...', progress: 50 });
    
    const ret = await worker.recognize(imageSource);
    onProgress({ status: 'OCR complete', progress: 100 });
    
    await worker.terminate();
    return ret.data.text.trim();
  } catch (error) {
    console.error('OCR extraction error:', error);
    if (worker) {
      try { await worker.terminate(); } catch (e) {}
    }
    throw new Error(`OCR processing failed: ${error.message}`);
  }
}

/**
 * Unified file processor
 */
export async function processDocumentFile(file, onProgress = () => {}) {
  if (!file) throw new Error('No file selected');

  const fileType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
    return await extractTextFromPdf(file, onProgress);
  } else if (
    fileType.startsWith('image/') || 
    fileName.endsWith('.jpg') || 
    fileName.endsWith('.jpeg') || 
    fileName.endsWith('.png')
  ) {
    return await extractTextFromImage(file, onProgress);
  } else {
    throw new Error('Unsupported file format. Please upload PDF, JPG, JPEG, or PNG.');
  }
}

/**
 * Text validation before sending to AI
 */
export function validateExtractedText(text) {
  if (!text || typeof text !== 'string') {
    return { valid: false, reason: 'No text extracted. Document may be empty or unreadable.' };
  }
  const clean = text.trim();
  if (clean.length < 20) {
    return { valid: false, reason: 'Insufficient text found in document. Please ensure the document is clear and legible.' };
  }
  return { valid: true, text: clean };
}
