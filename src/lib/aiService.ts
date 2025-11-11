import { supabase, DocumentChunk } from './supabase';
import { documentService } from './documentService';

export interface AIResponse {
  response: string;
  sources: Array<{
    chunk_id: string;
    page_number: number;
    excerpt: string;
  }>;
  relevant_chunks_count: number;
}

export async function queryAIAgent(
  documentId: string,
  userQuery: string
): Promise<AIResponse> {
  try {
    const chunks = await documentService.getChunks(documentId);

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const functionUrl = `${supabaseUrl}/functions/v1/pdf-reasoner`;

    const { data: session } = await supabase.auth.getSession();
    const token = session?.session?.access_token;

    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'X-Client-Info': 'supabase-js/2.0.0',
        Apikey: supabaseAnonKey,
      },
      body: JSON.stringify({
        document_id: documentId,
        user_query: userQuery,
        chunks: chunks.map((chunk) => ({
          id: chunk.id,
          content: chunk.content,
          page_number: chunk.page_number || 1,
          section_header: chunk.section_header || 'Unknown Section',
        })),
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to query AI agent');
    }

    const result: AIResponse = await response.json();
    return result;
  } catch (error) {
    console.error('Error querying AI agent:', error);
    throw error;
  }
}
