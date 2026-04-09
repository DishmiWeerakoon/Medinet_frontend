
-- Add hospitals (jsonb array) and medical_license_url columns to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS hospitals jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS medical_license_url text;

-- Create storage bucket for medical licenses
INSERT INTO storage.buckets (id, name, public) VALUES ('medical-licenses', 'medical-licenses', false) ON CONFLICT DO NOTHING;

-- RLS: authenticated users can upload their own license
CREATE POLICY "Users can upload own license" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'medical-licenses' AND (storage.foldername(name))[1] = auth.uid()::text);

-- RLS: users can view own files
CREATE POLICY "Users can view own license" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'medical-licenses' AND (storage.foldername(name))[1] = auth.uid()::text);

-- RLS: admins can view all licenses
CREATE POLICY "Admins can view all licenses" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'medical-licenses' AND public.has_role(auth.uid(), 'admin'));
