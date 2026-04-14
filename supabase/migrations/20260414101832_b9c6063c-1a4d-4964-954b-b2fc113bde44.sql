
CREATE POLICY "Users can update own meetings"
ON public.meetings
FOR UPDATE
USING (auth.uid() = owner_user_id);

CREATE POLICY "Users can delete own meetings"
ON public.meetings
FOR DELETE
USING (auth.uid() = owner_user_id);
