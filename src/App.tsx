import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Camera, 
  Settings, 
  Grid, 
  Plus, 
  Image as ImageIcon, 
  Type as TypeIcon,
  Search, 
  Bell, 
  Archive, 
  Star, 
  Clock, 
  ChevronRight, 
  MoreVertical, 
  Download, 
  Share2, 
  Trash2, 
  Lock, 
  Scissors,
  Check,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PDFFile, ViewMode } from './types';
import { cn } from './lib/utils';
import { createPdfFromImages, createPdfFromText } from './lib/pdfCore';
import { suggestPdfName } from './lib/gemini';
import confetti from 'canvas-confetti';
import PDFViewer from './components/pdf/PDFViewer';

// --- Components ---

const ActionButton = ({ icon: Icon, label, desc, color, primary, onClick }: any) => (
  <button 
    onClick={onClick}
    className={cn(
      "action-card",
      primary ? "primary" : ""
    )}
  >
    <div className="text-2xl mb-1 flex items-center justify-between">
      <Icon className={cn("w-6 h-6", primary ? "text-white" : "text-blue-600")} />
    </div>
    <div className="text-[15px] font-bold text-left leading-tight">{label}</div>
    <div className={cn("text-[11px] text-left leading-tight opacity-80 font-medium", primary ? "text-white" : "text-slate-500")}>
      {desc}
    </div>
  </button>
);

