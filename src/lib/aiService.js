// CareVista AI Integration Service
import { supabase, isConfigured } from './supabaseClient';
import { EXERCISES } from './exerciseData';

const getGeminiKey = () => {
  return localStorage.getItem('carevista_gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY || '';
};

export const hasAiConfigured = () => {
  return Boolean(getGeminiKey() || isConfigured);
};

// Check for emergency keywords in patient queries
export function detectEmergencyKeywords(text = '') {
  const normalized = text.toLowerCase();
  const emergencyKeywords = [
    'chest pain', 'heart attack', 'shortness of breath', 'cannot breathe', 'difficulty breathing',
    'stroke', 'sudden weakness', 'facial drooping', 'slurred speech', 'unconscious', 'fainted',
    'heavy bleeding', 'severe allergic reaction', 'anaphylaxis', 'suicidal', 'kill myself',
    'छाती में दर्द', 'दिल का दौरा', 'सांस नहीं आ रही', 'बेहोश', 'अत्यधिक रक्तस्राव',
    'छातीत दुखणे', 'हार्ट अटॅक', 'श्वास घेण्यास त्रास', 'बेशुद्ध', 'रक्तस्त्राव'
  ];
  return emergencyKeywords.some(keyword => normalized.includes(keyword));
}

/**
 * Generate medical report explanation using AI
 */
export async function explainMedicalReport({ extractedText, reportTitle, reportCategory = 'General Lab Test', language = 'en' }) {
  const geminiKey = getGeminiKey();

  // Try Supabase Edge Function first if Supabase is configured
  if (isConfigured) {
    try {
      const { data, error } = await supabase.functions.invoke('carevista-ai', {
        body: {
          action: 'explain_report',
          extractedText,
          reportTitle,
          reportCategory,
          language
        }
      });
      if (!error && data?.success && data?.data) {
        return data.data;
      }
    } catch (e) {
      console.warn('Supabase Edge Function failed, trying direct Gemini API...', e);
    }
  }

  // If Gemini API Key is available directly
  if (geminiKey) {
    const langRules = {
      en: 'Explain in simple, empathetic, patient-friendly English.',
      hi: 'हिंदी में सरल, स्पष्ट और सम्मानजनक भाषा में व्याख्या करें।',
      mr: 'मराठीत सोप्या, स्पष्ट आणि संवेदनशील भाषेत समजावून सांगा।'
    };

    const systemPrompt = `You are CareVista AI, a clinical healthcare communicator.
Translate complex medical lab/diagnostic reports into clear, compassionate, and easily understandable language for patients.
MANDATORY SAFETY AND REGULATORY RULES:
1. NEVER diagnose illnesses or diseases.
2. NEVER prescribe, modify, or suggest dosages of any medicines.
3. Clearly explain medical abbreviations (e.g. Hb, WBC, LDL, SGPT, TSH).
4. Accurately extract all test values, standard units, and comparison to provided or standard reference ranges.
5. Highlight abnormal parameters only when supported by valid reference ranges, noting that lab benchmarks vary.
6. Explicitly state the report's diagnostic limitations.
7. Always advise the patient to consult their doctor or specialist for definitive clinical interpretation.
8. ${langRules[language] || langRules.en}

Return ONLY a valid JSON object matching this schema:
{
  "summary": "Clear 2-3 sentence overview of what the test evaluated in simple terms.",
  "terminology": [
    { "term": "Medical Term / Abbreviation", "explanation": "Simple everyday definition" }
  ],
  "findings": [
    { "name": "Parameter Name", "value": "Measured Value with Units", "referenceRange": "Standard Reference Range", "status": "Normal | Elevated | Low | Attention | Pending Review", "explanation": "Simple explanation of this parameter" }
  ],
  "abnormal_flags": ["List of parameters noticeably out of range"],
  "questions_for_doctor": [
    "Suggested question 1 the patient can ask their physician",
    "Suggested question 2"
  ],
  "limitations_and_disclaimer": "This automated analysis is intended for patient education and health literacy. It is not clinical advice. Always consult your doctor for formal diagnosis."
}`;

    const userPrompt = `Medical Report Title: ${reportTitle}
Category: ${reportCategory}
Language: ${language}
Extracted Content:
"""
${extractedText}
"""`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson?.error?.message || 'Gemini API call failed');
      }

      const resData = await response.json();
      const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = JSON.parse(rawText);
      return parsed;
    } catch (apiErr) {
      console.error('Direct Gemini error:', apiErr);
      throw apiErr;
    }
  }

  // Intelligent client-side medical parser fallback when no API key is yet configured
  return parseMedicalReportLocally(extractedText, reportTitle, language);
}

/**
 * Intelligent local clinical parser fallback for demo/offline test
 */
