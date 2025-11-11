import { Document } from '../lib/supabase';
import { FileText, Calendar, HardDrive } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface DocumentListProps {
  documents: Document[];
  onSelectDocument: (doc: Document) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export default function DocumentList({ documents, onSelectDocument }: DocumentListProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {documents.map((doc) => (
        <div
          key={doc.id}
          onClick={() => onSelectDocument(doc)}
          className="bg-white rounded-xl p-6 border border-slate-200 hover:border-blue-300 hover:shadow-lg cursor-pointer transition group"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center group-hover:from-blue-200 transition">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                doc.status === 'ready'
                  ? 'bg-green-100 text-green-700'
                  : doc.status === 'processing'
                  ? 'bg-yellow-100 text-yellow-700'
                  : doc.status === 'failed'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-blue-100 text-blue-700'
              }`}
            >
              {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
            </span>
          </div>

          <h3 className="font-semibold text-slate-900 mb-2 truncate">{doc.filename}</h3>

          <div className="space-y-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{formatDistanceToNow(new Date(doc.created_at), { addSuffix: true })}</span>
            </div>
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-slate-400" />
              <span>{formatFileSize(doc.file_size)}</span>
            </div>
          </div>

          {doc.status === 'ready' && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500">Click to start analyzing</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
