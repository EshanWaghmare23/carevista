import { createClient } from '@supabase/supabase-js';

// Retrieve credentials from environment or localStorage configuration
const envSupabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const envSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const storedUrl = localStorage.getItem('carevista_supabase_url');
const storedKey = localStorage.getItem('carevista_supabase_anon_key');

const supabaseUrl = storedUrl || envSupabaseUrl || 'https://placeholder.supabase.co';
const supabaseAnonKey = storedKey || envSupabaseAnonKey || 'placeholder-key';

export const isConfigured = Boolean(
  (storedUrl || envSupabaseUrl) && 
  (storedKey || envSupabaseAnonKey) &&
  !supabaseUrl.includes('placeholder.supabase.co')
);

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});

// ==============================================================================
// Persistent Local Data Store (Fallback & Offline Mock Layer for seamless local test)
// ==============================================================================
const STORAGE_PREFIX = 'carevista_db_';

const getLocal = (key, defaultVal = []) => {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : defaultVal;
  } catch (e) {
    return defaultVal;
  }
};

const setLocal = (key, val) => {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
  } catch (e) {
    console.error('Storage error', e);
  }
};

// Seed initial healthy demo records if brand new session
export const initializeDemoData = (userId = 'demo-user-1') => {
  if (!localStorage.getItem(STORAGE_PREFIX + 'initialized')) {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().split('T')[0];
    const threeDaysAgo = new Date(Date.now() - 259200000).toISOString().split('T')[0];

    // Seed Profile
    setLocal('profiles', [{
      id: userId,
      email: 'patient.care@example.com',
      full_name: 'Aditi Sharma',
      age: 38,
      blood_group: 'O+',
      contact_number: '+91 98765 43210',
      emergency_contact: 'Dr. R. Sharma (+91 98765 00000)',
      preferred_language: 'en',
      allergies: 'Penicillin, Dust mites',
      created_at: new Date().toISOString()
    }]);

    // Seed Medical Reports
    setLocal('medical_reports', [
      {
        id: 'rep-1',
        user_id: userId,
        file_name: 'CBC_Lipid_Profile_Nov2026.pdf',
        file_url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
        file_type: 'pdf',
        report_title: 'Complete Blood Count & Lipid Panel',
        report_category: 'Blood Test',
        report_date: yesterday,
        extracted_text: `COMPLETE BLOOD COUNT (CBC) & LIPID PROFILE
Patient: Aditi Sharma (38F)  Ref By: Dr. Mehta  Date: ${yesterday}
Hemoglobin: 11.2 g/dL (Normal: 12.0 - 15.5 g/dL) [LOW]
RBC Count: 4.1 mil/uL (Normal: 4.0 - 5.2 mil/uL) [NORMAL]
Platelet Count: 245,000 /uL (Normal: 150,000 - 450,000 /uL) [NORMAL]
WBC Count: 6,800 /uL (Normal: 4,500 - 11,000 /uL) [NORMAL]
Total Cholesterol: 218 mg/dL (Desirable: <200 mg/dL) [ELEVATED]
HDL Cholesterol: 52 mg/dL (Optimal: >50 mg/dL) [NORMAL]
LDL Cholesterol: 138 mg/dL (Optimal: <100 mg/dL) [ELEVATED]
Triglycerides: 140 mg/dL (Normal: <150 mg/dL) [NORMAL]
Fasting Blood Sugar: 94 mg/dL (Normal: 70 - 99 mg/dL) [NORMAL]`,
        ai_summary: 'Overall stable panel with mild iron deficiency anemia indicators and slightly elevated total and LDL cholesterol. Vital parameters including platelets and blood sugar are within healthy limits.',
        ai_explanation: {
          summary: 'The laboratory panel evaluates blood cells, oxygen-carrying capacity, and lipid (fat) molecules in your circulation.',
          terminology: [
            { term: 'Hemoglobin (Hb)', explanation: 'The iron-rich protein in red blood cells that transports oxygen throughout your body.' },
            { term: 'LDL Cholesterol', explanation: 'Often referred to as "low-density lipoprotein" or bad cholesterol; higher numbers can gradually accumulate in blood vessel walls.' },
            { term: 'Platelets', explanation: 'Cell fragments essential for normal blood clotting and stopping bleeds.' }
          ],
          findings: [
            { name: 'Hemoglobin', value: '11.2 g/dL', referenceRange: '12.0 - 15.5 g/dL', status: 'Low', explanation: 'Mildly lower than standard reference range, often related to nutritional iron intake.' },
            { name: 'Total Cholesterol', value: '218 mg/dL', referenceRange: '< 200 mg/dL', status: 'Elevated', explanation: 'Slightly above standard baseline.' },
            { name: 'LDL Cholesterol', value: '138 mg/dL', referenceRange: '< 100 mg/dL', status: 'Elevated', explanation: 'Mildly elevated; usually managed with dietary adjustments.' },
            { name: 'Platelets', value: '245,000 /uL', referenceRange: '150,000 - 450,000 /uL', status: 'Normal', explanation: 'Healthy clotting potential.' },
            { name: 'Fasting Blood Sugar', value: '94 mg/dL', referenceRange: '70 - 99 mg/dL', status: 'Normal', explanation: 'Ideal glucose regulation.' }
          ],
          abnormal_flags: ['Hemoglobin is slightly below reference range (11.2 g/dL)', 'LDL Cholesterol is moderately elevated (138 mg/dL)'],
          questions_for_doctor: [
            'Would you recommend an iron supplement or dietary changes for my mild hemoglobin level?',
            'Should we repeat the lipid profile in 3 to 6 months after dietary adjustments?'
          ],
          limitations_and_disclaimer: 'This explanation is generated to assist patient understanding. Reference ranges can vary between testing labs. Please consult Dr. Mehta for formal clinical guidance.'
        },
        abnormal_flags: ['Hemoglobin Low', 'LDL Elevated'],
        is_saved: true,
        created_at: new Date(Date.now() - 86400000).toISOString()
      }
    ]);

    // Seed Doctor Instructions
    setLocal('doctor_instructions', [
      {
        id: 'inst-1',
        user_id: userId,
        doctor_name: 'Dr. V. Mehta (Internal Medicine)',
        category: 'Medicine',
        title: 'Take Iron Chelate with Citrus Juice',
        instruction_text: 'Take 1 tablet daily post breakfast with a glass of orange or lemon water for optimum iron absorption. Avoid tea or milk within 1 hour.',
        priority: 'High',
        is_completed: false,
        due_date: today,
        created_at: new Date().toISOString()
      },
      {
        id: 'inst-2',
        user_id: userId,
        doctor_name: 'Dr. V. Mehta (Internal Medicine)',
        category: 'Diet',
        title: 'Increase Soluble Fiber & Leafy Greens',
        instruction_text: 'Include oats, flaxseeds, spinach, and methi in weekly meals. Limit deep-fried snacks and bakery items to help lower LDL cholesterol.',
        priority: 'Medium',
        is_completed: true,
        completed_at: yesterday,
        due_date: today,
        created_at: new Date().toISOString()
      },
      {
        id: 'inst-3',
        user_id: userId,
        doctor_name: 'Dr. Ananya Ray (Physiotherapy)',
        category: 'Exercise',
        title: 'Brisk Walking & Core Mobility',
        instruction_text: 'Perform 30 minutes of moderate-pace walking 5 days a week, followed by light stretching.',
        priority: 'Medium',
        is_completed: false,
        due_date: today,
        created_at: new Date().toISOString()
      },
      {
        id: 'inst-4',
        user_id: userId,
        doctor_name: 'Dr. V. Mehta',
        category: 'Follow-up',
        title: 'Repeat Lipid & Hemoglobin Panel',
        instruction_text: 'Schedule re-testing in 8 weeks to track progress after dietary adjustments.',
        priority: 'Low',
        is_completed: false,
        due_date: '2026-12-20',
        created_at: new Date().toISOString()
      }
    ]);

    // Seed Medicine Reminders
    setLocal('medicine_reminders', [
      {
        id: 'med-1',
        user_id: userId,
        medicine_name: 'Ferrous Ascorbate + Folic Acid',
        dosage: '100 mg / 1 tablet',
        frequency: 'Once daily (Post Breakfast)',
        reminder_times: ['08:30'],
        start_date: today,
        end_date: '2026-12-30',
        notes: 'Take with lemon water. Do not take with coffee or dairy.',
        is_active: true,
        taken_history: [{ date: today, time: '08:45' }],
        created_at: new Date().toISOString()
      },
      {
        id: 'med-2',
        user_id: userId,
        medicine_name: 'Atorvastatin (Lipitor)',
        dosage: '10 mg',
        frequency: 'Once daily (Bedtime)',
        reminder_times: ['21:30'],
        start_date: today,
        end_date: '2027-01-30',
        notes: 'Take at night after dinner with water.',
        is_active: true,
        taken_history: [],
        created_at: new Date().toISOString()
      },
      {
        id: 'med-3',
        user_id: userId,
        medicine_name: 'Vitamin D3 Cholecalciferol',
        dosage: '60,000 IU',
        frequency: 'Once weekly (Sunday morning)',
        reminder_times: ['10:00'],
        start_date: today,
        end_date: '2026-12-15',
        notes: 'Take with warm milk or a meal containing healthy fats.',
        is_active: true,
        taken_history: [],
        created_at: new Date().toISOString()
      }
    ]);

    // Seed Symptoms
    setLocal('symptoms', [
      {
        id: 'sym-1',
        user_id: userId,
        symptom_name: 'Mild Fatigue / Energy Slump',
        severity: 4,
        logged_at: new Date(Date.now() - 3600000 * 4).toISOString(),
        notes: 'Noticed slight sluggishness in late afternoon. Rested and drank hydration water.',
        body_location: 'General',
        duration: '2 hours'
      },
      {
        id: 'sym-2',
        user_id: userId,
        symptom_name: 'Tension Headache',
        severity: 3,
        logged_at: yesterday + 'T14:30:00Z',
        notes: 'Screen fatigue after working on laptop. Resolved after resting eyes.',
        body_location: 'Forehead',
        duration: '45 mins'
      },
      {
        id: 'sym-3',
        user_id: userId,
        symptom_name: 'Mild Back Stiffness',
        severity: 2,
        logged_at: twoDaysAgo + 'T08:15:00Z',
        notes: 'Stiff morning back, relieved after morning stretch.',
        body_location: 'Lower back',
        duration: '30 mins'
      }
    ]);

    // Seed Recovery Tracking
    setLocal('recovery_tracking', [
      { id: 'rec-1', user_id: userId, recovery_rating: 88, energy_level: 8, pain_level: 2, sleep_quality: 8, notes: 'Feeling refreshed and rested today.', entry_date: today, created_at: today },
      { id: 'rec-2', user_id: userId, recovery_rating: 82, energy_level: 7, pain_level: 3, sleep_quality: 7, notes: 'Good recovery after walking.', entry_date: yesterday, created_at: yesterday },
      { id: 'rec-3', user_id: userId, recovery_rating: 78, energy_level: 6, pain_level: 3, sleep_quality: 6, notes: 'Slight fatigue but improving.', entry_date: twoDaysAgo, created_at: twoDaysAgo },
      { id: 'rec-4', user_id: userId, recovery_rating: 72, energy_level: 6, pain_level: 4, sleep_quality: 6, notes: 'Started new diet plan.', entry_date: threeDaysAgo, created_at: threeDaysAgo },
      { id: 'rec-5', user_id: userId, recovery_rating: 68, energy_level: 5, pain_level: 4, sleep_quality: 5, notes: 'First post-checkup day.', entry_date: new Date(Date.now() - 345600000).toISOString().split('T')[0], created_at: new Date(Date.now() - 345600000).toISOString() }
    ]);

    // Seed Appointments
    setLocal('appointments', [
      {
        id: 'apt-1',
        user_id: userId,
        doctor_name: 'Dr. Vikram Mehta',
        specialty: 'Internal Medicine',
        hospital_clinic: 'CareVista Apex Specialty Clinic, Suite 402',
        appointment_date: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
        appointment_time: '11:30',
        purpose: 'Lipid profile review and routine wellness check',
        status: 'Scheduled',
        questions_for_doctor: '1. Are my cholesterol levels trending positively with diet?\n2. Can I start cardiovascular training without restrictions?',
        followup_notes: 'Bring previous lab report CBC_Lipid_Profile_Nov2026.pdf',
        created_at: new Date().toISOString()
      },
      {
        id: 'apt-2',
        user_id: userId,
        doctor_name: 'Dr. Ananya Ray',
        specialty: 'Physical Therapy',
        hospital_clinic: 'Metro Wellness & Physiotherapy',
        appointment_date: new Date(Date.now() + 86400000 * 12).toISOString().split('T')[0],
        appointment_time: '15:00',
        purpose: 'Ergonomic posture follow-up and lower back flexibility',
        status: 'Scheduled',
        questions_for_doctor: 'Exercises to prevent screen fatigue',
        created_at: new Date().toISOString()
      }
    ]);

    // Seed Care Checklists
    setLocal('care_checklists', [
      { id: 'chk-1', user_id: userId, task_name: 'Morning Iron supplement + Citrus water', task_category: 'Medicine', target_date: today, is_completed: true, completed_at: today + 'T08:50:00Z' },
      { id: 'chk-2', user_id: userId, task_name: '30-minute brisk walk in community park', task_category: 'Activity', target_date: today, is_completed: false },
      { id: 'chk-3', user_id: userId, task_name: 'Drink 2.5 Liters of water throughout the day', task_category: 'Daily Care', target_date: today, is_completed: true, completed_at: today + 'T12:00:00Z' },
      { id: 'chk-4', user_id: userId, task_name: 'Evening bedtime Atorvastatin tablet', task_category: 'Medicine', target_date: today, is_completed: false },
      { id: 'chk-5', user_id: userId, task_name: 'Log evening recovery & sleep score', task_category: 'Symptom Log', target_date: today, is_completed: false }
    ]);

    // Seed Chat History
    setLocal('chat_history', [
      {
        id: 'chat-1',
        user_id: userId,
        sender: 'assistant',
        message: 'Hello Aditi! I am your CareVista AI Healthcare Assistant. I am here to help you understand your medical reports, clarify doctor instructions, and answer everyday health questions in English, Hindi, or Marathi. How can I support your care journey today?',
        language: 'en',
        created_at: new Date(Date.now() - 3600000).toISOString()
      }
    ]);

    // Seed Exercise Preferences
    setLocal('exercise_preferences', [{
      id: 'expref-1',
      user_id: userId,
      fitness_level: 'Beginner',
      exercise_preferences: ['Warm-up', 'Cardio', 'Flexibility', 'Relaxation'],
      available_equipment: ['None', 'Chair', 'Wall', 'Supportive Walking Shoes'],
      physical_limitations: 'Mild occasional lower back stiffness after long desk hours',
      doctor_cleared: true,
      updated_at: new Date().toISOString()
    }]);

    // Seed Exercise Routines
    setLocal('exercise_routines', [
      {
        id: 'rot-1',
        user_id: userId,
        name: 'Gentle Morning Mobility & Circulation',
        routine_name: 'Gentle Morning Mobility & Circulation',
        routine_date: today,
        description: 'Joint-friendly morning starter supporting spinal mobility and circulation.',
        category: 'General Wellness',
        target_duration_mins: 8,
        total_duration: 480,
        is_favorite: true,
        exercises: [
          { id: 'item-1', exerciseId: 'wu-1', exercise_id: 'wu-1', name: 'Gentle Walking in Place', durationSeconds: 120, duration: 120, sequence_order: 1, completion_status: 'completed', category: 'Warm-up' },
          { id: 'item-2', exerciseId: 'wu-2', exercise_id: 'wu-2', name: 'Shoulder Rolls & Chest Openers', durationSeconds: 60, duration: 60, sequence_order: 2, completion_status: 'completed', category: 'Warm-up' },
          { id: 'item-3', exerciseId: 'str-1', exercise_id: 'str-1', name: 'Wall Push-ups', durationSeconds: 60, duration: 60, sequence_order: 3, completion_status: 'pending', category: 'Strength' },
          { id: 'item-4', exerciseId: 'flx-2', exercise_id: 'flx-2', name: 'Cross-Body Shoulder Stretch', durationSeconds: 60, duration: 60, sequence_order: 4, completion_status: 'pending', category: 'Flexibility' },
          { id: 'item-5', exerciseId: 'bal-1', exercise_id: 'bal-1', name: 'Single-Leg Supported Balance', durationSeconds: 60, duration: 60, sequence_order: 5, completion_status: 'pending', category: 'Balance' },
          { id: 'item-6', exerciseId: 'rel-1', exercise_id: 'rel-1', name: 'Diaphragmatic 4-7-8 Deep Breathing', durationSeconds: 120, duration: 120, sequence_order: 6, completion_status: 'pending', category: 'Relaxation' }
        ],
        created_at: new Date().toISOString()
      },
      {
        id: 'rot-2',
        user_id: userId,
        name: 'Heart-Healthy Low-Impact Cardio',
        routine_name: 'Heart-Healthy Low-Impact Cardio',
        routine_date: yesterday,
        description: 'Continuous aerobic activation designed for cardiovascular wellness while protecting hips and knees.',
        category: 'Cardio',
        target_duration_mins: 13,
        total_duration: 780,
        is_favorite: false,
        exercises: [
          { id: 'item-21', exerciseId: 'wu-1', exercise_id: 'wu-1', name: 'Gentle Walking in Place', durationSeconds: 120, duration: 120, sequence_order: 1, completion_status: 'completed', category: 'Warm-up' },
          { id: 'item-22', exerciseId: 'car-1', exercise_id: 'car-1', name: 'Moderate Brisk Walking', durationSeconds: 300, duration: 300, sequence_order: 2, completion_status: 'completed', category: 'Cardio' },
          { id: 'item-23', exerciseId: 'car-3', exercise_id: 'car-3', name: 'Low-Impact Aerobic Stepping', durationSeconds: 180, duration: 180, sequence_order: 3, completion_status: 'completed', category: 'Cardio' },
          { id: 'item-24', exerciseId: 'flx-3', exercise_id: 'flx-3', name: 'Standing Wall Calf Stretch', durationSeconds: 60, duration: 60, sequence_order: 4, completion_status: 'completed', category: 'Flexibility' },
          { id: 'item-25', exerciseId: 'rel-1', exercise_id: 'rel-1', name: 'Diaphragmatic 4-7-8 Deep Breathing', durationSeconds: 120, duration: 120, sequence_order: 5, completion_status: 'completed', category: 'Relaxation' }
        ],
        created_at: new Date().toISOString()
      }
    ]);

    // Seed Exercise History Logs (past 7 days)
    setLocal('exercise_logs', [
      {
        id: 'exlog-1',
        user_id: userId,
        exercise_id: 'wu-1',
        exercise_name: 'Gentle Morning Mobility & Circulation',
        category: 'Warm-up',
        activity_date: today,
        completed_at: today + 'T08:30:00Z',
        duration_minutes: 15,
        duration: 15,
        completion_status: 'Completed',
        user_feedback: 'Moderate',
        notes: 'Self-reported easy-paced morning warm-up.',
        created_at: today + 'T08:30:00Z'
      },
      {
        id: 'exlog-2',
        user_id: userId,
        exercise_id: 'car-1',
        exercise_name: 'Moderate Brisk Walking',
        category: 'Cardio',
        activity_date: yesterday,
        completed_at: yesterday + 'T07:45:00Z',
        duration_minutes: 25,
        duration: 25,
        completion_status: 'Completed',
        user_feedback: 'Moderate',
        notes: 'Walked in community park. Comfortable pace.',
        created_at: yesterday + 'T07:45:00Z'
      },
      {
        id: 'exlog-3',
        user_id: userId,
        exercise_id: 'str-2',
        exercise_name: 'Chair Sit-to-Stands & Wall Push-ups',
        category: 'Strength',
        activity_date: twoDaysAgo,
        completed_at: twoDaysAgo + 'T17:00:00Z',
        duration_minutes: 15,
        duration: 15,
        completion_status: 'Completed',
        user_feedback: 'Easy',
        notes: 'Steady posture focus.',
        created_at: twoDaysAgo + 'T17:00:00Z'
      },
      {
        id: 'exlog-4',
        user_id: userId,
        exercise_id: 'bal-1',
        exercise_name: 'Single-Leg Supported Balance Practice',
        category: 'Balance',
        activity_date: threeDaysAgo,
        completed_at: threeDaysAgo + 'T09:15:00Z',
        duration_minutes: 10,
        duration: 10,
        completion_status: 'Completed',
        user_feedback: 'Easy',
        notes: 'Practiced beside kitchen counter.',
        created_at: threeDaysAgo + 'T09:15:00Z'
      },
      {
        id: 'exlog-5',
        user_id: userId,
        exercise_id: 'rel-1',
        exercise_name: 'Diaphragmatic 4-7-8 Breathing & PMR',
        category: 'Relaxation',
        activity_date: new Date(Date.now() - 345600000).toISOString().split('T')[0],
        completed_at: new Date(Date.now() - 345600000).toISOString(),
        duration_minutes: 15,
        duration: 15,
        completion_status: 'Completed',
        user_feedback: 'Easy',
        notes: 'Evening relaxation session.',
        created_at: new Date(Date.now() - 345600000).toISOString()
      }
    ]);

    localStorage.setItem(STORAGE_PREFIX + 'initialized', 'true');
  }
};

