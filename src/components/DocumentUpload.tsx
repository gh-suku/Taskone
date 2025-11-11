import { useState } from 'react';
import { Upload, X, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { supabase, Document } from '../lib/supabase';
import { documentService } from '../lib/documentService';
import { parsePDF } from '../lib/pdfParser';

interface DocumentUploadProps {
  userId: string;
  onClose: () => void;
  onUploaded: (document: Document) => void;
}

export default function DocumentUpload({ userId, onClose, onUploaded }: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        setError('Please select a valid PDF file');
        return;
      }
      if (selectedFile.size > 50 * 1024 * 1024) {
        setError('File size must be less than 50MB');
        return;
      }
      setFile(selectedFile);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setError('');

    let document: Document | null = null;

    try {
      setProgress(10);

      document = await documentService.uploadDocument(file.name, file.size, userId);
      setProgress(30);

      const chunks = await parsePDF(file);
      setProgress(60);

      const chunkData = chunks.map((chunk, index) => ({
        document_id: document!.id,
        chunk_index: index,
        content: chunk.content,
        page_number: chunk.page_number,
        section_header: chunk.section_header,
      }));

      await documentService.addChunks(document.id, chunkData);
      setProgress(90);

      await documentService.updateDocumentStatus(document.id, 'ready');
      setProgress(100);

      setSuccess(true);
      setTimeout(() => {
        onUploaded(document!);
        setFile(null);
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error('Upload error:', err);
      if (document) {
        await documentService.updateDocumentStatus(document.id, 'failed').catch(console.error);
      }
      setError(err.message || 'Failed to upload document');
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900">Upload Document</h2>
          <button
            onClick={onClose}
            disabled={uploading}
            className="text-slate-500 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p className="text-green-700 text-sm">Document uploaded successfully!</p>
            </div>
          )}

          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition ${
              file
                ? 'border-blue-300 bg-blue-50'
                : 'border-slate-300 hover:border-slate-400'
            }`}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              disabled={uploading}
              className="hidden"
              id="pdf-input"
            />
            <label htmlFor="pdf-input" className="cursor-pointer block">
              <Upload className="w-12 h-12 text-slate-400 mx-auto mb-2" />
              <p className="font-semibold text-slate-900">
                {file ? file.name : 'Choose PDF or drag and drop'}
              </p>
              <p className="text-sm text-slate-600 mt-1">Max file size: 50MB</p>
            </label>
          </div>

          {uploading && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-slate-900">Processing document...</p>
                <p className="text-sm text-slate-600">{progress}%</p>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-blue-700 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={uploading}
              className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={!file || uploading || success}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {uploading && <Loader className="w-4 h-4 animate-spin" />}
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
