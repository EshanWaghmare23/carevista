-- ==============================================================================
-- CareVista Complete Project Dataset Seed Script (Supabase / PostgreSQL)
-- Run this AFTER running supabase/schema.sql
-- ==============================================================================

-- 1. SEED PUBLIC EXERCISE CATALOG (16 Curated Clinical Wellness Exercises)
INSERT INTO public.exercise_catalog (
    id, exercise_name, category, description, difficulty, duration, repetitions,
    instructions, posture_guidance, common_mistakes, benefits, safety_precautions,
    equipment, animation_url, video_url, video_source, video_license_or_attribution
) VALUES
('wu-1', 'Gentle Walking in Place', 'Warm-up', 'A light, natural stepping motion that gradually increases heart rate and blood flow to large muscle groups.', 'Beginner', 120, '2 minutes continuous easy pace',
 '["Stand upright with feet hip-width apart and posture aligned.", "Begin lifting your knees in an easy, rhythmic marching tempo.", "Allow your arms to swing naturally in opposition to your leg movements.", "Breathe steadily in through your nose and out through your mouth."]'::jsonb,
 '["Keep your chin level and gaze looking straight ahead.", "Maintain relaxed, softly engaged abdominal muscles without locking knees."]'::jsonb,
 '["Lifting knees too high or moving faster than a comfortable pace.", "Looking down at the floor."]'::jsonb,
 'Prepares joints with synovial fluid, gently warms calf and thigh muscles, and eases circulation.',
 'Wear supportive shoes. Hold onto a sturdy chair or counter if you feel unsteady.', 'None',
 'internal://motion/marching', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('wu-2', 'Shoulder Rolls & Chest Openers', 'Warm-up', 'Circular shoulder rotations designed to decompress cervical tension and mobilize the shoulder girdle.', 'Beginner', 60, '10 backward + 10 forward circles',
 '["Stand or sit comfortably with your spine straight and shoulders relaxed.", "Inhale as you lift your shoulders up toward your ears.", "Roll your shoulders smoothly backward, squeezing shoulder blades gently.", "Drop shoulders downward and forward completing a fluid circle."]'::jsonb,
 '["Keep ears stacked above shoulders rather than poking chin forward.", "Let arms hang loosely at your sides."]'::jsonb,
 '["Rushing jerky circles.", "Clenching jaw or neck muscles."]'::jsonb,
 'Relieves desk-posture stiffness, opens ribcage for fuller breathing, and lubricates shoulder joints.',
 'Avoid aggressive shrugging. Stop if sharp shoulder pinching occurs.', 'None',
 'internal://motion/shoulder-rolls', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('wu-3', 'Seated Ankle Rotations & Flexes', 'Warm-up', 'Controlled circular rotations and dorsiflexion of the ankle joints to boost lower-limb circulation.', 'Beginner', 60, '10 circles each way + 5 flexes per side',
 '["Sit comfortably on a stable chair with feet resting flat.", "Lift your right foot slightly off the floor.", "Rotate ankle slowly 10 times clockwise then 10 times counter-clockwise.", "Point toes gently forward then flex upward 5 times, then switch feet."]'::jsonb,
 '["Sit upright near the middle of the chair without slouching.", "Keep thigh steady to isolate the ankle."]'::jsonb,
 '["Swinging the whole lower leg instead of ankle circles.", "Forcefully locking the knee."]'::jsonb,
 'Enhances ankle flexibility for safer walking and supports lower-leg blood circulation while seated.',
 'Do not force the ankle past its comfortable range of motion.', 'Chair',
 'internal://motion/ankle-circles', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('car-1', 'Moderate Brisk Walking', 'Cardio', 'A continuous, moderate-cadence walk maintaining a comfortable aerobic state gentle on knees.', 'Beginner', 300, '5 minutes steady conversational cadence',
 '["Maintain upright posture looking ahead.", "Land on your heel and roll forward to push off toes.", "Pump arms naturally bent at 90 degrees.", "Keep a pace where you can speak comfortably in short sentences."]'::jsonb,
 '["Keep shoulders relaxed down and back with open chest.", "Take even, natural strides."]'::jsonb,
 '["Over-striding with locked knees.", "Hunching forward looking at a phone."]'::jsonb,
 'Supports heart health, lipid balance, glucose management, and everyday stamina.',
 'Wear supportive shoes. Stop immediately if dizziness, chest pain, or shortness of breath occurs.', 'Supportive Walking Shoes',
 'internal://motion/brisk-walk', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('car-2', 'Stationary Cycling (Light Cadence)', 'Cardio', 'Smooth, non-weight-bearing cycling motion at light-to-moderate resistance.', 'Intermediate', 300, '5 minutes at 60-75 RPM',
 '["Adjust seat height so knee has a slight 10-15 degree bend at bottom stroke.", "Pedal steadily at 60-75 RPM with low magnetic resistance.", "Keep shoulders relaxed and lightly grip handlebars.", "Breathe evenly throughout."]'::jsonb,
 '["Keep spine neutral with light abdominal support.", "Track knees straight ahead over pedals."]'::jsonb,
 '["Setting the saddle too low.", "Gripping handlebars tightly."]'::jsonb,
 'Builds lower-body aerobic endurance with virtually zero weight-bearing impact on joints.',
 'Start with minimal resistance and stop if knee discomfort occurs.', 'Stationary Bike or Pedaler',
 'internal://motion/cycling', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('car-3', 'Low-Impact Aerobic Stepping', 'Cardio', 'Alternating side-to-side steps with gentle arm reaches keeping one foot grounded at all times.', 'Beginner', 180, '3 minutes alternating side-to-side',
 '["Stand with feet together and knees slightly soft.", "Step right foot to the right side while reaching arms forward.", "Bring left foot to tap floor beside right foot.", "Repeat to left side in a smooth rhythm."]'::jsonb,
 '["Keep chest upright and avoid leaning sideways.", "Keep knees soft to absorb motion."]'::jsonb,
 '["Stepping too wide and losing balance.", "Holding breath during arm/leg sync."]'::jsonb,
 'Improves coordination, gentle aerobic conditioning, and lateral hip stability indoors.',
 'Clear floor space. Hold a nearby chair back if unsteady.', 'None',
 'internal://motion/side-step', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('str-1', 'Wall Push-ups', 'Strength', 'Upright accessible push-up variation building chest, shoulder, and core strength safely.', 'Beginner', 60, '8-12 controlled repetitions',
 '["Stand facing a sturdy wall arm-length away.", "Place palms flat on wall at shoulder height and width.", "Keep body in a straight plank line from head to heels.", "Bend elbows slowly lowering chest toward wall, then push back smoothly."]'::jsonb,
 '["Tuck elbows gently at 45 degrees.", "Keep ears, shoulders, hips, and ankles aligned."]'::jsonb,
 '["Sagging the lower back.", "Placing hands too high above shoulder level."]'::jsonb,
 'Builds gentle upper-body functional strength and core bracing with low wrist load.',
 'Ensure non-slip footing. Stop if wrist, elbow, or shoulder pain occurs.', 'Wall',
 'internal://motion/wall-pushup', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('str-2', 'Chair Sit-to-Stands (Chair Squats)', 'Strength', 'Controlled standing and sitting repetitions reinforcing everyday leg mobility and independence.', 'Beginner', 90, '8-10 slow repetitions',
 '["Sit near front of a sturdy chair with feet flat hip-width apart.", "Cross arms over chest or extend forward for balance.", "Lean slightly forward at hips and press through heels to stand.", "Lower slowly back onto the chair with full control."]'::jsonb,
 '["Keep knees aligned over middle toes.", "Keep chest lifted rather than rounding the spine."]'::jsonb,
 '["Dropping rapidly onto the chair.", "Letting knees cave inward."]'::jsonb,
 'Develops quadriceps and glute strength crucial for walking and rising smoothly.',
 'Place chair against a wall for stability. Use armrests if needed.', 'Sturdy Chair',
 'internal://motion/chair-squat', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('str-3', 'Resistance Band Chest Pull-Aparts', 'Strength', 'Horizontal pulls against light elastic resistance strengthening the upper back.', 'Intermediate', 60, '10-12 slow repetitions',
 '["Hold light resistance band at shoulder height with extended arms.", "Keep slight elbow bend.", "Exhale while pulling hands apart laterally across chest.", "Squeeze shoulder blades gently together, then return slowly."]'::jsonb,
 '["Keep ribs stacked over hips without arching lower back.", "Keep shoulders pressed down away from ears."]'::jsonb,
 '["Using overly heavy tension forcing neck shrug.", "Letting band snap back fast."]'::jsonb,
 'Strengthens mid-back postural muscles and stabilizes shoulder blades.',
 'Inspect resistance band for wear before use.', 'Light Resistance Band',
 'internal://motion/band-pull', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('flx-1', 'Seated Hamstring Stretch', 'Flexibility', 'Supported seated stretch targeting the back of the thighs without lumbar strain.', 'Beginner', 60, '20-30 seconds hold per leg',
 '["Sit near chair edge and extend right leg straight forward heel down.", "Keep left knee bent 90 degrees with foot flat.", "Keep back flat and hinge gently forward from hips.", "Hold mild stretch 20-30 seconds then switch legs."]'::jsonb,
 '["Lead with chest from hip crease rather than rounding waist.", "Rest hands lightly on bent thigh."]'::jsonb,
 '["Slumping upper back to reach toes.", "Bouncing up and down."]'::jsonb,
 'Reduces hamstring tightness, eases lower-back pulling, and supports comfortable walking.',
 'Stretch only to mild gentle tension, never sharp pain behind the knee.', 'Chair',
 'internal://motion/hamstring-stretch', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('flx-2', 'Cross-Body Shoulder Stretch', 'Flexibility', 'Gentle horizontal stretch easing posterior shoulder and upper back tightness.', 'Beginner', 60, '20-30 seconds hold per arm',
 '["Bring right arm across chest at shoulder height.", "Support right forearm gently with left hand.", "Draw right arm gently toward chest until mild shoulder stretch is felt.", "Hold 20-30 seconds breathing calmly, then switch arms."]'::jsonb,
 '["Keep stretched shoulder relaxed downward away from ear.", "Face torso straight forward without twisting waist."]'::jsonb,
 '["Pulling directly on elbow joint.", "Rotating chest sideways."]'::jsonb,
 'Eases tension across back of shoulders and supports comfortable overhead reach.',
 'Do not pull forcefully. Stop if anterior shoulder pinching occurs.', 'None',
 'internal://motion/shoulder-stretch', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('flx-3', 'Standing Wall Calf Stretch', 'Flexibility', 'Wall-supported stretch lengthening the gastrocnemius and Achilles tendon.', 'Beginner', 60, '25 seconds hold per leg',
 '["Stand facing wall with palms resting at chest height.", "Step right leg straight back keeping right heel flat on floor.", "Bend front knee slightly while keeping back leg straight.", "Hold gentle calf stretch 25 seconds then repeat on left side."]'::jsonb,
 '["Keep both feet pointing straight toward wall.", "Keep back heel anchored flat."]'::jsonb,
 '["Lifting back heel off the floor.", "Turning back foot outward."]'::jsonb,
 'Relieves calf tightness after walking and preserves ankle mobility.',
 'Use non-slip footing near a sturdy wall.', 'Wall',
 'internal://motion/calf-stretch', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('bal-1', 'Single-Leg Supported Balance', 'Balance', 'Chair- or counter-supported standing balance activating ankle and hip stabilizers.', 'Beginner', 60, '15-20 seconds hold per leg',
 '["Stand beside a sturdy counter or chair back.", "Lightly rest fingertips on surface for safety.", "Shift weight onto right foot and lift left foot slightly off floor.", "Gaze at fixed point ahead 15-20 seconds, then switch sides."]'::jsonb,
 '["Keep standing hip tucked level.", "Fix gaze at eye level."]'::jsonb,
 '["Holding breath during balance.", "Leaning heavily with full arm weight."]'::jsonb,
 'Sharpens proprioception, hip stability, and supports safer everyday balance.',
 'Always keep support surface within one inch of fingertips. Stop if dizzy.', 'Chair or Countertop',
 'internal://motion/single-leg-balance', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('bal-2', 'Gentle Tandem Stance (Heel-to-Toe)', 'Balance', 'Supported narrow-base standing balance with one heel placed directly before opposite toes.', 'Intermediate', 60, '15-20 seconds each foot forward',
 '["Stand beside a wall or countertop for support.", "Place right heel directly in front of left toes.", "Distribute weight evenly between both feet.", "Stand tall for 15-20 seconds, then switch foot order."]'::jsonb,
 '["Split weight 50/50 front and back.", "Look ahead rather than down."]'::jsonb,
 '["Putting all weight on back foot.", "Stepping too far from wall support."]'::jsonb,
 'Refines dynamic balance coordination and ankle-core stability.',
 'Keep wall or counter right beside you at arm reach.', 'Wall or Countertop',
 'internal://motion/tandem-stance', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('rel-1', 'Diaphragmatic 4-7-8 Deep Breathing', 'Relaxation', 'Rhythmic parasympathetic breathwork calming heart rate and easing daily stress.', 'Beginner', 120, '4 calm breathing cycles',
 '["Sit comfortably supported with hands gently over abdomen.", "Exhale softly through mouth.", "Inhale quietly through nose for 4 counts.", "Hold gently for 7 counts, then exhale slowly for 8 counts."]'::jsonb,
 '["Let belly expand softly during inhale while shoulders stay relaxed.", "Keep jaw and brow unclenched."]'::jsonb,
 '["Raising shoulders upward during shallow chest breathing.", "Forcing breath holds too long."]'::jsonb,
 'Activates relaxation response, supports calmer heart rate, and aids post-activity recovery.',
 'Perform seated or reclined. Return to natural breathing if lightheaded.', 'Chair or Mat',
 'internal://motion/breathing', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset'),

('rel-2', 'Progressive Muscle Relaxation (PMR)', 'Relaxation', 'Gentle systematic tensing and releasing of muscle groups from toes to shoulders.', 'Beginner', 180, '5s gentle squeeze + 10s release per group',
 '["Sit or recline comfortably with eyes closed.", "Gently point toes feeling mild calf tension for 5 seconds.", "Release tension completely for 10 seconds noticing warmth.", "Repeat moving progressively up thighs, abdomen, hands, and shoulders."]'::jsonb,
 '["Support lower back and head comfortably.", "Keep breathing smoothly while gently squeezing muscles."]'::jsonb,
 '["Clamping muscles at 100% effort causing cramps.", "Skipping the 10-second release pause."]'::jsonb,
 'Lowers subconscious muscular bracing and supports restful evening relaxation.',
 'Tense gently around 50% effort; skip any acutely sore area.', 'Chair or Bed',
 'internal://motion/pmr-relax', NULL, 'CareVista Biomechanical Motion Engine', 'Built-in CareVista Wellness Asset')
ON CONFLICT (id) DO UPDATE SET
    exercise_name = EXCLUDED.exercise_name,
    description = EXCLUDED.description,
    instructions = EXCLUDED.instructions,
    posture_guidance = EXCLUDED.posture_guidance,
    common_mistakes = EXCLUDED.common_mistakes,
    benefits = EXCLUDED.benefits,
    safety_precautions = EXCLUDED.safety_precautions;

-- 2. HELPER FUNCTION TO POPULATE COMPLETE PROJECT DATA FOR ANY REGISTERED USER
-- Usage after registering a user in Supabase Auth:
--   SELECT public.seed_demo_patient_data('PASTE-YOUR-AUTH-USER-UUID-HERE');
CREATE OR REPLACE FUNCTION public.seed_demo_patient_data(target_user_id UUID)
RETURNS TEXT AS $$
BEGIN
    -- Update Profile Details
    UPDATE public.profiles
    SET age = COALESCE(age, 36),
        blood_group = COALESCE(blood_group, 'O+'),
        allergies = COALESCE(allergies, 'No known drug allergies')
    WHERE id = target_user_id;

    -- Sample Medical Reports
    INSERT INTO public.medical_reports (user_id, file_name, file_url, file_type, file_size, report_title, report_category, report_date, extracted_text, ai_summary, abnormal_flags)
    VALUES
    (target_user_id, 'Eshan_Waghmare_CBC_Iron_Report.pdf', 'sample_reports/Eshan_Waghmare_CBC_Iron_Report.pdf', 'pdf', 184200,
     'Complete Blood Count & Serum Iron Panel', 'Blood Test', CURRENT_DATE - 2,
     'Hemoglobin: 11.4 g/dL (Ref: 13.5-17.5) [LOW] | Serum Ferritin: 22 ng/mL [LOW] | WBC: 6400 /uL [NORMAL] | Platelets: 248000 /uL [NORMAL]',
     'Mild iron-deficiency indicators with slightly lower hemoglobin (11.4 g/dL). White blood cells and platelets are within normal range.',
     '["Hemoglobin Low (11.4 g/dL)", "Serum Ferritin Low (22 ng/mL)"]'::jsonb),
    (target_user_id, 'Rahi_Tupe_Lipid_Metabolic_Profile.pdf', 'sample_reports/Rahi_Tupe_Lipid_Metabolic_Profile.pdf', 'pdf', 192400,
     'Comprehensive Lipid & Metabolic Profile', 'Lipid Panel', CURRENT_DATE - 5,
     'Total Cholesterol: 224 mg/dL (<200) [ELEVATED] | LDL Cholesterol: 146 mg/dL (<100) [ELEVATED] | HDL: 51 mg/dL [NORMAL] | Fasting Glucose: 96 mg/dL [NORMAL]',
     'Mildly elevated total and LDL cholesterol with healthy blood glucose and HDL protective levels.',
     '["Total Cholesterol Elevated", "LDL Cholesterol Elevated"]'::jsonb);

    -- Sample Doctor Instructions
    INSERT INTO public.doctor_instructions (user_id, doctor_name, category, title, instruction_text, priority, is_completed, due_date)
    VALUES
    (target_user_id, 'Dr. Vikram Mehta (Internal Medicine)', 'Medicine', 'Take Iron Supplement with Citrus Water', 'Take 1 prescribed tablet after breakfast with orange/lemon water; avoid tea/coffee for 1 hour.', 'High', false, CURRENT_DATE + 3),
    (target_user_id, 'Dr. Vikram Mehta (Internal Medicine)', 'Diet', 'Increase Soluble Fiber & Leafy Greens', 'Add oats, flaxseeds, and spinach daily while cutting back deep-fried snacks.', 'Medium', true, CURRENT_DATE + 1),
    (target_user_id, 'Dr. Ananya Ray (Physiotherapy)', 'Exercise', 'Gentle Brisk Walking & Posture Care', 'Perform 20 minutes of gentle low-impact walking 5 days/week and hourly shoulder rolls.', 'Medium', false, CURRENT_DATE + 4);

    -- Sample Medicine Reminders
    INSERT INTO public.medicine_reminders (user_id, medicine_name, dosage, frequency, reminder_times, start_date, end_date, notes, is_active)
    VALUES
    (target_user_id, 'Ferrous Ascorbate + Folic Acid', '100 mg', 'Once daily (Post Breakfast)', '["08:30"]'::jsonb, CURRENT_DATE - 5, CURRENT_DATE + 30, 'Take with vitamin C rich water.', true),
    (target_user_id, 'Atorvastatin', '10 mg', 'Once daily (Bedtime)', '["21:30"]'::jsonb, CURRENT_DATE - 5, CURRENT_DATE + 60, 'Take after dinner.', true);

    -- Sample Symptoms
    INSERT INTO public.symptoms (user_id, symptom_name, severity, logged_at, notes, body_location, duration)
    VALUES
    (target_user_id, 'Mild Afternoon Fatigue', 4, NOW() - INTERVAL '4 hours', 'Slightly tired post-lunch; improved after hydration.', 'General', '2 hours'),
    (target_user_id, 'Lower Back Stiffness', 3, NOW() - INTERVAL '1 day', 'Morning tightness after sitting; eased with seated stretching.', 'Lower Back', '30 mins');

    -- Sample Recovery Tracking
    INSERT INTO public.recovery_tracking (user_id, recovery_rating, energy_level, pain_level, sleep_quality, notes, entry_date)
    VALUES
    (target_user_id, 72, 6, 4, 6, 'Baseline recovery tracking start', CURRENT_DATE - 4),
    (target_user_id, 78, 7, 3, 7, 'Gentle walking felt comfortable', CURRENT_DATE - 2),
    (target_user_id, 86, 8, 2, 8, 'Feeling refreshed and rested today', CURRENT_DATE);

    -- Sample Care Checklists
    INSERT INTO public.care_checklists (user_id, task_name, task_category, target_date, is_completed)
    VALUES
    (target_user_id, 'Morning Iron Supplement + Citrus Water', 'Medicine', CURRENT_DATE, true),
    (target_user_id, '20-minute Low-Impact Brisk Walk', 'Activity', CURRENT_DATE, false),
    (target_user_id, 'Log Evening Recovery Rating', 'Symptom Log', CURRENT_DATE, false);

    -- Sample Appointments
    INSERT INTO public.appointments (user_id, doctor_name, specialty, hospital_clinic, appointment_date, appointment_time, purpose, status, questions_for_doctor)
    VALUES
    (target_user_id, 'Dr. Vikram Mehta', 'Internal Medicine', 'CareVista Apex Clinic, Suite 402', CURRENT_DATE + 7, '11:00:00', 'Hemoglobin & Lipid Follow-up', 'Scheduled', '1. Should dietary iron continue for 3 months?');

    -- Sample Exercise Preferences
    INSERT INTO public.exercise_preferences (user_id, fitness_level, exercise_preferences, available_equipment, physical_limitations, doctor_cleared)
    VALUES
    (target_user_id, 'Beginner', '["Warm-up", "Cardio", "Flexibility", "Relaxation"]'::jsonb, '["None", "Chair", "Wall", "Supportive Walking Shoes"]'::jsonb, 'Occasional mild desk-related lower back stiffness', true)
    ON CONFLICT (user_id) DO NOTHING;

    -- Sample Exercise History
    INSERT INTO public.exercise_history (user_id, exercise_id, exercise_name, category, completed_at, duration, user_feedback, notes)
    VALUES
    (target_user_id, 'wu-1', 'Gentle Walking in Place & Mobility', 'Warm-up', NOW() - INTERVAL '1 day', 12, 'Easy', 'Easy morning warm-up'),
    (target_user_id, 'car-1', 'Moderate Brisk Walking', 'Cardio', NOW(), 20, 'Moderate', 'Steady park walk');

    RETURN 'CareVista full dataset seeded successfully for user ' || target_user_id::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