function parseMedicalReportLocally(text, title, language) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const findings = [];
  const abnormal = [];
  const terminology = [
    { term: 'Hemoglobin (Hb)', explanation: 'A protein in red blood cells that transports vital oxygen from your lungs to the rest of your body.' },
    { term: 'WBC (White Blood Cells)', explanation: 'Cells of the immune system that help your body fight infections and inflammation.' },
    { term: 'Platelets', explanation: 'Tiny blood cell fragments that help your blood clot when you have a cut or injury.' },
    { term: 'Lipid Panel', explanation: 'A series of tests measuring fats and cholesterol levels in your bloodstream.' },
    { term: 'Reference Range', explanation: 'The expected bracket of normal values calculated from healthy reference populations.' }
  ];

  // Regex patterns for common lab formats: "Parameter: value unit (range)"
  lines.forEach(line => {
    const match = line.match(/([A-Za-z\s]+)[:\-]\s*([\d\.,]+)\s*([a-zA-Z\/\%μ]+)?/);
    if (match && match[1].length > 2 && match[2]) {
      const paramName = match[1].trim();
      const val = `${match[2]} ${match[3] || ''}`.trim();
      let status = 'Normal';

      if (line.toLowerCase().includes('low') || line.toLowerCase().includes('below')) {
        status = 'Low';
        abnormal.push(`${paramName} (${val}) - Below reference range`);
      } else if (line.toLowerCase().includes('high') || line.toLowerCase().includes('elevated') || line.toLowerCase().includes('above')) {
        status = 'Elevated';
        abnormal.push(`${paramName} (${val}) - Above reference range`);
      }

      findings.push({
        name: paramName,
        value: val,
        referenceRange: 'Standard laboratory benchmark',
        status,
        explanation: `Evaluation for ${paramName}.`
      });
    }
  });

  if (findings.length === 0) {
    findings.push({
      name: 'Extracted Clinical Test',
      value: 'Refer to extracted text',
      referenceRange: 'See laboratory printout',
      status: 'Normal',
      explanation: 'General evaluation of diagnostic parameters.'
    });
  }

  const translations = {
    hi: {
      summary: `यह रिपोर्ट (${title || 'मेडिकल रिपोर्ट'}) आपके स्वास्थ्य मापदंडों का परीक्षण दर्शाती है। मुख्य परीक्षण मान निकाल लिए गए हैं।`,
      disclaimer: 'यह एआई विश्लेषण केवल रोगी की समझ के लिए है और चिकित्सा निदान का विकल्प नहीं है। कृपया अंतिम राय के लिए अपने डॉक्टर से परामर्श करें।',
      questions: [
        'क्या इन परीक्षण परिणामों के आधार पर मेरी जीवनशैली या आहार में किसी बदलाव की आवश्यकता है?',
        'मुझे यह परीक्षण दोबारा कब कराना चाहिए?'
      ]
    },
    mr: {
      summary: `हा अहवाल (${title || 'वैद्यकीय अहवाल'}) आपल्या आरोग्य घटकांचे मूल्यमापन दर्शवतो. चाचणीचे मुख्य निकष खाली सूचीबद्ध केले आहेत.`,
      disclaimer: 'हे एआय स्पष्टीकरण केवळ रुग्णाच्या माहितीसाठी असून वैद्यकीय निदानाचा पर्याय नाही. कृपया अधिक सल्ल्यासाठी आपल्या डॉक्टरांशी संपर्क साधा.',
      questions: [
        'या चाचणीच्या निष्कर्षांवरून मला आहारात काही बदल करावे लागतील का?',
        'पुढील तपासणी कधी करणे आवश्यक आहे?'
      ]
    },
    en: {
      summary: `This report (${title || 'Medical Report'}) evaluates diagnostic markers in your system. Extracted parameters and reference benchmarks are simplified below for your review.`,
      disclaimer: 'CareVista AI explanations are strictly informational and do not constitute clinical diagnosis. Please share these findings with your doctor for professional care.',
      questions: [
        'Do any of these test values warrant changes to my current prescription or daily nutrition?',
        'When would you advise scheduling a follow-up test?'
      ]
    }
  };

  const t = translations[language] || translations.en;

  return {
    summary: t.summary,
    terminology,
    findings: findings.slice(0, 10),
    abnormal_flags: abnormal.length > 0 ? abnormal : ['No overtly flagged abnormalities detected in standard bounds'],
    questions_for_doctor: t.questions,
    limitations_and_disclaimer: t.disclaimer
  };
}

/**
 * AI Healthcare Assistant Chat Handler
 */
