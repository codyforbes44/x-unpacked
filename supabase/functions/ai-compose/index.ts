import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content, action } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log(`AI Compose request - action: ${action}, content length: ${content?.length || 0}`);

    let systemPrompt = "";
    let userPrompt = "";

    switch (action) {
      case "improve":
        systemPrompt = "You are a writing assistant for a social media platform called Holly. Improve the user's post for clarity, grammar, and engagement while keeping their voice. Keep it concise (under 280 characters preferred). Return ONLY the improved text, nothing else.";
        userPrompt = `Improve this post: "${content}"`;
        break;
      case "engage":
        systemPrompt = "You are a viral content expert for Holly social platform. Make the post more engaging by adding hooks, questions, or compelling elements. Keep it authentic and under 280 characters. Return ONLY the improved text, nothing else.";
        userPrompt = `Make this more engaging: "${content}"`;
        break;
      case "hashtags":
        systemPrompt = "You are a hashtag expert for Holly social platform. Suggest 3-5 relevant, trending hashtags for the given content. Return ONLY the hashtags separated by spaces, nothing else.";
        userPrompt = `Suggest hashtags for: "${content}"`;
        break;
      case "tone":
        systemPrompt = "You are a tone adjustment expert for Holly social platform. Provide 3 versions of the post in different tones: Professional, Casual, and Inspirational. Format as JSON: {\"professional\": \"...\", \"casual\": \"...\", \"inspirational\": \"...\"}";
        userPrompt = `Rewrite in different tones: "${content}"`;
        break;
      default:
        throw new Error("Invalid action");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits depleted. Please add credits to continue." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const result = data.choices?.[0]?.message?.content || "";

    console.log(`AI Compose success - action: ${action}`);

    return new Response(JSON.stringify({ result, action }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("AI Compose error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