const FileCard = ({ file, onClick, onMore }: { file: PDFFile, onClick: () => void, onMore: () => void }) => (
  <div 
    onClick={onClick}
    className="file-row group"
  >
    <div className="pdf-icon-box">
      PDF
    </div>
    <div className="flex-1 min-w-0">
      <h3 className="text-sm font-semibold text-[#0F172A] truncate">{file.name}</h3>
      <div className="flex items-center gap-2 text-[11px] text-[#64748B] font-medium">
        <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
        <span className="opacity-30">•</span>
        <span>{file.pages} Pages</span>
      </div>
    </div>
    <div className="badge-pro bg-[#EFF6FF] text-[#2563EB] uppercase text-[9px] px-1.5 py-0.5 rounded">
      Ready
    </div>
    <button onClick={(e) => { e.stopPropagation(); onMore(); }} className="p-1 text-slate-300 hover:text-slate-600">
      <MoreVertical className="w-4 h-4" />
    </button>
  </div>
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState<ViewMode>('dashboard');
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFile, setSelectedFile] = useState<PDFFile | null>(null);
  const [isTextModalOpen, setIsTextModalOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Simulate loading some initial files
  useEffect(() => {
    if (files.length === 0) {
      const dummy: PDFFile = {
        id: '1',
        name: 'Quarterly_Results_Q3.pdf',
        size: 2400000,
        pages: 12,
        lastModified: Date.now(),
        url: '',
        blob: new Blob([], { type: 'application/pdf' })
      };
      setFiles([dummy]);
    }
  }, []);

  const handleImageToPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsProcessing(true);
    
    try {
      const urls = Array.from(e.target.files).map(f => URL.createObjectURL(f as File));
      const pdfBlob = await createPdfFromImages(urls);
      const tempId = Math.random().toString(36).substr(2, 9);
      
      const newFile: PDFFile = {
        id: tempId,
        name: "Processing...",
        size: pdfBlob.size,
        pages: urls.length,
        lastModified: Date.now(),
        url: URL.createObjectURL(pdfBlob),
        blob: pdfBlob
      };
      
      setFiles([newFile, ...files]);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2563EB', '#6366F1', '#3B82F6']
      });
      
      const suggestedName = await suggestPdfName("Image set conversion with " + urls.length + " pages");
      setFiles(prev => prev.map(f => f.id === tempId ? { ...f, name: suggestedName + ".pdf" } : f));
      
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTextToPdf = async () => {
    if (!inputText.trim()) return;
    setIsProcessing(true);
    setIsTextModalOpen(false);
    
    try {
      const pdfBlob = await createPdfFromText(inputText);
      const tempId = Math.random().toString(36).substr(2, 9);
      
      const newFile: PDFFile = {
        id: tempId,
        name: "Generating AI Name...",
        size: pdfBlob.size,
        pages: 1,
        lastModified: Date.now(),
        url: URL.createObjectURL(pdfBlob),
        blob: pdfBlob
      };
      
      setFiles([newFile, ...files]);
      
      const suggestedName = await suggestPdfName(inputText);
      setFiles(prev => prev.map(f => f.id === tempId ? { ...f, name: suggestedName + ".pdf" } : f));
      setInputText('');
      
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const navItems = [
    { mode: 'dashboard' as ViewMode, icon: Grid, label: 'Home' },
    { mode: 'files' as ViewMode, icon: Archive, label: 'Files' },
    { mode: 'scanner' as ViewMode, icon: Camera, label: 'Scan' },
    { mode: 'converter' as ViewMode, icon: Scissors, label: 'Tools' },
    { mode: 'settings' as ViewMode, icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="app-container">
      {/* Status Bar Mockup */}
      <div className="h-11 px-6 flex justify-between items-center text-sm font-semibold opacity-60">
        <span>9:41</span>
        <div className="flex gap-1.5 items-center">
          <span>📶</span>
          <span>🔋</span>
        </div>
      </div>

      {/* Header */}
      <header className="px-5 py-3 flex justify-between items-center">
        <h1 className="text-[22px] font-extrabold tracking-tight text-[#0F172A]">AuraPDF</h1>
        <div className="flex items-center gap-2.5">
          <span className="badge-pro">PRO PLAN</span>
          <div className="w-9 h-9 rounded-full bg-linear-to-br from-[#6366F1] to-[#2563EB] border-2 border-white shadow-sm" />
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-5 my-3">
        <div className="bg-white px-4 py-3 rounded-xl flex items-center gap-3 text-sm text-[#64748B] sleek-card">
          <Search className="w-4 h-4 text-[#64748B]" />
          <span>Search documents, OCR text...</span>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto pb-32">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {/* Hero Actions */}
              <div className="px-5 grid grid-cols-2 gap-3 mb-2">
                <ActionButton 
                  icon={Camera} 
                  label="Smart Scan" 
                  desc="Auto edge-detection & OCR"
                  primary
                  onClick={() => setView('scanner')}
                />
                <ActionButton 
                  icon={ImageIcon} 
                  label="Images to PDF" 
                  desc="Bulk convert & arrange"
                  onClick={() => fileInputRef.current?.click()}
                />
              </div>

              {/* Hidden File Input */}
              <input 
                type="file" 
                multiple 
                accept="image/*" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleImageToPdf}
              />

              {/* Quick Tools Scroll */}
              <div className="section-label">
                QUICK TOOLS
                <span>View all</span>
              </div>
              <div className="flex gap-3 px-5 mb-6 overflow-hidden">
                 {[
                   { icon: TypeIcon, label: 'Text' },
                   { icon: Lock, label: 'Protect' },
                   { icon: Archive, label: 'Compress' },
                   { icon: Share2, label: 'Merge' }
                 ].map((tool, i) => (
                   <div 
                    key={i} 
                    onClick={() => tool.label === 'Text' && setIsTextModalOpen(true)}
                    className="bg-white p-3 rounded-xl flex-1 text-center sleek-card cursor-pointer active:scale-95 transition-transform"
                   >
                     <tool.icon className="w-5 h-5 mx-auto mb-1 text-slate-700" />
                     <div className="text-[11px] font-bold text-slate-900">{tool.label}</div>
                   </div>
                 ))}
              </div>

              {/* Recent Files */}
              <div className="section-label">
                RECENT FILES
                <span>Recent</span>
              </div>
              
              <div className="px-5 space-y-2.5">
                {files.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase())).map((file: PDFFile) => (
                  <motion.div 
                    key={file.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <FileCard 
                      file={file} 
                      onClick={() => setSelectedFile(file)}
                      onMore={() => {}}
                    />
                  </motion.div>
                ))}
                {files.length === 0 && (
                  <div className="py-12 flex flex-col items-center justify-center text-slate-300">
                    <Archive className="w-12 h-12 mb-2 opacity-20" />
                    <p className="text-xs font-medium uppercase tracking-widest">No documents found</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'scanner' && (
            <motion.div 
              key="scanner"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="px-5 py-4"
            >
              <div className="bg-[#0F172A] rounded-[32px] overflow-hidden aspect-[3/4] flex flex-col items-center justify-center text-white relative">
                 <div className="absolute top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-widest text-[#2563EB]">AI Scanner Active</div>
                 <Camera className="w-12 h-12 mb-6" />
                 <h3 className="text-lg font-bold">Smart System</h3>
                 <p className="text-xs opacity-50 max-w-[200px] text-center mt-2">Position card or document inside the frame for auto-detection</p>
                 <button className="mt-10 bg-[#2563EB] px-10 py-4 rounded-2xl text-sm font-bold shadow-xl shadow-blue-500/20 active:scale-95 transition-transform">
                   Start Scan
                 </button>
              </div>
            </motion.div>
          )}

          {view === 'converter' && (
            <motion.div 
              key="tools"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="px-5 py-4"
            >
              <h2 className="text-2xl font-black text-[#0F172A] tracking-tight mb-4">Aura Tools</h2>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: ImageIcon, label: 'OCR Extract', desc: 'Scan text from images', color: 'bg-indigo-500' },
                  { icon: Share2, label: 'Merge PDF', desc: 'Combine multiple files', color: 'bg-emerald-500' },
                  { icon: Download, label: 'Export Word', desc: 'PDF to Editable Doc', color: 'bg-blue-500' },
                  { icon: Trash2, label: 'Remove Pages', desc: 'Edit PDF structure', color: 'bg-rose-500' },
                  { icon: Star, label: 'Watermark', desc: 'Add branding layers', color: 'bg-amber-500' },
                  { icon: Lock, label: 'Unlock PDF', desc: 'Remove passwords', color: 'bg-purple-500' },
                ].map((tool, i) => (
                  <button key={i} className="bg-white p-5 rounded-[24px] sleek-card text-left active:scale-[0.98] transition-all group">
                    <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center mb-3 text-white shadow-sm", tool.color)}>
                      <tool.icon className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-[#0F172A] leading-tight">{tool.label}</h4>
                    <p className="text-[10px] text-[#64748B] mt-1 font-medium leading-tight">{tool.desc}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'settings' && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="px-5 py-4 space-y-6"
            >
              <div className="bg-white p-6 rounded-[32px] sleek-card flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-linear-to-br from-[#6366F1] to-[#2563EB] mb-3" />
                <h3 className="text-lg font-bold text-[#0F172A]">Vaskar Sarma</h3>
                <p className="text-xs text-[#64748B] font-medium">Enterprise Architect</p>
                <div className="mt-4 flex gap-2">
                   <span className="badge-pro">Business</span>
                   <span className="bg-emerald-100 text-emerald-600 px-2 py-1 rounded-lg text-[10px] font-extrabold uppercase">Active</span>
                </div>
              </div>

              <div className="bg-white rounded-[32px] sleek-card overflow-hidden">
                {[
                  { icon: Lock, label: 'Security & App Lock' },
                  { icon: Bell, label: 'Notifications' },
                  { icon: Archive, label: 'Drive Storage' },
                ].map((item, i) => (
                  <button key={i} className="w-full flex items-center gap-4 p-5 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                    <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <h4 className="flex-1 text-sm font-bold text-left text-[#0F172A]">{item.label}</h4>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Tab Bar Integration */}
      <nav className="tab-bar">
        {navItems.slice(0, 2).map((item) => (
          <button
            key={item.mode}
            onClick={() => setView(item.mode)}
            className={cn("tab-item", view === item.mode ? "active" : "")}
          >
            <item.icon className={cn("w-5 h-5", view === item.mode ? "scale-110" : "")} />
            <span>{item.label}</span>
          </button>
        ))}
        
        <button onClick={() => setView('scanner')} className="scan-fab">
          <Plus className="w-8 h-8" />
        </button>

        {navItems.slice(3).map((item) => (
          <button
            key={item.mode}
            onClick={() => setView(item.mode)}
            className={cn("tab-item", view === item.mode ? "active" : "")}
          >
            <item.icon className={cn("w-5 h-5", view === item.mode ? "scale-110" : "")} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Bottom Home Indicator */}
      <div className="w-[134px] h-[5px] bg-[#1E293B] rounded-full absolute bottom-2 left-1/2 -translate-x-1/2 hidden md:block" />

      {/* PDF Viewer */}
      {selectedFile && selectedFile.url && (
        <PDFViewer 
          fileUrl={selectedFile.url} 
          onClose={() => setSelectedFile(null)} 
        />
      )}

      {/* Text Modal */}
      <AnimatePresence>
        {isTextModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F172A]/60 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-md bg-white rounded-[32px] p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-[#0F172A]">Quick Content</h3>
                <button onClick={() => setIsTextModalOpen(false)} className="p-2 text-slate-400">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <textarea 
                className="w-full h-48 bg-slate-50 rounded-2xl p-5 text-sm outline-none focus:ring-2 focus:ring-blue-100 transition-all font-medium text-slate-700 resize-none border-none mb-6"
                placeholder="What should this document contain?"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button 
                onClick={handleTextToPdf}
                disabled={!inputText.trim()}
                className="w-full py-4 bg-[#2563EB] text-white rounded-2xl font-bold text-sm shadow-xl shadow-blue-500/10 active:scale-95 transition-all"
              >
                Generate Draft
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Processing Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0F172A]/90 backdrop-blur-lg text-white">
          <div className="w-16 h-16 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin mb-6" />
          <h2 className="text-2xl font-extrabold mb-2 tracking-tight">System Thinking...</h2>
          <p className="text-blue-400 font-bold uppercase tracking-widest text-[10px]">Aura Intelligence Processing</p>
        </div>
      )}
    </div>
  );
}