export async function sendChatMessage({ messages, patientContext, language = 'en' }) {
  const geminiKey = getGeminiKey();
  const lastMsg = messages[messages.length - 1]?.content || '';
  const isEmergency = detectEmergencyKeywords(lastMsg);

  // If Supabase Edge Function is configured
  if (isConfigured) {
    try {
      const { data, error } = await supabase.functions.invoke('carevista-ai', {
        body: {
          action: 'chat',
          messages,
          patientContext,
          language
        }
      });
      if (!error && data?.success && data?.reply) {
        return {
          reply: data.reply,
          hasEmergencyAlert: data.hasEmergencyAlert || isEmergency
        };
      }
    } catch (e) {
      console.warn('Supabase chat invoke failed, falling back to direct or local...', e);
    }
  }

  // If direct Gemini Key available
  if (geminiKey) {
    const langRules = {
      en: 'Reply in clear, compassionate, and easy-to-understand English.',
      hi: 'सरल, विनम्र और स्पष्ट हिंदी में उत्तर दें (हिंदी लिपि का प्रयोग करें)।',
      mr: 'सोप्या, आदरयुक्त आणि स्पष्ट मराठीत उत्तर द्या (मराठी लिपीचा वापर करा).'
    };

    const systemPrompt = `You are CareVista AI, a friendly, intelligent healthcare assistant.
Your goal is to help patients understand healthcare terminology, navigate general wellness information, understand doctor instructions, and prepare questions for doctor visits.
SAFETY GUIDELINES:
1. NEVER diagnose illnesses or prescribe medicines.
2. If emergency symptoms (e.g. chest pain, heart attack, shortness of breath, sudden numbness, severe bleeding) are detected, immediately advise calling local emergency services (112, 108, or 911).
3. If patient context is provided, personalize your helpful guidance:
${patientContext ? JSON.stringify(patientContext, null, 2) : 'General patient conversation.'}
4. ${langRules[language] || langRules.en}
5. Keep replies well-structured with bullet points where appropriate.`;

    const contents = [
      { role: 'user', parts: [{ text: systemPrompt }] },
      { role: 'model', parts: [{ text: 'Understood. I am CareVista AI, ready to assist with empathetic, safe, and accurate healthcare guidance.' }] }
    ];

    messages.forEach(m => {
      contents.push({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.content || m.message }]
      });
    });

    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: { temperature: 0.4 }
        })
      });

      if (!res.ok) {
        throw new Error('Gemini API chat request failed');
      }

      const resData = await res.json();
      const reply = resData.candidates?.[0]?.content?.parts?.[0]?.text || 'I could not generate an answer at this moment.';
      return { reply, hasEmergencyAlert: isEmergency };
    } catch (e) {
      console.error('Direct Gemini Chat error:', e);
    }
  }

  // Local Healthcare Assistant Fallback
  let reply = '';
  if (isEmergency) {
    if (language === 'hi') {
      reply = '⚠️ **आपातकालीन चेतावनी**: आपने ऐसे लक्षण बताए हैं जो तुरंत चिकित्सकीय ध्यान की मांग करते हैं। कृपया तुरंत अपनी स्थानीय आपातकालीन सेवा (108 / 112) पर कॉल करें या नजदीकी अस्पताल के आपातकालीन वार्ड में जाएं। किसी भी घरेलू नुस्खे के इंतजार में समय न गवाएं।';
    } else if (language === 'mr') {
      reply = '⚠️ **आणीबाणी सूचना**: आपण नमूद केलेली लक्षणे तातडीच्या वैद्यकीय उपचारांची गरज दर्शवतात. कृपया त्वरित 108 किंवा 112 वर कॉल करा अथवा जवळच्या रुग्णालयात जा. वेळ वाया घालवू नका.';
    } else {
      reply = '⚠️ **EMERGENCY WARNING**: You have mentioned symptoms that may require urgent medical care. Please immediately contact your local emergency services (108 / 112 / 911) or proceed to the nearest emergency department without delay.';
    }
    return { reply, hasEmergencyAlert: true };
  }

  // Contextual smart answers for common queries
  const q = lastMsg.toLowerCase();
  if (q.includes('haemoglobin') || q.includes('hemoglobin') || q.includes('एचबी') || q.includes('हिमोग्लोबिन')) {
    if (language === 'hi') {
      reply = '🩸 **हीमोग्लोबिन क्या है?**\n\nहीमोग्लोबिन लाल रक्त कोशिकाओं (RBCs) में मौजूद एक प्रोटीन है जो आपके फेफड़ों से शरीर के सभी अंगों तक ऑक्सीजन पहुंचाता है।\n\n- **सामान्य सीमा**: पुरुषों में लगभग 13.8 - 17.2 g/dL और महिलाओं में 12.1 - 15.1 g/dL।\n- **कम स्तर (एनीमिया)**: थकान, चक्कर आना और कमजोरी पैदा कर सकता है।\n- **डॉक्टर की सलाह**: यदि आपका हीमोग्लोबिन कम है, तो डॉक्टर अक्सर आयरन युक्त आहार (जैसे पालक, दालें, चुकंदर) या सप्लीमेंट की सलाह देते हैं।';
    } else if (language === 'mr') {
      reply = '🩸 **हिमोग्लोबिन म्हणजे काय?**\n\nहिमोग्लोबिन हे लाल रक्तपेशींमधील एक प्रथिन आहे जे फुफ्फुसातून संपूर्ण शरीरास ऑक्सिजन पुरवण्याचे काम करते.\n\n- **सर्वसाधारण पातळी**: पुरुषांमध्ये 13.8 ते 17.2 g/dL आणि स्त्रियांमध्ये 12.1 ते 15.1 g/dL.\n- **कमी पातळी**: थकवा, अशक्तपणा आणि चक्कर येणे अशी लक्षणे दिसू शकतात.\n- आपल्या डॉक्टरांच्या सल्ल्याने आहारात पालेभाज्या आणि लोहाचे प्रमाण वाढवावे.';
    } else {
      reply = '🩸 **What is Hemoglobin?**\n\nHemoglobin is an essential iron-rich protein in red blood cells that transports oxygen from your lungs to tissues and organs across your body.\n\n- **Typical Reference Range**: ~13.8 - 17.2 g/dL for men, ~12.1 - 15.1 g/dL for women (can vary slightly by lab).\n- **Lower Levels**: May indicate mild anemia, leading to fatigue, mild shortness of breath, or pale skin.\n- **Next Steps**: Discuss nutritional iron and vitamin B12 levels with your doctor.';
    }
  } else if (q.includes('cholesterol') || q.includes('कोलेस्ट्रॉल') || q.includes('lipid')) {
    if (language === 'hi') {
      reply = '🫀 **कोलेस्ट्रॉल के बारे में जानकारी:**\n\nकोलेस्ट्रॉल आपके रक्त में पाया जाने वाला वसायुक्त तत्व है:\n- **LDL (खराब कोलेस्ट्रॉल)**: 100 mg/dL से कम होना अच्छा माना जाता है।\n- **HDL (अच्छा कोलेस्ट्रॉल)**: 50 mg/dL से अधिक हृदय के लिए सुरक्षात्मक है।\n- **सलाह**: फाइबर युक्त भोजन (दलिया, हरी सब्जियां) खाएं और तला-भुना कम करें।';
    } else {
      reply = '🫀 **Understanding Your Cholesterol Levels:**\n\nCholesterol is a fat-like substance that supports cellular structure and hormone production:\n- **LDL ("Bad")**: Ideal when below 100 mg/dL. Excess levels can accumulate in artery walls.\n- **HDL ("Good")**: Beneficial when above 50 mg/dL as it helps carry excess cholesterol back to the liver.\n- **Tips**: Regular brisk walking, soluble dietary fiber, and reducing saturated oils help maintain balance.';
    }
  } else if (q.includes('instruction') || q.includes('doctor') || q.includes('निर्देश') || q.includes('सूचना')) {
    reply = language === 'hi' 
      ? '📋 **आपके डॉक्टर के निर्देश:**\n\nआप डैशबोर्ड या "डॉक्टर के निर्देश" टैब में जाकर अपनी सुझाई गई दवाएं, आहार योजना और आगामी फॉलो-अप चेकलिस्ट देख सकते हैं। क्या आप किसी विशिष्ट निर्देश की व्याख्या चाहते हैं?'
      : '📋 **Your Doctor Instructions:**\n\nYou have saved care items in your CareVista checklist, including taking prescribed morning supplements with citrus water, brisk walking 5 days a week, and increasing soluble fiber. Check the "Doctor Instructions" tab to review or mark them complete!';
  } else {
    reply = language === 'hi'
      ? 'नमस्ते! मैं केयरविस्टा स्वास्थ्य सहायक हूँ। आप अपनी मेडिकल रिपोर्ट, दवाओं के समय, परीक्षण के अर्थ या डॉक्टर से मिलने से पहले पूछे जाने वाले सवालों के बारे में पूछ सकते हैं। आप क्या जानना चाहते हैं?'
      : language === 'mr'
      ? 'नमस्कार! मी केअरव्हिस्टा आरोग्य सहाय्यक आहे. आपण आपल्या वैद्यकीय चाचण्या, औषध वेळापत्रक किंवा डॉक्टरांच्या सूचनांविषयी कोणतीही माहिती विचारू शकता.'
      : 'Hello! I am your CareVista AI Healthcare Assistant. You can ask me to explain medical terms, interpret lab test abbreviations, guide you on your doctor instructions, or help formulate questions for your upcoming doctor visit. How can I help you today?';
  }

  return { reply, hasEmergencyAlert: false };
}

