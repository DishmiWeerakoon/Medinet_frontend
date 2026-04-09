
-- Allow patients to view approved doctor profiles (for appointment booking)
CREATE POLICY "Patients can view approved doctor profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (approved = true AND EXISTS (
  SELECT 1 FROM public.user_roles WHERE user_id = profiles.user_id AND role = 'doctor'
));

-- Allow authenticated users to read doctor roles (needed to filter doctors)
CREATE POLICY "Authenticated users can view doctor roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (role = 'doctor');
