import { useNavigate } from 'react-router-dom';
import { FileText, Zap, BookOpen, Share2, ArrowRight, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useEffect, useState } from 'react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(!!data.session);
    });
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <header className="bg-white border-b border-slate-200">
        <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">PDFReasoner</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="text-slate-600 hover:text-slate-900 font-medium">Features</a>
            <a href="#about" className="text-slate-600 hover:text-slate-900 font-medium">About</a>
            {isLoggedIn ? (
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-900"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            ) : null}
            <button
              onClick={() => navigate('/auth')}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              {isLoggedIn ? 'Dashboard' : 'Sign In'}
            </button>
          </div>
        </nav>
      </header>

      <main>
        <section className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-block mb-6 px-4 py-2 bg-blue-100 rounded-full">
              <span className="text-blue-700 text-sm font-semibold">AI-Powered Document Analysis</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              Understand Your <span className="text-blue-600">Documents</span> with AI
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Upload PDFs and ask intelligent questions. Get accurate answers with direct citations to source documents, powered by advanced AI reasoning.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => navigate('/auth')}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition flex items-center gap-2"
              >
                Get Started <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-3 border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:border-slate-400 transition"
              >
                Learn More
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute top-0 right-0 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
            <div className="absolute -bottom-8 left-20 w-72 h-72 bg-amber-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
            <div className="relative bg-white rounded-2xl shadow-2xl p-8 border border-slate-100">
              <div className="space-y-4">
                <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                <div className="h-3 bg-slate-200 rounded w-full"></div>
                <div className="h-3 bg-slate-200 rounded w-5/6"></div>
              </div>
              <div className="mt-6 pt-6 border-t border-slate-200">
                <div className="flex gap-2 mb-4">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="h-3 bg-blue-100 rounded w-2/3"></div>
                </div>
                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <div className="h-3 bg-amber-100 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="text-4xl font-bold text-slate-900 mb-12 text-center">Powerful Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 border border-slate-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Smart PDF Upload</h3>
              <p className="text-slate-600">Upload any PDF document and our system automatically processes and chunks it for optimal analysis.</p>
            </div>

            <div className="bg-white rounded-xl p-8 border border-slate-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">AI-Powered Q&A</h3>
              <p className="text-slate-600">Ask intelligent questions about your documents and receive accurate, contextual answers instantly.</p>
            </div>

            <div className="bg-white rounded-xl p-8 border border-slate-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                <Share2 className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Source Citations</h3>
              <p className="text-slate-600">Every answer includes citations and links to source documents so you always know where information comes from.</p>
            </div>

            <div className="bg-white rounded-xl p-8 border border-slate-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Multi-Document Support</h3>
              <p className="text-slate-600">Manage multiple documents in organized conversations and ask questions across different PDF files.</p>
            </div>

            <div className="bg-white rounded-xl p-8 border border-slate-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Fast Processing</h3>
              <p className="text-slate-600">Instant PDF analysis and quick response times powered by advanced AI and vector search technology.</p>
            </div>

            <div className="bg-white rounded-xl p-8 border border-slate-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Document History</h3>
              <p className="text-slate-600">Keep all your uploaded documents and conversation history organized in one place for easy reference.</p>
            </div>
          </div>
        </section>

        <section id="about" className="max-w-7xl mx-auto px-6 py-20 bg-gradient-to-r from-blue-50 to-amber-50 rounded-2xl">
          <h2 className="text-4xl font-bold text-slate-900 mb-8 text-center">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: 1, title: 'Upload PDF', desc: 'Select and upload any PDF file' },
              { step: 2, title: 'Process', desc: 'AI breaks down into semantic chunks' },
              { step: 3, title: 'Ask Questions', desc: 'Query the document with natural language' },
              { step: 4, title: 'Get Answers', desc: 'Receive answers with source citations' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {step}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-20 text-center">
          <h2 className="text-4xl font-bold text-slate-900 mb-6">Ready to Transform Your Workflows?</h2>
          <p className="text-xl text-slate-600 mb-8">Start analyzing your documents with AI-powered reasoning today.</p>
          <button
            onClick={() => navigate('/auth')}
            className="px-10 py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition text-lg"
          >
            Get Started Free
          </button>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-300 py-8 mt-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p>&copy; 2024 PDFReasoner. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
