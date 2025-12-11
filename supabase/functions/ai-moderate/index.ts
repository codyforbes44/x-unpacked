import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content } = await req.json();
    
    if (!content) {
      return new Response(
        JSON.stringify({ error: 'Content is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('AI Moderate request:', { contentLength: content.length });

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are a content moderation system. Analyze the given text and classify it.

Return a JSON object with:
- severity: "safe" | "warning" | "toxic"
- categories: array of applicable categories like ["harassment", "hate_speech", "spam", "misinformation", "adult_content", "violence"]
- confidence: number 0-1

Rules:
- "safe": Normal content, no issues
- "warning": Borderline content, might be offensive to some
- "toxic": Clearly harmful, hateful, or dangerous content
- Return ONLY valid JSON, no markdown or explanation`
          },
          { role: 'user', content }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const resultText = data.choices[0]?.message?.content?.trim();
    
    let result;
    try {
      result = JSON.parse(resultText.replace(/```json\n?|\n?```/g, ''));
    } catch {
      result = { severity: 'safe', categories: [], confidence: 0.5 };
    }

    console.log('AI Moderate success:', result.severity);

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('AI Moderate error:', error);
    return new Response(
      JSON.stringify({ severity: 'safe', categories: [], confidence: 0 }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