// ==============================================================================
// Unified API Data Service
// Automatically connects to Supabase when configured, or uses persistent local store
// ==============================================================================
export const dataService = {
  // --- Profile ---
  async getProfile(userId) {
    if (isConfigured) {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (!error && data) return data;
    }
    const list = getLocal('profiles', []);
    return list.find(p => p.id === userId) || list[0] || null;
  },

  async updateProfile(userId, updates) {
    if (isConfigured) {
      const { data, error } = await supabase.from('profiles').upsert({ id: userId, ...updates, updated_at: new Date().toISOString() }).select().single();
      if (!error) return data;
    }
    const list = getLocal('profiles', []);
    const idx = list.findIndex(p => p.id === userId);
    const updated = { ...(list[idx] || { id: userId }), ...updates, updated_at: new Date().toISOString() };
    if (idx >= 0) list[idx] = updated; else list.push(updated);
    setLocal('profiles', list);
    return updated;
  },

  // --- Medical Reports ---
  async getReports(userId) {
    if (isConfigured) {
      const { data, error } = await supabase.from('medical_reports').select('*').eq('user_id', userId).order('created_at', { ascending: false });
      if (!error && data) return data;
    }
    return getLocal('medical_reports', []).filter(r => !userId || r.user_id === userId);
  },

  async saveReport(report) {
    if (isConfigured) {
      const { data, error } = await supabase.from('medical_reports').insert(report).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('medical_reports', []);
    const newReport = { id: report.id || 'rep-' + Date.now(), created_at: new Date().toISOString(), ...report };
    list.unshift(newReport);
    setLocal('medical_reports', list);
    return newReport;
  },

  async deleteReport(id, userId) {
    if (isConfigured) {
      await supabase.from('medical_reports').delete().eq('id', id);
    }
    let list = getLocal('medical_reports', []);
    list = list.filter(r => r.id !== id);
    setLocal('medical_reports', list);
    return true;
  },

  // --- Doctor Instructions ---
  async getInstructions(userId) {
    if (isConfigured) {
      const { data, error } = await supabase.from('doctor_instructions').select('*').eq('user_id', userId).order('created_at', { ascending: false });
      if (!error && data) return data;
    }
    return getLocal('doctor_instructions', []).filter(i => !userId || i.user_id === userId);
  },

  async createInstruction(instruction) {
    if (isConfigured) {
      const { data, error } = await supabase.from('doctor_instructions').insert(instruction).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('doctor_instructions', []);
    const newInst = { id: 'inst-' + Date.now(), is_completed: false, created_at: new Date().toISOString(), ...instruction };
    list.unshift(newInst);
    setLocal('doctor_instructions', list);
    return newInst;
  },

  async updateInstruction(id, updates) {
    if (isConfigured) {
      const { data, error } = await supabase.from('doctor_instructions').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('doctor_instructions', []);
    const idx = list.findIndex(i => i.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates, updated_at: new Date().toISOString() };
      setLocal('doctor_instructions', list);
      return list[idx];
    }
    return null;
  },

  async deleteInstruction(id) {
    if (isConfigured) {
      await supabase.from('doctor_instructions').delete().eq('id', id);
    }
    let list = getLocal('doctor_instructions', []);
    list = list.filter(i => i.id !== id);
    setLocal('doctor_instructions', list);
    return true;
  },

  // --- Medicine Reminders ---
  async getMedicineReminders(userId) {
    if (isConfigured) {
      const { data, error } = await supabase.from('medicine_reminders').select('*').eq('user_id', userId).order('created_at', { ascending: false });
      if (!error && data) return data;
    }
    return getLocal('medicine_reminders', []).filter(m => !userId || m.user_id === userId);
  },

  async createMedicineReminder(reminder) {
    if (isConfigured) {
      const { data, error } = await supabase.from('medicine_reminders').insert(reminder).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('medicine_reminders', []);
    const newMed = { id: 'med-' + Date.now(), is_active: true, taken_history: [], created_at: new Date().toISOString(), ...reminder };
    list.unshift(newMed);
    setLocal('medicine_reminders', list);
    return newMed;
  },

  async updateMedicineReminder(id, updates) {
    if (isConfigured) {
      const { data, error } = await supabase.from('medicine_reminders').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('medicine_reminders', []);
    const idx = list.findIndex(m => m.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates, updated_at: new Date().toISOString() };
      setLocal('medicine_reminders', list);
      return list[idx];
    }
    return null;
  },

  async deleteMedicineReminder(id) {
    if (isConfigured) {
      await supabase.from('medicine_reminders').delete().eq('id', id);
    }
    let list = getLocal('medicine_reminders', []);
    list = list.filter(m => m.id !== id);
    setLocal('medicine_reminders', list);
    return true;
  },

  async markMedicineTaken(id) {
    const list = getLocal('medicine_reminders', []);
    const idx = list.findIndex(m => m.id === id);
    const now = new Date();
    const entry = { date: now.toISOString().split('T')[0], time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    if (idx >= 0) {
      const history = Array.isArray(list[idx].taken_history) ? [...list[idx].taken_history, entry] : [entry];
      list[idx].taken_history = history;
      setLocal('medicine_reminders', list);
      if (isConfigured) {
        await supabase.from('medicine_reminders').update({ taken_history: history }).eq('id', id);
      }
      return list[idx];
    }
    return null;
  },

  // --- Symptoms ---
  async getSymptoms(userId) {
    if (isConfigured) {
      const { data, error } = await supabase.from('symptoms').select('*').eq('user_id', userId).order('logged_at', { ascending: false });
      if (!error && data) return data;
    }
    return getLocal('symptoms', []).filter(s => !userId || s.user_id === userId);
  },

  async addSymptom(symptom) {
    if (isConfigured) {
      const { data, error } = await supabase.from('symptoms').insert(symptom).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('symptoms', []);
    const newSym = { id: 'sym-' + Date.now(), logged_at: new Date().toISOString(), created_at: new Date().toISOString(), ...symptom };
    list.unshift(newSym);
    setLocal('symptoms', list);
    return newSym;
  },

  // --- Recovery Tracking ---
  async getRecoveryTracking(userId) {
    if (isConfigured) {
      const { data, error } = await supabase.from('recovery_tracking').select('*').eq('user_id', userId).order('entry_date', { ascending: true });
      if (!error && data) return data;
    }
    const list = getLocal('recovery_tracking', []).filter(r => !userId || r.user_id === userId);
    return list.sort((a, b) => new Date(a.entry_date) - new Date(b.entry_date));
  },

  async saveRecoveryRating(tracking) {
    if (isConfigured) {
      const { data, error } = await supabase.from('recovery_tracking').insert(tracking).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('recovery_tracking', []);
    const newRec = { id: 'rec-' + Date.now(), created_at: new Date().toISOString(), ...tracking };
    list.push(newRec);
    setLocal('recovery_tracking', list);
    return newRec;
  },

  // --- Care Checklists ---
  async getCareChecklists(userId, date) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    if (isConfigured) {
      const { data, error } = await supabase.from('care_checklists').select('*').eq('user_id', userId).eq('target_date', targetDate);
      if (!error && data) return data;
    }
    return getLocal('care_checklists', []).filter(c => (!userId || c.user_id === userId) && (!date || c.target_date === targetDate));
  },

  async toggleChecklistTask(id, isCompleted) {
    if (isConfigured) {
      await supabase.from('care_checklists').update({ is_completed: isCompleted, completed_at: isCompleted ? new Date().toISOString() : null }).eq('id', id);
    }
    const list = getLocal('care_checklists', []);
    const idx = list.findIndex(c => c.id === id);
    if (idx >= 0) {
      list[idx].is_completed = isCompleted;
      list[idx].completed_at = isCompleted ? new Date().toISOString() : null;
      setLocal('care_checklists', list);
      return list[idx];
    }
    return null;
  },

  async addChecklistTask(task) {
    if (isConfigured) {
      const { data, error } = await supabase.from('care_checklists').insert(task).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('care_checklists', []);
    const newTask = { id: 'chk-' + Date.now(), is_completed: false, created_at: new Date().toISOString(), ...task };
    list.push(newTask);
    setLocal('care_checklists', list);
    return newTask;
  },

  // --- Appointments ---
  async getAppointments(userId) {
    if (isConfigured) {
      const { data, error } = await supabase.from('appointments').select('*').eq('user_id', userId).order('appointment_date', { ascending: true });
      if (!error && data) return data;
    }
    return getLocal('appointments', []).filter(a => !userId || a.user_id === userId);
  },

  async createAppointment(appointment) {
    if (isConfigured) {
      const { data, error } = await supabase.from('appointments').insert(appointment).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('appointments', []);
    const newApt = { id: 'apt-' + Date.now(), status: 'Scheduled', created_at: new Date().toISOString(), ...appointment };
    list.push(newApt);
    setLocal('appointments', list);
    return newApt;
  },

  async updateAppointment(id, updates) {
    if (isConfigured) {
      const { data, error } = await supabase.from('appointments').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('appointments', []);
    const idx = list.findIndex(a => a.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates, updated_at: new Date().toISOString() };
      setLocal('appointments', list);
      return list[idx];
    }
    return null;
  },

  async deleteAppointment(id) {
    if (isConfigured) {
      await supabase.from('appointments').delete().eq('id', id);
    }
    let list = getLocal('appointments', []);
    list = list.filter(a => a.id !== id);
    setLocal('appointments', list);
    return true;
  },

  // --- Chat History ---
  async getChatHistory(userId) {
    if (isConfigured) {
      const { data, error } = await supabase.from('chat_history').select('*').eq('user_id', userId).order('created_at', { ascending: true });
      if (!error && data) return data;
    }
    return getLocal('chat_history', []).filter(c => !userId || c.user_id === userId);
  },

  async saveChatMessage(chatMessage) {
    if (isConfigured) {
      const { data, error } = await supabase.from('chat_history').insert(chatMessage).select().single();
      if (!error && data) return data;
    }
    const list = getLocal('chat_history', []);
    const newMsg = { id: 'chat-' + Date.now(), created_at: new Date().toISOString(), ...chatMessage };
    list.push(newMsg);
    setLocal('chat_history', list);
    return newMsg;
  },

  async clearChatHistory(userId) {
    if (isConfigured) {
      await supabase.from('chat_history').delete().eq('user_id', userId);
    }
    setLocal('chat_history', []);
    return true;
  },

  // --- Exercise & Fitness Module ---
  async getExercisePreferences(userId) {
    if (isConfigured) {
      try {
        const { data, error } = await supabase.from('exercise_preferences').select('*').eq('user_id', userId).maybeSingle();
        if (!error && data) return data;
      } catch (e) {
        console.warn('exercise_preferences fetch fallback:', e);
      }
    }
    const list = getLocal('exercise_preferences', []);
    return list.find(p => !userId || p.user_id === userId) || {
      user_id: userId,
      fitness_level: 'Beginner',
      exercise_preferences: ['Warm-up', 'Cardio', 'Flexibility', 'Relaxation'],
      available_equipment: ['None', 'Chair', 'Wall'],
      physical_limitations: '',
      doctor_cleared: true
    };
  },

  async saveExercisePreferences(prefs) {
    const payload = { ...prefs, updated_at: new Date().toISOString() };
    if (isConfigured && prefs.user_id) {
      try {
        const { data, error } = await supabase
          .from('exercise_preferences')
          .upsert(payload, { onConflict: 'user_id' })
          .select()
          .single();
        if (!error && data) return data;
      } catch (e) {
        console.warn('exercise_preferences upsert fallback:', e);
      }
    }
    const list = getLocal('exercise_preferences', []);
    const idx = list.findIndex(p => p.user_id === prefs.user_id);
    const saved = { id: prefs.id || 'expref-' + Date.now(), ...payload };
    if (idx >= 0) list[idx] = saved;
    else list.push(saved);
    setLocal('exercise_preferences', list);
    return saved;
  },

  async getExerciseRoutines(userId) {
    if (isConfigured) {
      try {
        const { data, error } = await supabase.from('exercise_routines').select('*').eq('user_id', userId).order('created_at', { ascending: false });
        if (!error && data) return data;
      } catch (e) {
        console.warn('exercise_routines fetch fallback:', e);
      }
    }
    return getLocal('exercise_routines', []).filter(r => !userId || r.user_id === userId);
  },

  async saveExerciseRoutine(routine) {
    const totalDurationSec = (routine.exercises || []).reduce((sum, item) => sum + (item.durationSeconds || item.duration || 60), 0);
    const normalizedPayload = {
      ...routine,
      name: routine.name || routine.routine_name || 'Daily Exercise Routine',
      routine_name: routine.routine_name || routine.name || 'Daily Exercise Routine',
      routine_date: routine.routine_date || new Date().toISOString().split('T')[0],
      total_duration: totalDurationSec,
      target_duration_mins: Math.max(1, Math.round(totalDurationSec / 60)),
      updated_at: new Date().toISOString()
    };

    if (isConfigured) {
      try {
        const { data, error } = await supabase.from('exercise_routines').upsert(normalizedPayload).select().single();
        if (!error && data) return data;
      } catch (e) {
        console.warn('exercise_routines save fallback:', e);
      }
    }
    const list = getLocal('exercise_routines', []);
    const idx = list.findIndex(r => r.id === normalizedPayload.id);
    const newRoutine = { id: normalizedPayload.id || 'rot-' + Date.now(), created_at: new Date().toISOString(), ...normalizedPayload };
    if (idx >= 0) {
      list[idx] = newRoutine;
    } else {
      list.unshift(newRoutine);
    }
    setLocal('exercise_routines', list);
    return newRoutine;
  },

  async deleteExerciseRoutine(id) {
    if (isConfigured) {
      try {
        await supabase.from('exercise_routines').delete().eq('id', id);
      } catch (e) {
        console.warn('exercise_routines delete fallback:', e);
      }
    }
    let list = getLocal('exercise_routines', []);
    list = list.filter(r => r.id !== id);
    setLocal('exercise_routines', list);
    return true;
  },

  async getExerciseLogs(userId) {
    if (isConfigured) {
      try {
        const { data: histData, error: histErr } = await supabase
          .from('exercise_history')
          .select('*')
          .eq('user_id', userId)
          .order('completed_at', { ascending: true });
        if (!histErr && histData && histData.length > 0) {
          return histData.map(h => ({
            ...h,
            activity_date: h.completed_at ? h.completed_at.split('T')[0] : new Date().toISOString().split('T')[0],
            duration_minutes: h.duration,
            completion_status: 'Completed'
          }));
        }
        const { data, error } = await supabase.from('exercise_logs').select('*').eq('user_id', userId).order('activity_date', { ascending: true });
        if (!error && data) return data;
      } catch (e) {
        console.warn('exercise logs fetch fallback:', e);
      }
    }
    const list = getLocal('exercise_logs', []).filter(l => !userId || l.user_id === userId);
    return list.sort((a, b) => new Date(a.activity_date || a.completed_at) - new Date(b.activity_date || b.completed_at));
  },

  async saveExerciseLog(log) {
    const nowIso = new Date().toISOString();
    const todayDate = nowIso.split('T')[0];
    const durationMins = log.duration_minutes || log.duration || 5;

    if (isConfigured) {
      try {
        const historyInsert = {
          user_id: log.user_id,
          exercise_id: log.exercise_id || null,
          exercise_name: log.exercise_name,
          category: log.category || 'Routine',
          completed_at: log.completed_at || nowIso,
          duration: durationMins,
          user_feedback: log.user_feedback || 'Moderate',
          notes: log.notes || ''
        };
        const { data: histSaved, error: histErr } = await supabase.from('exercise_history').insert(historyInsert).select().single();
        if (!histErr && histSaved) {
          return {
            ...histSaved,
            activity_date: histSaved.completed_at.split('T')[0],
            duration_minutes: histSaved.duration,
            completion_status: 'Completed'
          };
        }
        const { data, error } = await supabase.from('exercise_logs').insert({
          user_id: log.user_id,
          exercise_name: log.exercise_name,
          category: log.category || 'Routine',
          activity_date: log.activity_date || todayDate,
          duration_minutes: durationMins,
          completion_status: log.completion_status || 'Completed',
          user_feedback: log.user_feedback || 'Moderate',
          notes: log.notes || ''
        }).select().single();
        if (!error && data) return data;
      } catch (e) {
        console.warn('exercise log save fallback:', e);
      }
    }

    const list = getLocal('exercise_logs', []);
    const newLog = {
      id: 'exlog-' + Date.now(),
      created_at: nowIso,
      completed_at: nowIso,
      activity_date: log.activity_date || todayDate,
      duration_minutes: durationMins,
      duration: durationMins,
      completion_status: log.completion_status || 'Completed',
      ...log
    };
    list.push(newLog);
    setLocal('exercise_logs', list);
    return newLog;
  }
};