/**
 * AI-Assisted Exercise & Fitness Recommendation Engine
 * Strictly follows healthcare safety guardrails
 */
export async function generateExerciseRecommendations({
  fitnessLevel = 'Beginner',
  preferredCategory = 'Warm-up',
  availableTime = 15,
  location = 'Home',
  mobility = 'Standard',
  limitations = '',
  doctorApproved = true,
  language = 'en'
}) {
  // 1. Strict Medical Restriction & Safety Check
  const limitationsLower = (limitations || '').toLowerCase();
  const highRiskKeywords = [
    'surgery', 'fracture', 'hernia', 'angina', 'aneurysm', 'severe pain',
    'torn', 'dislocation', 'unstable', 'bleeding', 'dizziness', 'fainting',
    'सर्जरी', 'ऑपरेशन', 'फ्रैक्चर', 'तीव्र दर्द', 'शस्त्रक्रिया', 'फ्रॅक्चर'
  ];

  const hasHighRiskReported = highRiskKeywords.some(kw => limitationsLower.includes(kw));

  if (!doctorApproved || hasHighRiskReported) {
    const safetyMessages = {
      hi: '⚠️ **चिकित्सीय सुरक्षा सूचना**: आपने हालिया सर्जरी, गंभीर लक्षण अथवा डॉक्टर की पूर्वानुमति न होने की जानकारी दी है। रोगी सुरक्षा नियमों के अनुसार, बिना आपके चिकित्सक अथवा फिजियोथेरेपिस्ट के प्रत्यक्ष परामर्श के व्यक्तिगत व्यायाम योजना बनाना सुरक्षित नहीं है। कृपया पहले अपने डॉक्टर से सलाह लें।',
      mr: '⚠️ **वैद्यकीय सुरक्षा इशारा**: आपण अलीकडील शस्त्रक्रिया किंवा वैद्यकीय निर्बंध नमूद केले आहेत अथवा डॉक्टरांची पूर्वपरवानगी घेतलेली नाही. रुग्ण सुरक्षेसाठी डॉक्टरांच्या किंवा फिजिओथेरपिस्टच्या थेट सल्ल्याशिवाय व्यायाम सुरू करू नका.',
      en: '⚠️ **Clinical Safety Warning**: You have reported medical restrictions, recent surgical recovery, or have not yet received physician clearance for unsupervised exercise. In accordance with clinical safety guidelines, CareVista cannot generate an automated exercise routine. Please consult your physician or physical therapist for a personalized, medically supervised rehabilitation plan.'
    };

    return {
      requiresDoctorClearance: true,
      safetyNotice: safetyMessages[language] || safetyMessages.en,
      recommendation: null
    };
  }

  const geminiKey = getGeminiKey();

  if (geminiKey) {
    const systemPrompt = `You are CareVista AI Exercise & Wellness Coach.
Your goal is to suggest a safe, beginner-to-intermediate general wellness activity routine based on user preferences.
SAFETY RULES:
1. NEVER prescribe physical therapy or clinical rehabilitation without professional guidance.
2. NEVER diagnose joint or musculoskeletal conditions.
3. Suggest appropriate warm-up, core activities, and cool-down.
4. Keep all instructions beginner-friendly, precise, and supportive.
5. Emphasize stopping immediately if pain, breathlessness, or dizziness occurs.
6. Return purely valid JSON with the schema:
{
  "routineTitle": "Descriptive routine title",
  "summary": "2-3 sentences explaining the benefits of this routine",
  "targetDuration": ${availableTime},
  "fitnessLevel": "${fitnessLevel}",
  "warmUp": ["Step 1", "Step 2"],
  "mainExercises": [
    {
      "name": "Exercise Name",
      "category": "Warm-up | Cardio | Strength | Flexibility | Balance | Relaxation",
      "duration": "e.g. 2 minutes or 10 reps",
      "purpose": "Why this is beneficial",
      "instructions": ["Step 1", "Step 2"],
      "precautions": "What to avoid"
    }
  ],
  "coolDown": ["Step 1", "Step 2"],
  "clinicalDisclaimer": "Exercise recommendations are for general wellness. Stop if experiencing pain, dizziness, or chest discomfort."
}`;

    const userPrompt = `User Preferences:
- Fitness Level: ${fitnessLevel}
- Category: ${preferredCategory}
- Available Time: ${availableTime} minutes
- Location: ${location}
- Mobility: ${mobility}
- Minor Notes: ${limitations || 'None'}
- Language: ${language}`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json'
          }
        })
      });

      if (response.ok) {
        const resData = await response.json();
        const rawJson = resData.candidates?.[0]?.content?.parts?.[0]?.text;
        const parsed = JSON.parse(rawJson);
        return {
          requiresDoctorClearance: false,
          recommendation: parsed
        };
      }
    } catch (e) {
      console.warn('Gemini exercise recommendation fallback to local generator', e);
    }
  }

  // Intelligent Local Clinical Generator Fallback
  return {
    requiresDoctorClearance: false,
    recommendation: {
      routineTitle: `${fitnessLevel} ${preferredCategory} & Mobility Flow`,
      summary: `A balanced ${availableTime}-minute wellness routine tailored for ${location.toLowerCase()} practice, emphasizing functional mobility and joint comfort.`,
      targetDuration: availableTime,
      fitnessLevel,
      warmUp: [
        '2 minutes of gentle marching in place with relaxed arm swings',
        '10 backward shoulder rolls while taking slow, deep diaphragmatic breaths'
      ],
      mainExercises: [
        {
          name: preferredCategory === 'Strength' ? 'Wall Push-ups' : preferredCategory === 'Cardio' ? 'Moderate Brisk Walking' : 'Gentle Walking in Place',
          category: preferredCategory,
          duration: `${Math.round(availableTime * 0.4)} minutes`,
          purpose: 'Activates core stabilizing muscles and promotes healthy systemic blood flow.',
          instructions: [
            'Maintain upright posture with shoulders down and relaxed.',
            'Move rhythmically at a comfortable conversational pace.',
            'Focus on smooth breathing through your nose and mouth.'
          ],
          precautions: 'Do not lock your knees or hold your breath.'
        },
        {
          name: preferredCategory === 'Flexibility' ? 'Standing Wall Calf Stretch' : 'Chair Sit-to-Stands (Chair Squats)',
          category: 'Strength',
          duration: `${Math.round(availableTime * 0.3)} minutes`,
          purpose: 'Builds functional lower-limb independence without high velocity impact.',
          instructions: [
            'Stand in front of a stable chair with feet hip-width apart.',
            'Slowly sit back onto the chair with control, then stand up pressing through your heels.'
          ],
          precautions: 'Ensure knees track in line with toes; avoid collapsing inward.'
        },
        {
          name: 'Single-Leg Supported Balance',
          category: 'Balance',
          duration: '2 minutes',
          purpose: 'Improves proprioception, foot stability, and fall resilience.',
          instructions: [
            'Rest fingertips lightly on a sturdy counter or chair back.',
            'Lift one foot slightly off the floor and maintain steady balance for 20 seconds per side.'
          ],
          precautions: 'Keep support hand within one inch of the surface at all times.'
        }
      ],
      coolDown: [
        'Seated hamstring stretch held gently for 30 seconds per leg',
        '2 minutes of 4-7-8 relaxing diaphragmatic breathwork'
      ],
      clinicalDisclaimer: 'Exercise recommendations are intended for general wellness and educational purposes. Stop if experiencing pain, dizziness, or breathlessness.'
    }
  };
}

