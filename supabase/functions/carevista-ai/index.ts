// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This Supabase Edge Function securely invokes the Gemini API without exposing keys to the client.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({
          error: "GEMINI_API_KEY is not configured in Supabase Edge Function secrets. Please configure it in your Supabase dashboard or Edge Function secrets.",
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { action, extractedText, reportTitle, reportCategory, messages, patientContext, exerciseContext, language = "en" } = await req.json();

    const langInstructions = {
      en: "Respond in clear, compassionate English using simple patient-friendly language.",
      hi: "Respond in respectful, simple and compassionate Hindi (हिंदी भाषा में सरल और स्पष्ट उत्तर दें).",
      mr: "Respond in respectful, simple and compassionate Marathi (मराठी भाषेत सोप्या आणि स्पष्ट शब्दांत उत्तर द्या).",
    };

    const chosenLangRule = langInstructions[language] || langInstructions.en;

    if (action === "explain_report") {
      const systemPrompt = `You are CareVista AI, an empathetic and highly professional healthcare assistant for patients.
Your role is to explain medical laboratory and diagnostic reports in simple, patient-friendly language.
CRITICAL SAFETY & MEDICAL RULES:
1. NEVER provide a definitive clinical diagnosis.
2. NEVER prescribe, recommend changing, or suggest dosages of any medicines.
3. Explain medical terminology and abbreviations in plain terms.
4. Present test values and units accurately.
5. Identify potentially abnormal values ONLY when supported by standard or provided reference ranges, stating clearly that reference ranges vary between laboratories.
6. Clearly highlight limitations of the report and of AI analysis.
7. Always advise consulting a licensed physician or the prescribing healthcare provider for clinical evaluation.
8. ${chosenLangRule}

You must return valid JSON with the following structure:
{
  "summary": "Short 2-3 sentence overview of what the test evaluated in simple terms.",
  "terminology": [
    { "term": "Medical term", "explanation": "Simple explanation" }
  ],
  "findings": [
    { "name": "Parameter name", "value": "measured value with units", "referenceRange": "typical range", "status": "Normal | Elevated | Low | Attention | Pending Review", "explanation": "Simple meaning" }
  ],
  "abnormal_flags": ["Any parameter that is significantly outside normal range or flagged"],
  "questions_for_doctor": [
    "Suggested question 1 the patient can ask their doctor during their next visit",
    "Suggested question 2"
  ],
  "limitations_and_disclaimer": "This AI explanation is for educational purposes only and does not constitute medical diagnosis or advice. Always consult your doctor."
}`;

      const userPrompt = `Please explain the following medical report:
Title: ${reportTitle || "Medical Report"}
Category: ${reportCategory || "General Diagnostic"}
Extracted Text:
"""
${extractedText}
"""

Ensure response is valid pure JSON with the schema described.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }]
            }
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json"
          }
        })
      });

      const geminiData = await response.json();
      if (!response.ok) {
        throw new Error(geminiData?.error?.message || "Failed to call Gemini API");
      }

      const rawJson = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = JSON.parse(rawJson);

      return new Response(JSON.stringify({ success: true, data: parsed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "chat") {
      // Chatbot logic
      const emergencyKeywords = [
        "chest pain", "shortness of breath", "severe breathing", "heart attack", "stroke", 
        "unconscious", "heavy bleeding", "anaphylaxis", "suicide", "छाती में दर्द", "सांस लेने में तकलीफ",
        "छातीत दुखणे", "श्वास घेण्यास त्रास"
      ];

      const lastUserMsg = messages[messages.length - 1]?.content || "";
      const isEmergency = emergencyKeywords.some(kw => lastUserMsg.toLowerCase().includes(kw));

      const systemPrompt = `You are CareVista AI, a friendly, intelligent healthcare assistant.
Your goal is to help patients understand healthcare terminology, navigate general wellness information, understand their doctor instructions, and prepare questions for doctor visits.
SAFETY GUIDELINES:
1. Never diagnose illnesses.
2. Never prescribe or alter medications.
3. If emergency symptoms (e.g., severe chest pain, sudden numbness, severe difficulty breathing) are mentioned, IMMEDIATELY urge the user to call local emergency services (e.g., 911 / 112 / 108) or go to the nearest emergency department.
4. Always maintain patient context if provided:
${patientContext ? `Patient Context:\n${JSON.stringify(patientContext, null, 2)}` : "No specific patient context provided."}
5. ${chosenLangRule}
6. Keep responses clear, warm, structured, and easy to read with bullet points when helpful.`;

      const contents = [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "Understood. I am CareVista AI, ready to assist with clear, compassionate, and safe healthcare information." }] }
      ];

      for (const msg of messages) {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.content || msg.message }]
        });
      }

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.4,
          }
        })
      });

      const geminiData = await response.json();
      if (!response.ok) {
        throw new Error(geminiData?.error?.message || "Failed to call Gemini API");
      }

      const reply = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "I apologize, but I could not formulate a response at this time.";

      return new Response(JSON.stringify({ 
        success: true, 
        reply,
        hasEmergencyAlert: isEmergency 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "recommend_exercise") {
      const systemPrompt = `You are CareVista AI Exercise & General Wellness Guide.
Your role is to review the patient's uploaded medical report summaries, doctor instructions, age range, fitness level, available equipment, and physical limitations to suggest safe, general wellness exercises from the provided CareVista Exercise Catalog.

CRITICAL CLINICAL SAFETY RULES:
1. NEVER diagnose conditions, prescribe clinical treatment, or override any doctor's instruction.
2. NEVER assume every exercise is safe based solely on a lab report.
3. If medical report findings are concerning (e.g., severe anemia, cardiac/troponin warning, acute fracture, severe pain, uncontrolled hypertension, recent surgery), OR doctor instructions restrict physical activity, OR information is insufficient with unconfirmed clearance, set "requiresDoctorClearance": true and advise consulting their doctor or physiotherapist instead of recommending exercises.
4. Present all approved suggestions strictly as general wellness guidance, not medical advice.
5. ${chosenLangRule}

Return valid JSON matching this schema:
{
  "requiresDoctorClearance": false,
  "safetyNotice": "Notice explaining any precautions or why physician guidance is needed",
  "reportInsights": ["Concise observation from medical reports/doctor instructions affecting movement choice"],
  "recommendations": [
    {
      "exerciseId": "exact id from catalog e.g. wu-1",
      "reason": "Why this matches the user's report, doctor guidance, and preferences",
      "suggestedDurationSeconds": 120,
      "suggestedRepetitions": "e.g. 8-10 slow reps"
    }
  ],
  "disclaimer": "General wellness guidance only. Consult your physician or physiotherapist before starting new routines."
}`;

      const userPrompt = `Analyze the following patient context and choose up to 4 suitable general wellness exercises from the catalog:
${JSON.stringify(exerciseContext || {}, null, 2)}`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json"
          }
        })
      });

      const geminiData = await response.json();
      if (!response.ok) {
        throw new Error(geminiData?.error?.message || "Failed to call Gemini API");
      }

      const rawJson = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = JSON.parse(rawJson);

      return new Response(JSON.stringify({ success: true, data: parsed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message || "An internal error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
