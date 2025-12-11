-- Drop the overly permissive SELECT policy on content_flags
DROP POLICY IF EXISTS "Content flags are viewable by everyone" ON public.content_flags;

-- Create admin-only SELECT policy using the existing has_role function
CREATE POLICY "Only admins can view content flags" 
ON public.content_flags 
FOR SELECT 
USING (public.has_role(auth.uid(), 'admin'));