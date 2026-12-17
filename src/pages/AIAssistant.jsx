import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { sendChatMessage } from '../lib/aiService';
import { useNotifications } from '../context/NotificationContext';
import {
  Bot,
  Send,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Globe,
  HelpCircle,
  ShieldCheck,
  FileText,
  User,
  HeartPulse,
  PhoneCall
} from 'lucide-react';

export default function AIAssistant() {
  const { t, i18n } = useTranslation();
  const { user, profile } = useAuth();
  const { showToast } = useNotifications();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedLang, setSelectedLang] = useState(i18n.language || 'en');
  const [emergencyWarning, setEmergencyWarning] = useState(null);
  const [patientContext, setPatientContext] = useState(null);

  const messagesEndRef = useRef(null);

  const suggestedQuestions = [
    { label: 'What is haemoglobin?', q: 'What is haemoglobin and what causes low or high levels?' },
    { label: 'What does a blood test measure?', q: 'What does a comprehensive blood test evaluate in simple terms?' },
    { label: 'Explain common medical abbreviations', q: 'Explain common medical abbreviations like CBC, LDL, HDL, TSH, and BP.' },
    { label: 'Help me understand my uploaded report', q: 'Can you summarize and explain the key findings in my latest uploaded medical report?' },
    { label: 'Explain my saved doctor instructions', q: 'Please explain the rationale behind my saved doctor care instructions and daily checklist.' },
    { label: 'How can I prepare questions for doctor visit?', q: 'How can I effectively organize questions to ask my doctor during our next appointment?' }
  ];

  useEffect(() => {
    loadChatData();
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const loadChatData = async () => {
    if (!user) return;
    try {
      const [history, reports, instructions, medicines] = await Promise.all([
        dataService.getChatHistory(user.id),
        dataService.getReports(user.id),
        dataService.getInstructions(user.id),
        dataService.getMedicineReminders(user.id)
      ]);

      setPatientContext({
        patientName: profile?.full_name || 'Patient',
        recentReports: reports.slice(0, 2).map(r => ({ title: r.report_title, summary: r.ai_summary })),
        instructions: instructions.map(i => ({ title: i.title, category: i.category })),
        medicines: medicines.filter(m => m.is_active).map(m => ({ name: m.medicine_name, dosage: m.dosage, frequency: m.frequency }))
      });

      if (history && history.length > 0) {
        setMessages(history);
      } else {
        // Initial welcome message
        const initial = {
          id: 'init-msg',
          user_id: user.id,
          sender: 'assistant',
          message: i18n.language === 'hi'
            ? 'नमस्ते! मैं केयरविस्टा एआई स्वास्थ्य सहायक हूँ। आप अपनी मेडिकल रिपोर्ट, डॉक्टर के निर्देश या सामान्य स्वास्थ्य प्रश्न पूछ सकते हैं। मैं आपकी क्या मदद करूँ?'
            : i18n.language === 'mr'
            ? 'नमस्कार! मी केअरव्हिस्टा एआय आरोग्य सहाय्यक आहे. आपण आपल्या वैद्यकीय चाचण्या किंवा आरोग्यासंबंधी प्रश्न विचारू शकता.'
            : 'Hello! I am CareVista AI, your dedicated healthcare assistant. I can help clarify medical terms in your reports, review doctor care instructions, or assist you in preparing questions for your next doctor appointment. What would you like to explore today?',
          language: selectedLang,
          created_at: new Date().toISOString()
        };
        setMessages([initial]);
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
    }
  };

  const handleLanguageChange = (lang) => {
    setSelectedLang(lang);
    i18n.changeLanguage(lang);
    localStorage.setItem('carevista_lang', lang);
  };

  const handleSend = async (customPrompt) => {
    const textToSend = customPrompt || input;
    if (!textToSend.trim() || loading) return;

    const userMessage = {
      id: 'usr-' + Date.now(),
      user_id: user.id,
      sender: 'user',
      message: textToSend.trim(),
      language: selectedLang,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Save user message to database
      await dataService.saveChatMessage(userMessage);

      const conversationPayload = messages.map(m => ({ sender: m.sender, content: m.message }));
      conversationPayload.push({ sender: 'user', content: textToSend.trim() });

      const res = await sendChatMessage({
        messages: conversationPayload,
        patientContext,
        language: selectedLang
      });

      if (res.hasEmergencyAlert) {
        setEmergencyWarning(res.reply);
      } else {
        setEmergencyWarning(null);
      }

      const aiMessage = {
        id: 'ai-' + Date.now(),
        user_id: user.id,
        sender: 'assistant',
        message: res.reply,
        language: selectedLang,
        has_emergency_alert: res.hasEmergencyAlert,
        created_at: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMessage]);
      await dataService.saveChatMessage(aiMessage);
    } catch (err) {
      console.error('Chat error:', err);
      showToast('Error communicating with AI assistant', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    if (window.confirm('Clear all conversation history?')) {
      await dataService.clearChatHistory(user.id);
      setMessages([]);
      setEmergencyWarning(null);
      showToast('Chat history cleared', 'info');
      loadChatData();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Title & Language Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Bot className="w-7 h-7 text-teal-600" />
            <span>{t('assistant.title')}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {t('assistant.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Language Selector */}
          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-2xs">
            <button
              onClick={() => handleLanguageChange('en')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedLang === 'en' ? 'bg-medical-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              onClick={() => handleLanguageChange('hi')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedLang === 'hi' ? 'bg-medical-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिंदी
            </button>
            <button
              onClick={() => handleLanguageChange('mr')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedLang === 'mr' ? 'bg-medical-600 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              मराठी
            </button>
          </div>

          {/* Clear Chat Button */}
          <button
            onClick={handleClearChat}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
            title={t('assistant.clearChat')}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Emergency Disclaimer Alert */}
      {emergencyWarning && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 text-rose-950 flex items-start space-x-3 shadow-sm animate-pulse">
          <PhoneCall className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <h4 className="font-bold text-sm text-rose-900 mb-0.5">Emergency Triage Alert</h4>
            <p className="leading-relaxed">{emergencyWarning}</p>
          </div>
        </div>
      )}

      {/* Main Chat Interface */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-card flex flex-col h-[650px] overflow-hidden">
        {/* Suggested Questions Pill Carousel */}
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center space-x-2 overflow-x-auto text-xs no-scrollbar">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">
            Suggested:
          </span>
          {suggestedQuestions.map((sq, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(sq.q)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full bg-white hover:bg-medical-50 border border-slate-200 hover:border-medical-300 text-slate-700 hover:text-medical-700 text-xs font-medium transition-all shadow-2xs"
            >
              {sq.label}
            </button>
          ))}
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start space-x-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender !== 'user' && (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-medical-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <Bot className="w-5 h-5" />
                </div>
              )}

              <div
                className={`max-w-[80%] rounded-2xl p-4 text-xs md:text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-r from-medical-600 to-teal-600 text-white shadow-xs rounded-tr-none'
                    : m.has_emergency_alert
                    ? 'bg-rose-50 border border-rose-300 text-rose-950 rounded-tl-none shadow-xs'
                    : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-none shadow-xs'
                }`}
              >
                <div className="whitespace-pre-line font-normal">{m.message}</div>
                <div
                  className={`text-[10px] mt-2 flex items-center justify-end space-x-1 ${
                    m.sender === 'user' ? 'text-medical-200' : 'text-slate-400'
                  }`}
                >
                  <span>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              {m.sender === 'user' && (
                <div className="w-9 h-9 rounded-xl bg-medical-100 text-medical-800 font-bold flex items-center justify-center text-xs flex-shrink-0 shadow-xs">
                  {profile?.full_name?.charAt(0) || 'P'}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-start space-x-3">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 text-xs text-slate-500 shadow-xs flex items-center space-x-2">
                <div className="w-2 h-2 bg-medical-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce delay-150" />
                <div className="w-2 h-2 bg-softgreen-500 rounded-full animate-bounce delay-300" />
                <span className="text-slate-400 ml-1">CareVista AI is synthesizing medical guidance...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-slate-100">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('assistant.placeholder')}
              className="flex-1 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-medical-600 to-teal-600 hover:from-medical-700 hover:to-teal-700 text-white font-bold text-sm shadow-md disabled:opacity-50 transition-all flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t('assistant.send')}</span>
            </button>
          </form>

          <div className="flex items-center justify-between mt-2.5 text-[11px] text-slate-400 px-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              Non-diagnostic healthcare assistant • Educational purposes only
            </span>
            <span>Emergency: 112 / 108</span>
          </div>
        </div>
      </div>
    </div>
  );
}