/**
 * Intelligent Clinical Context-Aware Exercise Recommendation Engine
 * Evaluates uploaded medical reports, doctor instructions, age, limitations, and preferences.
 * Routes through Supabase Edge Function first so API keys stay server-side.
 */
export async function analyzeReportsAndRecommendExercises({
  profile = {},
  reports = [],
  instructions = [],
  preferences = {},
  language = 'en'
}) {
  const limitationsText = (preferences.physical_limitations || '').toLowerCase();
  const doctorCleared = Boolean(preferences.doctor_cleared);
  const fitnessLevel = preferences.fitness_level || 'Beginner';
  const preferredCats = Array.isArray(preferences.exercise_preferences) && preferences.exercise_preferences.length > 0
    ? preferences.exercise_preferences
    : ['Warm-up', 'Flexibility'];
  const availableEquip = Array.isArray(preferences.available_equipment) && preferences.available_equipment.length > 0
    ? preferences.available_equipment
    : ['None', 'Chair', 'Wall'];

  // Combine text from reports and doctor instructions for safety screening
  const reportTextPool = reports.map(r =>
    `${r.report_title || ''} ${r.ai_summary || ''} ${(r.abnormal_flags || []).join(' ')} ${r.extracted_text || ''}`
  ).join(' ').toLowerCase();

  const instructionTextPool = instructions.map(i =>
    `${i.category || ''} ${i.title || ''} ${i.instruction_text || ''}`
  ).join(' ').toLowerCase();

  const combinedClinicalText = `${limitationsText} ${reportTextPool} ${instructionTextPool}`;

  // 1. Screen for acute contraindications, recent surgery, concerning lab markers, or doctor rest orders
  const highRiskIndicators = [
    'surgery', 'post-op', 'postoperative', 'fracture', 'hernia', 'angina', 'chest pain',
    'troponin', 'myocardial', 'aneurysm', 'severe pain', 'torn', 'dislocation', 'unstable',
    'bleeding', 'dizziness', 'syncope', 'fainting', 'vertigo', 'bed rest', 'avoid exercise',
    'no strenuous exertion', 'severe anemia', 'arrhythmia', 'shortness of breath'
  ];

  const triggeredRisk = highRiskIndicators.find(kw => combinedClinicalText.includes(kw));
  const hasInsufficientContext = reports.length === 0 && instructions.length === 0 && !doctorCleared;

  if (!doctorCleared || triggeredRisk || hasInsufficientContext) {
    let reasonText = '';
    if (triggeredRisk) {
      reasonText = `Your profile, doctor notes, or uploaded medical information mentions "${triggeredRisk}". To protect your safety, CareVista will not generate an automated exercise plan.`;
    } else if (hasInsufficientContext) {
      reasonText = 'There is not enough medical-report or physician clearance information available yet to confirm exercise suitability.';
    } else {
      reasonText = 'Physician or physiotherapist clearance has not been confirmed yet.';
    }

    return {
      requiresDoctorClearance: true,
      safetyNotice: `${reasonText} Please consult your doctor or physiotherapist before beginning or modifying physical exercise. Recommendations here are strictly general wellness information, never medical prescriptions.`,
      reportInsights: triggeredRisk
        ? [`Flagged consideration: "${triggeredRisk}" detected in your records or limitations.`]
        : ['Awaiting healthcare professional clearance or clinical context.'],
      recommendations: [],
      disclaimer: 'CareVista does not diagnose conditions, prescribe exercises, or override physician advice.'
    };
  }

  // 2. Build concise clinical summary payload (safe for server Edge Function)
  const reportSummaries = reports.slice(0, 3).map(r => ({
    title: r.report_title,
    date: r.report_date,
    summary: r.ai_summary,
    abnormal_flags: r.abnormal_flags
  }));

  const activeInstructions = instructions.filter(i => !i.is_completed).slice(0, 5).map(i => ({
    doctor: i.doctor_name,
    category: i.category,
    title: i.title,
    text: i.instruction_text
  }));

  // Call Supabase Edge Function first (keeps Gemini API key strictly on backend!)
  if (isConfigured) {
    try {
      const catalogSummary = EXERCISES.map(ex => ({
        id: ex.id,
        name: ex.exercise_name,
        category: ex.category,
        difficulty: ex.difficulty,
        equipment: ex.equipment,
        durationSeconds: ex.durationSeconds,
        repetitions: ex.repetitions
      }));

      const { data, error } = await supabase.functions.invoke('carevista-ai', {
        body: {
          action: 'recommend_exercise',
          language,
          exerciseContext: {
            age: profile?.age || 'Not specified',
            preferences: { fitnessLevel, preferredCats, availableEquip, physical_limitations: preferences.physical_limitations },
            reports: reportSummaries,
            doctorInstructions: activeInstructions,
            catalog: catalogSummary
          }
        }
      });

      if (!error && data?.success && data?.data) {
        const edgeRes = data.data;
        if (edgeRes.requiresDoctorClearance) {
          return edgeRes;
        }
        const hydrated = (edgeRes.recommendations || [])
          .map(rec => {
            const fullEx = EXERCISES.find(e => e.id === rec.exerciseId);
            if (!fullEx) return null;
            return {
              ...fullEx,
              reason: rec.reason,
              suggestedDurationSeconds: rec.suggestedDurationSeconds || fullEx.durationSeconds,
              suggestedRepetitions: rec.suggestedRepetitions || fullEx.repetitions
            };
          })
          .filter(Boolean);

        if (hydrated.length > 0) {
          return {
            requiresDoctorClearance: false,
            safetyNotice: edgeRes.safetyNotice || 'Suggested as general wellness guidance aligned with your available records.',
            reportInsights: edgeRes.reportInsights || [],
            recommendations: hydrated,
            disclaimer: edgeRes.disclaimer || 'General wellness guidance only; consult your physician for clinical advice.'
          };
        }
      }
    } catch (e) {
      console.warn('Edge Function recommend_exercise unavailable, using local intelligent clinical matcher.', e);
    }
  }

  // 3. Intelligent Local Clinical Wellness Matcher Fallback (No API keys exposed in frontend!)
  const insights = [];
  const prioritizedIds = new Map();

  // Inspect Medical Reports
  if (reportTextPool.includes('hemoglobin') && (reportTextPool.includes('low') || reportTextPool.includes('11.'))) {
    insights.push('Medical report notes mildly lower hemoglobin: emphasizing gentle pacing, warm-ups, and breathwork to avoid overexertion.');
    prioritizedIds.set('wu-1', 'Gentle pacing respects mild hemoglobin/fatigue findings.');
    prioritizedIds.set('rel-1', 'Supports calm oxygenation and post-movement recovery.');
  }
  if (reportTextPool.includes('ldl') || reportTextPool.includes('cholesterol') || reportTextPool.includes('triglyceride')) {
    insights.push('Lipid markers noted in report: steady, low-impact aerobic movement supports general cardiovascular wellness.');
    prioritizedIds.set('car-1', 'Steady low-impact walking supports cardiovascular lipid health.');
  }
  if (reportTextPool.includes('vitamin d') || reportTextPool.includes('tsh') || reportTextPool.includes('thyroid')) {
    insights.push('Metabolic/thyroid panel detected: balanced functional strength and flexibility help maintain daily energy.');
    prioritizedIds.set('str-2', 'Controlled chair squats support functional leg strength gently.');
  }

  // Inspect Doctor Instructions
  instructions.forEach(inst => {
    const txt = `${inst.title} ${inst.instruction_text}`.toLowerCase();
    if (inst.category === 'Exercise' || txt.includes('walk') || txt.includes('stretch') || txt.includes('mobility')) {
      insights.push(`Doctor instruction aligned: "${inst.title}" (${inst.doctor_name || 'Physician'}).`);
      if (txt.includes('walk')) {
        prioritizedIds.set('car-1', `Aligned with doctor instruction: "${inst.title}".`);
      }
      if (txt.includes('stretch') || txt.includes('mobility') || txt.includes('posture')) {
        prioritizedIds.set('wu-2', `Supports upper-back and posture mobility from "${inst.title}".`);
        prioritizedIds.set('flx-1', `Gentle seated flexibility complementary to "${inst.title}".`);
      }
    }
  });

  // Inspect Age & Limitations
  if (profile?.age && Number(profile.age) >= 55) {
    insights.push(`Age-appropriate consideration (${profile.age} yrs): prioritizing joint-friendly stability and balance support.`);
    prioritizedIds.set('bal-1', 'Supported balance helps preserve stability and fall confidence.');
  }
  if (limitationsText.includes('back') || limitationsText.includes('stiff') || limitationsText.includes('desk')) {
    insights.push('Stated mobility focus: prioritizing gentle seated hamstring and upper-back release.');
    prioritizedIds.set('flx-1', 'Relieves hamstring tension without lumbar strain.');
    prioritizedIds.set('wu-2', 'Opens chest and eases neck/shoulder tension.');
  }
  if (limitationsText.includes('knee') || limitationsText.includes('joint')) {
    insights.push('Joint sensitivity noted: favoring seated mobility and wall-supported exercises.');
    prioritizedIds.set('wu-3', 'Non-weight-bearing seated ankle mobility.');
    prioritizedIds.set('str-1', 'Upright wall push-ups keep knees unloaded.');
  }

  if (insights.length === 0) {
    insights.push('Matched to your saved fitness level, preferred categories, and available equipment for general wellness.');
  }

  // Rank catalog exercises
  const scored = EXERCISES.map(ex => {
    let score = 0;
    let reason = prioritizedIds.get(ex.id) || '';

    if (prioritizedIds.has(ex.id)) score += 50;
    if (preferredCats.includes(ex.category)) {
      score += 20;
      if (!reason) reason = `Matches your preferred category (${ex.category}) at ${fitnessLevel} level.`;
    }
    if (fitnessLevel === 'Beginner' && ex.difficulty === 'Beginner') score += 15;
    if (fitnessLevel !== 'Beginner' && ex.difficulty === 'Intermediate') score += 10;

    const eqLower = (ex.equipment || 'None').toLowerCase();
    const hasEquip = eqLower === 'none' || availableEquip.some(eq => eqLower.includes(eq.toLowerCase()));
    if (hasEquip) score += 10;
    else score -= 30;

    if (!reason) reason = `Gentle ${ex.category.toLowerCase()} option suitable for general home wellness.`;

    return { ex, score, reason };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ ex, reason }) => ({
      ...ex,
      reason,
      suggestedDurationSeconds: ex.durationSeconds,
      suggestedRepetitions: ex.repetitions
    }));

  return {
    requiresDoctorClearance: false,
    safetyNotice: 'General wellness suggestions informed by your uploaded medical report highlights, doctor care items, and personal preferences.',
    reportInsights: insights,
    recommendations: scored,
    disclaimer: 'Recommendations are general wellness guidance only, not medical prescriptions. Follow your doctor’s restrictions and stop if discomfort occurs.'
  };
}
