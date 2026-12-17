/**
 * CareVista Express.js Backend Server
 * Provides RESTful APIs for Patient Records, Exercise & Fitness,
 * and Secure Server-Side Gemini AI Integration backed by Supabase PostgreSQL.
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

// CORS & JSON Body Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN
      ? [process.env.FRONTEND_ORIGIN, 'http://localhost:5173']
      : '*',
    credentials: true
  })
);
app.use(express.json({ limit: '10mb' }));

/**
 * Create a user-scoped Supabase client so PostgreSQL RLS policies remain enforced.
 */
function createUserSupabase(accessToken) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set in backend/.env');
  }
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
    }
  });
}

/**
 * Authentication Middleware: verifies Supabase JWT Bearer token.
 */
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: Missing Bearer access token' });
    }

    const client = createUserSupabase(token);
    const { data, error } = await client.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired session token' });
    }

    req.user = data.user;
    req.supabase = client;
    next();
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Authentication check failed' });
  }
}

/**
 * Helper to invoke Google Gemini REST API from the server securely.
 */
async function callGemini({ systemPrompt, userPrompt, contents, temperature = 0.3, jsonMode = false }) {
  if (!GEMINI_API_KEY) {
    const err = new Error('GEMINI_API_KEY is not configured in backend environment variables.');
    err.status = 500;
    throw err;
  }

  const payload = {
    contents: contents || [
      {
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }]
      }
    ],
    generationConfig: {
      temperature,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {})
    }
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || 'Gemini API request failed');
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return jsonMode ? JSON.parse(text) : text;
}

const LANGUAGE_RULES = {
  en: 'Respond in clear, compassionate English using simple patient-friendly language.',
  hi: 'Respond in respectful, simple and compassionate Hindi (हिंदी भाषा में सरल और स्पष्ट उत्तर दें).',
  mr: 'Respond in respectful, simple and compassionate Marathi (मराठी भाषेत सोप्या आणि स्पष्ट शब्दांत उत्तर द्या).'
};

