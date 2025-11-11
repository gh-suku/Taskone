import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Document } from '../lib/supabase';
import { LogOut, Upload, Plus, Loader, FileText } from 'lucide-react';
import DocumentUpload from '../components/DocumentUpload';
import ChatInterface from '../components/ChatInterface';
import DocumentList from '../components/DocumentList';

type View = 'list' | 'chat';

export default function AppPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>('list');
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        navigate('/auth');
      } else {
        setUser(data.session.user);
        await fetchDocuments(data.session.user.id);
      }
      setLoading(false);
    };

    checkAuth();
  }, [navigate]);

  const fetchDocuments = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const handleDocumentUploaded = async (document: Document) => {
    setDocuments((prev) => [document, ...prev]);
    setShowUploadModal(false);
    if (user) {
      await fetchDocuments(user.id);
    }
  };

  const handleSelectDocument = (doc: Document) => {
    setSelectedDocument(doc);
    setView('chat');
  };

  const handleBackToList = () => {
    setView('list');
    setSelectedDocument(null);
  };

  if (loading) {
    return (
      <div className="h-screen bg-bg flex items-center justify-center">
        <Loader className="w-8 h-8 text-secondary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen bg-bg flex flex-col">
      <header className="bg-white border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary-500 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-primary-900">PDFReasoner</span>
        </div>
        <div className="flex items-center gap-4">
          {user && <span className="text-primary-700">{user.email}</span>}
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2 text-primary-600 hover:bg-bg rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      {view === 'list' ? (
        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-primary-900">My Documents</h1>
                <p className="text-primary-700 mt-1">Upload and analyze your PDF documents</p>
              </div>
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-secondary-500 text-white rounded-lg font-semibold hover:bg-secondary-600 hover:shadow-lg transition"
              >
                <Plus className="w-5 h-5" />
                Upload Document
              </button>
            </div>

            {showUploadModal && (
              <DocumentUpload
                userId={user.id}
                onClose={() => setShowUploadModal(false)}
                onUploaded={handleDocumentUploaded}
              />
            )}

            {documents.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-border">
                <Upload className="w-16 h-16 text-primary-300 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-primary-900 mb-2">No documents yet</h2>
                <p className="text-primary-700 mb-6">Upload your first PDF to get started</p>
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-secondary-500 text-white rounded-lg font-semibold hover:bg-secondary-600 transition"
                >
                  <Upload className="w-5 h-5" />
                  Upload Document
                </button>
              </div>
            ) : (
              <DocumentList documents={documents} onSelectDocument={handleSelectDocument} />
            )}
          </div>
        </div>
      ) : (
        <ChatInterface
          document={selectedDocument}
          onBack={handleBackToList}
        />
      )}
    </div>
  );
}
