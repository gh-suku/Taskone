export interface PDFChunk {
  content: string;
  page_number: number;
  section_header?: string;
}

export async function parsePDF(file: File): Promise<PDFChunk[]> {
  const arrayBuffer = await file.arrayBuffer();

  try {
    const pdfjsLib = (await import('pdfjs-dist')).default;
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    const chunks: PDFChunk[] = [];
    let currentSectionHeader = '';

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      let pageText = '';

      for (const item of textContent.items) {
        if ('str' in item) {
          pageText += item.str + ' ';
        }
      }

      if (pageText.trim()) {
        const cleanedText = pageText
          .replace(/\s+/g, ' ')
          .trim();

        chunks.push({
          content: cleanedText,
          page_number: pageNum,
          section_header: currentSectionHeader || `Page ${pageNum}`,
        });

        const lines = cleanedText.split('\n');
        const firstLine = lines[0];
        if (firstLine.length < 100 && firstLine.length > 10) {
          currentSectionHeader = firstLine;
        }
      }
    }

    return chunks;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
}

export function chunkContent(text: string, chunkSize: number = 500, overlap: number = 50): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.substring(start, end).trim());
    start = end - overlap;

    if (start >= text.length) break;
  }

  return chunks;
}

export function splitIntoSemanticChunks(
  content: string,
  targetChunkSize: number = 1000
): { chunks: string[]; pageNumbers: number[] } {
  const paragraphs = content.split(/\n\n+/);
  const chunks: string[] = [];
  const pageNumbers: number[] = [];
  let currentChunk = '';
  let currentPageNum = 1;

  for (const paragraph of paragraphs) {
    if ((currentChunk + paragraph).length > targetChunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      pageNumbers.push(currentPageNum);
      currentChunk = paragraph;
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
    }

    const pageMatch = paragraph.match(/page\s+(\d+)/i);
    if (pageMatch) {
      currentPageNum = parseInt(pageMatch[1], 10);
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
    pageNumbers.push(currentPageNum);
  }

  return { chunks, pageNumbers };
}
