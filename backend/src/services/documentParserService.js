const fs = require('fs');
const path = require('path');
const mammoth = require('mammoth');
const pdfParse = require('pdf-parse/lib/pdf-parse.js');
const AppError = require('../utils/AppError');

async function extractPdfWithPages(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const pages = [];

  const options = {
    pagerender: async (pageData) => {
      const textContent = await pageData.getTextContent();
      const strings = textContent.items.map((item) => item.str);
      const pageText = strings.join(' ').replace(/\s+/g, ' ').trim();
      pages.push(pageText);
      return pageText;
    },
  };

  const data = await pdfParse(dataBuffer, options);
  if (pages.length === 0 && data.text) {
    pages.push(data.text);
  }
  return {
    pages: pages.map((text, idx) => ({ pageNumber: idx + 1, text })),
    pageCount: data.numpages || pages.length || 1,
  };
}

async function extractDocx(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  const text = (result.value || '').trim();
  return {
    pages: [{ pageNumber: 1, text }],
    pageCount: 1,
  };
}

async function extractPlainText(filePath) {
  const text = fs.readFileSync(filePath, 'utf8').trim();
  return {
    pages: [{ pageNumber: 1, text }],
    pageCount: 1,
  };
}

async function extractTextFromFile(filePath, originalName = '') {
  const ext = path.extname(originalName || filePath).toLowerCase();

  let extracted;
  if (ext === '.pdf') {
    extracted = await extractPdfWithPages(filePath);
  } else if (ext === '.docx') {
    extracted = await extractDocx(filePath);
  } else if (ext === '.txt' || ext === '.md') {
    extracted = await extractPlainText(filePath);
  } else {
    throw new AppError(`Unsupported document format '${ext}' for AI text extraction.`, 400);
  }

  const combinedLength = extracted.pages.reduce((sum, p) => sum + p.text.trim().length, 0);
  if (combinedLength === 0) {
    throw new AppError('Could not extract readable text from the uploaded document.', 400);
  }

  return extracted;
}

function detectSectionTitle(text, fallback = 'General') {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines.slice(0, 5)) {
    if (line.startsWith('#')) {
      return line.replace(/^#+\s*/, '').slice(0, 100);
    }
    if (line.length >= 4 && line.length <= 70 && /^[A-Z0-9][A-Za-z0-9\s\-:&/]+$/.test(line)) {
      return line;
    }
  }
  return fallback;
}

function chunkExtractedPages(pages, { chunkSize = 800, overlap = 150 } = {}) {
  const chunks = [];
  let currentSection = 'General';
  let chunkIndex = 0;

  for (const page of pages) {
    const cleanText = page.text.replace(/\r\n/g, '\n').trim();
    if (!cleanText) continue;

    let start = 0;
    while (start < cleanText.length) {
      let end = Math.min(start + chunkSize, cleanText.length);
      if (end < cleanText.length) {
        const lastBoundary = Math.max(
          cleanText.lastIndexOf('\n', end),
          cleanText.lastIndexOf('. ', end),
          cleanText.lastIndexOf(' ', end)
        );
        if (lastBoundary > start + chunkSize * 0.4) {
          end = lastBoundary + 1;
        }
      }

      const slice = cleanText.slice(start, end).trim();
      if (slice.length > 0) {
        currentSection = detectSectionTitle(slice, currentSection);
        chunks.push({
          chunkIndex,
          pageNumber: page.pageNumber,
          sectionTitle: currentSection,
          text: slice,
        });
        chunkIndex += 1;
      }

      if (end >= cleanText.length) break;
      start = Math.max(end - overlap, start + 1);
    }
  }

  return chunks;
}

module.exports = {
  extractTextFromFile,
  chunkExtractedPages,
};

