-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.event_participants (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL,
  student_id uuid NOT NULL,
  CONSTRAINT event_participants_pkey PRIMARY KEY (id),
  CONSTRAINT event_participants_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id),
  CONSTRAINT event_participants_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id)
);
CREATE TABLE public.events (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  professor_id uuid NOT NULL,
  name text NOT NULL,
  date date NOT NULL,
  distance_km numeric,
  location text,
  countdown integer,
  CONSTRAINT events_pkey PRIMARY KEY (id),
  CONSTRAINT events_professor_id_fkey FOREIGN KEY (professor_id) REFERENCES public.professors(id)
);
CREATE TABLE public.physical_assessments (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  date date NOT NULL,
  cooper_distance numeric,
  cooper_time interval,
  vo2max numeric,
  fat_percentage numeric,
  muscle_mass numeric,
  body_fat_mass numeric,
  flexibility_score numeric,
  strength_score numeric,
  notes text,
  CONSTRAINT physical_assessments_pkey PRIMARY KEY (id),
  CONSTRAINT physical_assessments_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id)
);
CREATE TABLE public.professors (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  cref_number text,
  phone text,
  CONSTRAINT professors_pkey PRIMARY KEY (id),
  CONSTRAINT professors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);
CREATE TABLE public.students (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  professor_id uuid,
  name text NOT NULL,
  birthdate date,
  gender text,
  height numeric,
  weight numeric,
  goal text,
  blood_type text,
  shirt_size text,
  training_frequency text,
  preferred_days ARRAY,
  time_slots ARRAY,
  emergency_contact_name text,
  emergency_contact_phone text,
  medical_history text,
  CONSTRAINT students_pkey PRIMARY KEY (id),
  CONSTRAINT students_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT students_professor_id_fkey FOREIGN KEY (professor_id) REFERENCES public.professors(id)
);
CREATE TABLE public.trainings (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  professor_id uuid NOT NULL,
  date date NOT NULL,
  shift text CHECK (shift = ANY (ARRAY['morning'::text, 'afternoon'::text])),
  type text,
  distance_km numeric,
  details text,
  intensity text,
  feedback text,
  CONSTRAINT trainings_pkey PRIMARY KEY (id),
  CONSTRAINT trainings_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id),
  CONSTRAINT trainings_professor_id_fkey FOREIGN KEY (professor_id) REFERENCES public.professors(id)
);
CREATE TABLE public.users (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role = ANY (ARRAY['professor'::text, 'student'::text])),
  CONSTRAINT users_pkey PRIMARY KEY (id)
);