import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Publish scheduled posts - checking for posts to publish');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get all pending scheduled posts that should be published
    const { data: scheduledPosts, error: fetchError } = await supabase
      .from('scheduled_posts')
      .select('*')
      .eq('status', 'pending')
      .lte('scheduled_for', new Date().toISOString());

    if (fetchError) {
      throw fetchError;
    }

    console.log(`Found ${scheduledPosts?.length || 0} posts to publish`);

    const results = [];

    for (const scheduledPost of scheduledPosts || []) {
      try {
        // Create the actual post
        const { data: newPost, error: postError } = await supabase
          .from('posts')
          .insert({
            user_id: scheduledPost.user_id,
            content: scheduledPost.content,
            image_url: scheduledPost.image_url,
          })
          .select()
          .single();

        if (postError) {
          // Mark as failed
          await supabase
            .from('scheduled_posts')
            .update({ status: 'failed' })
            .eq('id', scheduledPost.id);
          
          results.push({ id: scheduledPost.id, status: 'failed', error: postError.message });
          continue;
        }

        // Mark as published
        await supabase
          .from('scheduled_posts')
          .update({ 
            status: 'published',
            published_post_id: newPost.id 
          })
          .eq('id', scheduledPost.id);

        results.push({ id: scheduledPost.id, status: 'published', postId: newPost.id });
        console.log(`Published scheduled post ${scheduledPost.id} as post ${newPost.id}`);
      } catch (err: unknown) {
        results.push({ id: scheduledPost.id, status: 'error', error: err instanceof Error ? err.message : 'Unknown' });
      }
    }

    return new Response(
      JSON.stringify({ 
        processed: results.length,
        results 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: unknown) {
    console.error('Publish scheduled error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