// ==============================================================================
// 1. ROOT & HEALTH CHECK ROUTES
// ==============================================================================
app.get('/', (req, res) => {
  res.json({
    service: 'CareVista Express Backend API',
    status: 'running',
    healthCheck: '/api/health',
    endpoints: [
      '/api/health',
      '/api/ai/explain-report',
      '/api/ai/chat',
      '/api/ai/recommend-exercise',
      '/api/profile',
      '/api/reports',
      '/api/instructions',
      '/api/reminders',
      '/api/symptoms',
      '/api/recovery',
      '/api/appointments',
      '/api/checklists',
      '/api/exercise/catalog',
      '/api/exercise/preferences',
      '/api/exercise/routines',
      '/api/exercise/history'
    ]
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    service: 'CareVista Express Backend',
    status: 'ok',
    supabaseConfigured: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
    aiConfigured: Boolean(GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
});

// ==============================================================================
// 2. AI ROUTES (Medical Report Explainer, Healthcare Chatbot, Exercise Guidance)
// ==============================================================================
app.post('/api/ai/explain-report', requireAuth, async (req, res) => {
  try {
    const { extractedText, reportTitle, reportCategory, language = 'en' } = req.body;
    if (!extractedText) {
      return res.status(400).json({ error: 'extractedText is required' });
    }

    const langRule = LANGUAGE_RULES[language] || LANGUAGE_RULES.en;
    const systemPrompt = `You are CareVista AI, an empathetic healthcare assistant for patients.
CRITICAL SAFETY RULES:
1. NEVER provide a clinical diagnosis.
2. NEVER prescribe or alter medicines.
3. Explain medical terminology and abbreviations simply, state test values accurately, note lab reference range limits, and advise consulting a doctor.
4. ${langRule}
Return valid JSON matching:
{
  "summary": "Short 2-3 sentence overview",
  "terminology": [{"term": "...", "explanation": "..."}],
  "findings": [{"name": "...", "value": "...", "referenceRange": "...", "status": "Normal | Elevated | Low | Attention | Pending Review", "explanation": "..."}],
  "abnormal_flags": ["..."],
  "questions_for_doctor": ["..."],
  "limitations_and_disclaimer": "..."
}`;

    const parsed = await callGemini({
      systemPrompt,
      userPrompt: `Title: ${reportTitle || 'Medical Report'}\nCategory: ${reportCategory || 'General'}\nText:\n"""\n${extractedText}\n"""`,
      temperature: 0.2,
      jsonMode: true
    });

    res.json({ success: true, data: parsed });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/ai/chat', requireAuth, async (req, res) => {
  try {
    const { messages = [], patientContext, language = 'en' } = req.body;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    const emergencyKeywords = [
      'chest pain', 'shortness of breath', 'severe breathing', 'heart attack',
      'stroke', 'unconscious', 'heavy bleeding', 'anaphylaxis', 'suicide',
      'छाती में दर्द', 'सांस लेने में तकलीफ', 'छातीत दुखणे', 'श्वास घेण्यास त्रास'
    ];
    const lastContent = messages[messages.length - 1]?.content || '';
    const hasEmergencyAlert = emergencyKeywords.some(kw => lastContent.toLowerCase().includes(kw));

    const langRule = LANGUAGE_RULES[language] || LANGUAGE_RULES.en;
    const systemPrompt = `You are CareVista AI, a compassionate healthcare information assistant.
Never diagnose diseases or prescribe medicines. If emergency symptoms appear, immediately urge calling local emergency services (112 / 108 / 911).
${patientContext ? `Patient Context:\n${JSON.stringify(patientContext)}` : ''}
${langRule}`;

    const contents = [
      { role: 'user', parts: [{ text: systemPrompt }] },
      { role: 'model', parts: [{ text: 'Understood. Ready to assist safely.' }] },
      ...messages.map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.content || m.message }]
      }))
    ];

    const reply = await callGemini({ contents, temperature: 0.4 });
    res.json({ success: true, reply, hasEmergencyAlert });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/ai/recommend-exercise', requireAuth, async (req, res) => {
  try {
    const { exerciseContext, language = 'en' } = req.body;
    const langRule = LANGUAGE_RULES[language] || LANGUAGE_RULES.en;

    const systemPrompt = `You are CareVista AI Exercise & General Wellness Guide.
Evaluate uploaded medical report highlights, doctor instructions, age, preferences, and stated limitations.
CRITICAL SAFETY RULES:
1. NEVER diagnose conditions, prescribe treatment, or override doctor instructions.
2. If reports contain concerning findings, doctor notes restrict exercise, or clearance is missing/insufficient, set "requiresDoctorClearance": true and advise consulting a doctor or physiotherapist.
3. Present recommendations strictly as general wellness guidance.
4. ${langRule}
Return valid JSON:
{
  "requiresDoctorClearance": false,
  "safetyNotice": "...",
  "reportInsights": ["..."],
  "recommendations": [{"exerciseId": "...", "reason": "...", "suggestedDurationSeconds": 120, "suggestedRepetitions": "..."}],
  "disclaimer": "..."
}`;

    const parsed = await callGemini({
      systemPrompt,
      userPrompt: JSON.stringify(exerciseContext || {}),
      temperature: 0.2,
      jsonMode: true
    });

    res.json({ success: true, data: parsed });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// ==============================================================================
// 3. SHARED CRUD FACTORY FOR USER-SCOPED TABLES
// ==============================================================================
function registerUserCrudRoutes(basePath, tableName, orderBy = 'created_at', ascending = false) {
  app.get(basePath, requireAuth, async (req, res) => {
    const { data, error } = await req.supabase
      .from(tableName)
      .select('*')
      .eq('user_id', req.user.id)
      .order(orderBy, { ascending });

    if (error) return res.status(400).json({ error: error.message });
    res.json({ data });
  });

  app.post(basePath, requireAuth, async (req, res) => {
    const payload = { ...req.body, user_id: req.user.id };
    const { data, error } = await req.supabase
      .from(tableName)
      .insert(payload)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json({ data });
  });

  app.patch(`${basePath}/:id`, requireAuth, async (req, res) => {
    const { data, error } = await req.supabase
      .from(tableName)
      .update({ ...req.body, updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json({ data });
  });

  app.delete(`${basePath}/:id`, requireAuth, async (req, res) => {
    const { error } = await req.supabase
      .from(tableName)
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ success: true });
  });
}

// Register REST API routes for CareVista modules
registerUserCrudRoutes('/api/reports', 'medical_reports');
registerUserCrudRoutes('/api/instructions', 'doctor_instructions');
registerUserCrudRoutes('/api/reminders', 'medicine_reminders');
registerUserCrudRoutes('/api/symptoms', 'symptoms', 'logged_at', false);
registerUserCrudRoutes('/api/recovery', 'recovery_tracking', 'entry_date', true);
registerUserCrudRoutes('/api/appointments', 'appointments', 'appointment_date', true);
registerUserCrudRoutes('/api/checklists', 'care_checklists', 'target_date', true);
registerUserCrudRoutes('/api/exercise/routines', 'exercise_routines');
registerUserCrudRoutes('/api/exercise/history', 'exercise_history', 'completed_at', false);

// ==============================================================================
// 4. PROFILE & EXERCISE PREFERENCES / CATALOG ROUTES
// ==============================================================================
app.get('/api/profile', requireAuth, async (req, res) => {
  const { data, error } = await req.supabase
    .from('profiles')
    .select('*')
    .eq('id', req.user.id)
    .single();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ data });
});

app.put('/api/profile', requireAuth, async (req, res) => {
  const { data, error } = await req.supabase
    .from('profiles')
    .upsert({ id: req.user.id, ...req.body, updated_at: new Date().toISOString() })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ data });
});

app.get('/api/exercise/catalog', requireAuth, async (req, res) => {
  const { data, error } = await req.supabase.from('exercise_catalog').select('*');
  if (error) return res.status(400).json({ error: error.message });
  res.json({ data });
});

app.get('/api/exercise/preferences', requireAuth, async (req, res) => {
  const { data, error } = await req.supabase
    .from('exercise_preferences')
    .select('*')
    .eq('user_id', req.user.id)
    .maybeSingle();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ data });
});

app.put('/api/exercise/preferences', requireAuth, async (req, res) => {
  const { data, error } = await req.supabase
    .from('exercise_preferences')
    .upsert({ ...req.body, user_id: req.user.id, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    .select()
    .single();
  if (error) return res.status(400).json({ error: error.message });
  res.json({ data });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`CareVista Express backend running at http://localhost:${PORT}`);
});
