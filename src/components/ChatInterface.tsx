import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, Loader, FileText, AlertCircle } from 'lucide-react';
import { Document, ConversationMessage } from '../lib/supabase';
import { documentService } from '../lib/documentService';
import { supabase } from '../lib/supabase';
import { queryAIAgent } from '../lib/aiService';

interface ChatInterfaceProps {
  document: Document | null;
  onBack: () => void;
}

export default function ChatInterface({ document, onBack }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initializeConversation = async () => {
      if (!document) return;

      try {
        const { data: user } = await supabase.auth.getUser();
        if (!user.user) return;

        const conversation = await documentService.createConversation(
          user.user.id,
          document.id,
          `Analysis: ${document.filename}`
        );
        setConversationId(conversation.id);
      } catch (error) {
        console.error('Error creating conversation:', error);
      }
    };

    initializeConversation();
  }, [document]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !conversationId || !document) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);
    setError('');

    try {
      await documentService.addMessage(conversationId, 'user', userMessage);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          conversation_id: conversationId,
          role: 'user',
          content: userMessage,
          sources: [],
          created_at: new Date().toISOString(),
        },
      ]);

      const aiResponse = await queryAIAgent(document.id, userMessage);

      const assistantMessage = await documentService.addMessage(
        conversationId,
        'assistant',
        aiResponse.response,
        aiResponse.sources.map((s) => ({
          chunk_id: s.chunk_id,
          page_number: s.page_number,
          excerpt: s.excerpt,
        }))
      );

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('Error sending message:', err);
      setError(err.message || 'Failed to get response. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!document) return null;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-slate-100 rounded-lg transition"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
            <FileText className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">{document.filename}</h2>
            <p className="text-sm text-slate-500">{document.status === 'ready' ? 'Ready for analysis' : 'Processing...'}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 bg-gradient-to-b from-slate-50 to-slate-100">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3 sticky top-0">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-700 text-sm font-medium">Error</p>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError('')}
              className="text-red-400 hover:text-red-600 flex-shrink-0"
            >
              ×
            </button>
          </div>
        )}
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Start Asking Questions</h3>
              <p className="text-slate-600">Ask anything about this document and I'll provide detailed answers with citations.</p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xl px-6 py-3 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-slate-900 border border-slate-200 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  {msg.sources.length > 0 && msg.role === 'assistant' && (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <p className="text-xs font-semibold mb-2">Sources:</p>
                      <div className="space-y-1">
                        {msg.sources.map((source) => (
                          <a
                            key={source.chunk_id}
                            href="#"
                            className="text-xs text-blue-600 hover:underline block"
                          >
                            Page {source.page_number}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white text-slate-900 border border-slate-200 rounded-lg rounded-bl-none shadow-sm px-6 py-3">
                  <Loader className="w-5 h-5 text-blue-600 animate-spin" />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="bg-white border-t border-slate-200 px-6 py-4">
        <form onSubmit={handleSendMessage} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about this document..."
            disabled={loading}
            className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
