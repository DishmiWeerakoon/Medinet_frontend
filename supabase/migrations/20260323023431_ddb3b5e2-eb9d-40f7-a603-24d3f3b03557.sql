
-- Add new columns to appointments table
ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS patient_name text;
ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS patient_email text;
ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS doctor_name text;
ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS doctor_specialization text;
ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS hospital text;
ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS appointment_time text;

-- Enable realtime for appointments
ALTER PUBLICATION supabase_realtime ADD TABLE public.appointments;
