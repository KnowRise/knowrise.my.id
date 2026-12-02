-- Remove translation_status from resources that do not use draft/publication
-- semantics. Profile, work experience, and education are always shown; the UI
-- picks whichever language field is non-empty, with per-field fallback and
-- alerts handled in application code.

ALTER TABLE public.profile
  DROP CONSTRAINT IF EXISTS profile_translation_status_check,
  DROP COLUMN IF EXISTS translation_status;

ALTER TABLE public.work_experiences
  DROP CONSTRAINT IF EXISTS work_experiences_translation_status_check,
  DROP COLUMN IF EXISTS translation_status;

ALTER TABLE public.education_history
  DROP CONSTRAINT IF EXISTS education_history_translation_status_check,
  DROP COLUMN IF EXISTS translation_status;
