export interface PDFFile {
  id: string;
  name: string;
  size: number;
  pages: number;
  lastModified: number;
  url: string; // Blob URL
  blob: Blob;
  thumbnail?: string;
}

export interface PDFAction {
  id: string;
  label: string;
  iconName: string;
  description: string;
  color: string;
}

export type ViewMode = 'dashboard' | 'viewer' | 'editor' | 'scanner' | 'converter' | 'settings';
