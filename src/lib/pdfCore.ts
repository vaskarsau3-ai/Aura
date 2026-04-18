import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { jsPDF } from 'jspdf';

export async function createPdfFromImages(imageUrls: string[]): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();
  
  for (const url of imageUrls) {
    const imageBytes = await fetch(url).then((res) => res.arrayBuffer());
    let image;
    
    if (url.toLowerCase().endsWith('.png')) {
      image = await pdfDoc.embedPng(imageBytes);
    } else {
      image = await pdfDoc.embedJpg(imageBytes);
    }
    
    const page = pdfDoc.addPage([image.width, image.height]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    });
  }
  
  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

export async function createPdfFromText(text: string): Promise<Blob> {
  const doc = new jsPDF();
  const splitText = doc.splitTextToSize(text, 180);
  doc.text(splitText, 10, 10);
  return doc.output('blob');
}

export async function mergePdfs(pdfBlobs: Blob[]): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();
  
  for (const blob of pdfBlobs) {
    const pdfBytes = await blob.arrayBuffer();
    const pdf = await PDFDocument.load(pdfBytes);
    const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }
  
  const pdfBytes = await mergedPdf.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

export async function addWatermark(pdfBlob: Blob, text: string): Promise<Blob> {
  const pdfBytes = await pdfBlob.arrayBuffer();
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  
  const pages = pdfDoc.getPages();
  for (const page of pages) {
    const { width, height } = page.getSize();
    page.drawText(text, {
      x: width / 2 - 50,
      y: height / 2,
      size: 50,
      font: helveticaFont,
      color: rgb(0.5, 0.5, 0.5),
      opacity: 0.3,
      rotate: { angle: 45, type: 'degrees' as any },
    });
  }
  
  const savedPdfBytes = await pdfDoc.save();
  return new Blob([savedPdfBytes], { type: 'application/pdf' });
}

export async function extractPages(pdfBlob: Blob, pageIndices: number[]): Promise<Blob> {
  const pdfBytes = await pdfBlob.arrayBuffer();
  const srcDoc = await PDFDocument.load(pdfBytes);
  const pdfDoc = await PDFDocument.create();
  
  const copiedPages = await pdfDoc.copyPages(srcDoc, pageIndices);
  copiedPages.forEach((page) => pdfDoc.addPage(page));
  
  const savedPdfBytes = await pdfDoc.save();
  return new Blob([savedPdfBytes], { type: 'application/pdf' });
}
