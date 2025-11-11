import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface QueryRequest {
  conversation_id: string;
  document_id: string;
  user_query: string;
  chunks: Array<{
    id: string;
    content: string;
    page_number: number;
    section_header: string;
  }>;
}

function findRelevantChunks(
  query: string,
  chunks: QueryRequest['chunks'],
  topK: number = 5
): Array<QueryRequest['chunks'][0] & { score: number }> {
  const queryTerms = query.toLowerCase().split(/\s+/);

  const scoredChunks = chunks.map((chunk) => {
    let score = 0;
    const chunkText = chunk.content.toLowerCase();

    for (const term of queryTerms) {
      if (chunkText.includes(term)) {
        score += 1;
      }
    }

    const excerpt = chunkText.substring(0, 100);
    if (excerpt.includes(query.toLowerCase())) {
      score += 10;
    }

    return { ...chunk, score };
  });

  return scoredChunks
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function generateResponse(
  query: string,
  relevantChunks: ReturnType<typeof findRelevantChunks>
): string {
  if (relevantChunks.length === 0) {
    return "I couldn't find relevant information in the document to answer your question. Please try rephrasing your question or uploading a different document.";
  }

  const sources = relevantChunks
    .map((c) => `Page ${c.page_number}`)
    .join(", ");

  const combinedContext = relevantChunks
    .map((c) => `From ${c.section_header} (Page ${c.page_number}): ${c.content.substring(0, 200)}...`)
    .join("\n\n");

  return `Based on the document, here's what I found regarding your question about "${query}":\n\n${combinedContext}\n\nSources: ${sources}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { user_query, chunks }: QueryRequest = await req.json();

    if (!user_query || !chunks) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: user_query, chunks" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const relevantChunks = findRelevantChunks(user_query, chunks, 5);
    const response = generateResponse(user_query, relevantChunks);

    const sources = relevantChunks.map((chunk) => ({
      chunk_id: chunk.id,
      page_number: chunk.page_number,
      excerpt: chunk.content.substring(0, 150),
    }));

    return new Response(
      JSON.stringify({
        response,
        sources,
        relevant_chunks_count: relevantChunks.length,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: `Server error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
