
-- Card analytics events table
CREATE TABLE public.card_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  card_id TEXT NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'view',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.card_events ENABLE ROW LEVEL SECURITY;

-- Anyone can insert events (public card visitors)
CREATE POLICY "Anyone can insert card events"
ON public.card_events FOR INSERT
WITH CHECK (true);

-- Anyone can read card events (for analytics)
CREATE POLICY "Anyone can read card events"
ON public.card_events FOR SELECT
USING (true);

-- Lead notes table
CREATE TABLE public.lead_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own notes"
ON public.lead_notes FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own notes"
ON public.lead_notes FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notes"
ON public.lead_notes FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- Lead tags table
CREATE TABLE public.lead_tags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(lead_id, tag, user_id)
);

ALTER TABLE public.lead_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own tags"
ON public.lead_tags FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own tags"
ON public.lead_tags FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own tags"
ON public.lead_tags FOR DELETE TO authenticated
USING (auth.uid() = user_id);
