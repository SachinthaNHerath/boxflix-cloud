-- Create watch_progress table
CREATE TABLE public.watch_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  media_id INTEGER NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('movie', 'tv')),
  title TEXT NOT NULL,
  poster_path TEXT,
  backdrop_path TEXT,
  watched_seconds NUMERIC NOT NULL DEFAULT 0,
  duration_seconds NUMERIC NOT NULL DEFAULT 0,
  last_season_watched TEXT,
  last_episode_watched TEXT,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, media_id, media_type)
);

-- Enable Row Level Security
ALTER TABLE public.watch_progress ENABLE ROW LEVEL SECURITY;

-- Users can view their own watch progress
CREATE POLICY "Users can view their own watch progress"
ON public.watch_progress
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own watch progress
CREATE POLICY "Users can insert their own watch progress"
ON public.watch_progress
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own watch progress
CREATE POLICY "Users can update their own watch progress"
ON public.watch_progress
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own watch progress
CREATE POLICY "Users can delete their own watch progress"
ON public.watch_progress
FOR DELETE
USING (auth.uid() = user_id);

-- Create indexes for faster queries
CREATE INDEX idx_watch_progress_user_id ON public.watch_progress(user_id);
CREATE INDEX idx_watch_progress_last_updated ON public.watch_progress(user_id, last_updated DESC);