import { supabase, Document, DocumentChunk, Conversation, ConversationMessage } from './supabase';

export const documentService = {
  async uploadDocument(filename: string, fileSize: number, userId: string): Promise<Document> {
    const { data, error } = await supabase
      .from('documents')
      .insert([{ filename, file_size: fileSize, user_id: userId, status: 'uploading' }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getDocuments(userId: string): Promise<Document[]> {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getDocument(documentId: string): Promise<Document | null> {
    const { data, error } = await supabase
      .from('documents')
      .select('*')
      .eq('id', documentId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async updateDocumentStatus(documentId: string, status: Document['status']): Promise<void> {
    const { error } = await supabase
      .from('documents')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', documentId);

    if (error) throw error;
  },

  async deleteDocument(documentId: string): Promise<void> {
    const { error } = await supabase
      .from('documents')
      .delete()
      .eq('id', documentId);

    if (error) throw error;
  },

  async addChunks(documentId: string, chunks: Omit<DocumentChunk, 'id' | 'created_at'>[]): Promise<DocumentChunk[]> {
    const { data, error } = await supabase
      .from('document_chunks')
      .insert(chunks)
      .select();

    if (error) throw error;
    return data || [];
  },

  async getChunks(documentId: string): Promise<DocumentChunk[]> {
    const { data, error } = await supabase
      .from('document_chunks')
      .select('*')
      .eq('document_id', documentId)
      .order('chunk_index', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async getChunk(chunkId: string): Promise<DocumentChunk | null> {
    const { data, error } = await supabase
      .from('document_chunks')
      .select('*')
      .eq('id', chunkId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async createConversation(userId: string, documentId: string, title: string = 'Untitled Conversation'): Promise<Conversation> {
    const { data, error } = await supabase
      .from('conversations')
      .insert([{ user_id: userId, document_id: documentId, title }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getConversations(userId: string): Promise<Conversation[]> {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getConversation(conversationId: string): Promise<Conversation | null> {
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async addMessage(
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    sources: ConversationMessage['sources'] = []
  ): Promise<ConversationMessage> {
    const { data, error } = await supabase
      .from('conversation_messages')
      .insert([{ conversation_id: conversationId, role, content, sources }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getMessages(conversationId: string): Promise<ConversationMessage[]> {
    const { data, error } = await supabase
      .from('conversation_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async updateConversationTitle(conversationId: string, title: string): Promise<void> {
    const { error } = await supabase
      .from('conversations')
      .update({ title, updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    if (error) throw error;
  },

  async deleteConversation(conversationId: string): Promise<void> {
    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', conversationId);

    if (error) throw error;
  },
};
