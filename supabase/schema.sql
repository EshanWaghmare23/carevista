-- ==============================================================================
-- CareVista Database Schema (PostgreSQL for Supabase)
-- AI-Powered Healthcare Assistance & Patient Care Management System
-- Includes Exercise & Fitness Module Additions
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    preferred_language VARCHAR(10) DEFAULT 'en',
    age INTEGER CHECK (age >= 0 AND age <= 130),
    contact_number TEXT,
    emergency_contact TEXT,
    blood_group VARCHAR(10),
    allergies TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 2. MEDICAL REPORTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medical_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL, -- 'pdf', 'image/png', 'image/jpeg'
    file_size INTEGER,
    report_title TEXT NOT NULL,
    report_category TEXT DEFAULT 'General Lab Test',
    report_date DATE DEFAULT CURRENT_DATE,
    extracted_text TEXT,
    ai_summary TEXT,
    ai_explanation JSONB,
    abnormal_flags JSONB DEFAULT '[]'::jsonb,
    is_saved BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 3. DOCTOR INSTRUCTIONS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.doctor_instructions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    doctor_name TEXT,
    category TEXT NOT NULL CHECK (category IN ('Medicine', 'Diet', 'Exercise', 'General Care', 'Follow-up', 'Other')),
    title TEXT NOT NULL,
    instruction_text TEXT NOT NULL,
    priority TEXT DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMPTZ,
    due_date DATE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 4. MEDICINE REMINDERS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.medicine_reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    medicine_name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    frequency TEXT NOT NULL,
    reminder_times JSONB NOT NULL DEFAULT '["08:00"]'::jsonb,
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    taken_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 5. SYMPTOMS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.symptoms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    symptom_name TEXT NOT NULL,
    severity INTEGER NOT NULL CHECK (severity >= 1 AND severity <= 10),
    logged_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    notes TEXT,
    body_location TEXT,
    duration TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 6. RECOVERY TRACKING TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.recovery_tracking (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    recovery_rating INTEGER NOT NULL CHECK (recovery_rating >= 0 AND recovery_rating <= 100),
    energy_level INTEGER CHECK (energy_level >= 1 AND energy_level <= 10),
    pain_level INTEGER CHECK (pain_level >= 0 AND pain_level <= 10),
    sleep_quality INTEGER CHECK (sleep_quality >= 1 AND sleep_quality <= 10),
    notes TEXT,
    entry_date DATE DEFAULT CURRENT_DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 7. CHAT HISTORY TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.chat_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('user', 'assistant', 'system')),
    message TEXT NOT NULL,
    language VARCHAR(10) DEFAULT 'en',
    has_emergency_alert BOOLEAN DEFAULT false,
    context_type TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 8. CARE CHECKLISTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.care_checklists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    task_name TEXT NOT NULL,
    task_category TEXT DEFAULT 'Daily Care' CHECK (task_category IN ('Medicine', 'Diet', 'Symptom Log', 'Activity', 'Appointment', 'Daily Care')),
    target_date DATE DEFAULT CURRENT_DATE NOT NULL,
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 9. APPOINTMENTS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    doctor_name TEXT NOT NULL,
    specialty TEXT,
    hospital_clinic TEXT,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    purpose TEXT,
    status TEXT DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Completed', 'Cancelled', 'Rescheduled')),
    questions_for_doctor TEXT,
    followup_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 10. EXERCISE CATALOG TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exercise_catalog (
    id TEXT PRIMARY KEY,
    exercise_name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Warm-up', 'Cardio', 'Strength', 'Flexibility', 'Balance', 'Relaxation')),
    description TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    duration INTEGER NOT NULL DEFAULT 60, -- seconds
    repetitions TEXT,
    instructions JSONB NOT NULL DEFAULT '[]'::jsonb,
    posture_guidance JSONB NOT NULL DEFAULT '[]'::jsonb,
    common_mistakes JSONB NOT NULL DEFAULT '[]'::jsonb,
    benefits TEXT,
    safety_precautions TEXT,
    equipment TEXT DEFAULT 'None',
    animation_url TEXT,
    video_url TEXT,
    video_source TEXT,
    video_license_or_attribution TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 11. EXERCISE PREFERENCES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exercise_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    fitness_level TEXT DEFAULT 'Beginner' CHECK (fitness_level IN ('Beginner', 'Intermediate', 'Advanced')),
    exercise_preferences JSONB DEFAULT '["Warm-up", "Flexibility"]'::jsonb,
    available_equipment JSONB DEFAULT '["None", "Chair", "Wall"]'::jsonb,
    physical_limitations TEXT,
    doctor_cleared BOOLEAN DEFAULT false,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 12. EXERCISE ROUTINES TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exercise_routines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    routine_name TEXT,
    routine_date DATE DEFAULT CURRENT_DATE,
    description TEXT,
    target_duration_mins INTEGER DEFAULT 20,
    total_duration INTEGER DEFAULT 900, -- total planned duration in seconds
    category TEXT DEFAULT 'General Wellness',
    exercises JSONB NOT NULL DEFAULT '[]'::jsonb, -- compatible exercise list cache
    is_favorite BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Safe migrations if exercise_routines already existed
ALTER TABLE public.exercise_routines ADD COLUMN IF NOT EXISTS routine_name TEXT;
ALTER TABLE public.exercise_routines ADD COLUMN IF NOT EXISTS routine_date DATE DEFAULT CURRENT_DATE;
ALTER TABLE public.exercise_routines ADD COLUMN IF NOT EXISTS total_duration INTEGER DEFAULT 900;

-- ------------------------------------------------------------------------------
-- 13. EXERCISE ROUTINE ITEMS TABLE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exercise_routine_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    routine_id UUID NOT NULL REFERENCES public.exercise_routines(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    exercise_id TEXT NOT NULL,
    duration INTEGER NOT NULL DEFAULT 60, -- seconds
    sequence_order INTEGER NOT NULL DEFAULT 1,
    completion_status TEXT DEFAULT 'pending' CHECK (completion_status IN ('pending', 'completed', 'skipped')),
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 14. EXERCISE HISTORY & LOGS TABLES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exercise_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    exercise_id TEXT,
    exercise_name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Warm-up', 'Cardio', 'Strength', 'Flexibility', 'Balance', 'Relaxation', 'Routine')),
    completed_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    duration INTEGER NOT NULL, -- duration in minutes
    user_feedback TEXT, -- 'Easy', 'Moderate', 'Challenging'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.exercise_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    exercise_name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Warm-up', 'Cardio', 'Strength', 'Flexibility', 'Balance', 'Relaxation', 'Routine')),
    activity_date DATE DEFAULT CURRENT_DATE NOT NULL,
    duration_minutes INTEGER NOT NULL,
    completion_status TEXT DEFAULT 'Completed' CHECK (completion_status IN ('Completed', 'Partial', 'Skipped')),
    user_feedback TEXT, -- 'Easy', 'Moderate', 'Challenging'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_medical_reports_user ON public.medical_reports(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_doctor_instructions_user ON public.doctor_instructions(user_id, is_completed);
CREATE INDEX IF NOT EXISTS idx_medicine_reminders_user ON public.medicine_reminders(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_symptoms_user_date ON public.symptoms(user_id, logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_recovery_user_date ON public.recovery_tracking(user_id, entry_date DESC);
CREATE INDEX IF NOT EXISTS idx_chat_history_user ON public.chat_history(user_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_care_checklists_user_date ON public.care_checklists(user_id, target_date);
CREATE INDEX IF NOT EXISTS idx_appointments_user_date ON public.appointments(user_id, appointment_date);
CREATE INDEX IF NOT EXISTS idx_exercise_preferences_user ON public.exercise_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_exercise_routines_user ON public.exercise_routines(user_id, routine_date DESC);
CREATE INDEX IF NOT EXISTS idx_exercise_routine_items_routine ON public.exercise_routine_items(routine_id, sequence_order ASC);
CREATE INDEX IF NOT EXISTS idx_exercise_history_user_date ON public.exercise_history(user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_exercise_logs_user_date ON public.exercise_logs(user_id, activity_date DESC);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_instructions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicine_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recovery_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_routine_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_logs ENABLE ROW LEVEL SECURITY;

-- Exercise Catalog (Read-only for authenticated users)
DROP POLICY IF EXISTS "Authenticated users can view exercise catalog" ON public.exercise_catalog;
CREATE POLICY "Authenticated users can view exercise catalog" ON public.exercise_catalog
    FOR SELECT USING (auth.role() = 'authenticated');

-- Exercise Preferences Policies
DROP POLICY IF EXISTS "Users can manage own exercise preferences" ON public.exercise_preferences;
CREATE POLICY "Users can manage own exercise preferences" ON public.exercise_preferences
    FOR ALL USING (auth.uid() = user_id);

-- Exercise Routines Policies
DROP POLICY IF EXISTS "Users can manage own exercise routines" ON public.exercise_routines;
CREATE POLICY "Users can manage own exercise routines" ON public.exercise_routines
    FOR ALL USING (auth.uid() = user_id);

-- Exercise Routine Items Policies
DROP POLICY IF EXISTS "Users can manage own routine items" ON public.exercise_routine_items;
CREATE POLICY "Users can manage own routine items" ON public.exercise_routine_items
    FOR ALL USING (auth.uid() = user_id);

-- Exercise History Policies
DROP POLICY IF EXISTS "Users can manage own exercise history" ON public.exercise_history;
CREATE POLICY "Users can manage own exercise history" ON public.exercise_history
    FOR ALL USING (auth.uid() = user_id);

-- Exercise Logs Policies
DROP POLICY IF EXISTS "Users can manage own exercise logs" ON public.exercise_logs;
CREATE POLICY "Users can manage own exercise logs" ON public.exercise_logs
    FOR ALL USING (auth.uid() = user_id);

-- (Existing Policies)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can manage own medical reports" ON public.medical_reports;
CREATE POLICY "Users can manage own medical reports" ON public.medical_reports FOR ALL USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can manage own instructions" ON public.doctor_instructions;
CREATE POLICY "Users can manage own instructions" ON public.doctor_instructions FOR ALL USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can manage own medicine reminders" ON public.medicine_reminders;
CREATE POLICY "Users can manage own medicine reminders" ON public.medicine_reminders FOR ALL USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can manage own symptoms" ON public.symptoms;
CREATE POLICY "Users can manage own symptoms" ON public.symptoms FOR ALL USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can manage own recovery tracking" ON public.recovery_tracking;
CREATE POLICY "Users can manage own recovery tracking" ON public.recovery_tracking FOR ALL USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can manage own chat history" ON public.chat_history;
CREATE POLICY "Users can manage own chat history" ON public.chat_history FOR ALL USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can manage own care checklists" ON public.care_checklists;
CREATE POLICY "Users can manage own care checklists" ON public.care_checklists FOR ALL USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can manage own appointments" ON public.appointments;
CREATE POLICY "Users can manage own appointments" ON public.appointments FOR ALL USING (auth.uid() = user_id);
