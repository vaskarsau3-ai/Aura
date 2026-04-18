import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download, X } from 'lucide-react';
import { motion } from 'motion/react';

// Setup worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface PDFViewerProps {
  fileUrl: string;
  onClose: () => void;
}

export default function PDFViewer({ fileUrl, onClose }: PDFViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pdf, setPdf] = useState<any>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPdf = async () => {
      try {
        setLoading(true);
        const loadingTask = pdfjsLib.getDocument(fileUrl);
        const pdfDoc = await loadingTask.promise;
        setPdf(pdfDoc);
        setNumPages(pdfDoc.numPages);
        renderPage(1, pdfDoc, scale);
      } catch (error) {
        console.error('Error loading PDF:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPdf();
  }, [fileUrl]);

  const renderPage = async (pageNo: number, pdfDoc = pdf, currentScale = scale) => {
    if (!pdfDoc || !canvasRef.current) return;
    
    const page = await pdfDoc.getPage(pageNo);
    const viewport = page.getViewport({ scale: currentScale });
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };
    
    await page.render(renderContext).promise;
  };

  useEffect(() => {
    if (pdf) {
      renderPage(pageNumber, pdf, scale);
    }
  }, [pageNumber, scale]);

  const changePage = (offset: number) => {
    setPageNumber(prev => Math.min(Math.max(prev + offset, 1), numPages));
  };

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900 flex flex-col">
      {/* Viewer Header */}
      <header className="p-4 glass flex items-center justify-between text-white border-b border-white/10">
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
          <X className="w-6 h-6" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold uppercase tracking-widest opacity-60">Viewing</span>
          <span className="text-sm font-medium">Page {pageNumber} of {numPages}</span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => setScale(s => Math.min(s + 0.25, 3))} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
            <ZoomIn className="w-5 h-5" />
          </button>
          <button onClick={() => setScale(s => Math.max(s - 0.25, 0.5))} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
            <ZoomOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Viewer Canvas Area */}
      <main className="flex-1 overflow-auto p-4 flex justify-center bg-slate-900/50">
        {loading && (
          <div className="flex items-center justify-center h-full text-white/50 text-sm font-medium uppercase tracking-widest">
            Scaling Document...
          </div>
        )}
        <canvas ref={canvasRef} className="rounded-lg shadow-2xl max-w-full h-auto" />
      </main>

      {/* Viewer Controls */}
      <footer className="p-6 flex items-center justify-center gap-6">
        <button 
          disabled={pageNumber <= 1}
          onClick={() => changePage(-1)}
          className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white disabled:opacity-20 active:scale-95 transition-all"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
        
        <div className="bg-indigo-600 px-8 py-4 rounded-3xl flex items-center gap-4 shadow-xl shadow-indigo-900/40">
           <Download className="w-5 h-5 text-white" />
           <span className="text-sm font-bold text-white uppercase tracking-widest">Download Copy</span>
        </div>

        <button 
          disabled={pageNumber >= numPages}
          onClick={() => changePage(1)}
          className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white disabled:opacity-20 active:scale-95 transition-all"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </footer>
    </div>
  );
}
