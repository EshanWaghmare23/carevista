import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Bot, X, Send, Sparkles, AlertTriangle, ShieldCheck, Minimize2, Maximize2 } from 'lucide-react';
import { sendChatMessage } from '../../lib/aiService';
import { useAuth } from '../../context/AuthContext';

export default function FloatingChatWidget() {
  const { t, i18n } = useTranslation();
  const { profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [emergencyAlert, setEmergencyAlert] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'init-1',
      sender: 'assistant',
      text: 'Hi! I am CareVista AI. How can I assist you with your health reports, exercise guidance, or daily care right now?',
      time: 'Now'
    }
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    const userMsg = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const chatPayload = messages.map(m => ({ sender: m.sender, content: m.text }));
      chatPayload.push({ sender: 'user', content: userText });

      const res = await sendChatMessage({
        messages: chatPayload,
        patientContext: { patientName: profile?.full_name || 'Patient' },
        language: i18n.language || 'en'
      });

      if (res.hasEmergencyAlert) {
        setEmergencyAlert(res.reply);
      }

      setMessages(prev => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          sender: 'assistant',
          text: res.reply,
          hasEmergency: res.hasEmergencyAlert,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          sender: 'assistant',
          text: 'I encountered an issue processing your query. Please try again.',
          time: 'Now'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Floating Toggle Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="group flex items-center space-x-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-medical-600 via-teal-600 to-teal-700 text-white shadow-xl hover:shadow-2xl transition-all duration-300 font-semibold text-sm border-2 border-white/50"
            aria-label="Open CareVista AI Assistant"
          >
            <div className="relative">
              <Bot className="w-5 h-5 text-white" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full" />
            </div>
            <span className="hidden sm:inline">Ask CareVista AI</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Expanded Chat Drawer with Framer Motion */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="w-[92vw] sm:w-96 h-[520px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-gradient-to-r from-medical-600 via-teal-600 to-teal-700 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-sm leading-tight">CareVista AI</h4>
                  <p className="text-[11px] text-teal-100 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full inline-block" />
                    Healthcare & Mobility Assistant
                  </p>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Emergency Alert Banner if detected */}
            {emergencyAlert && (
              <div className="p-2.5 bg-rose-50 border-b border-rose-200 flex items-start space-x-2 text-rose-900 text-xs">
                <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold">Medical Alert: </span>
                  If symptoms are critical, dial 112 / 108 immediately.
                </div>
              </div>
            )}

            {/* Conversation Area */}
            <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-slate-50/70 text-xs">
              {messages.map(m => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-medical-600 text-white rounded-br-none'
                        : m.hasEmergency
                        ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-bl-none'
                        : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-none'
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>
                    <span className={`block text-[9px] mt-1 text-right ${m.sender === 'user' ? 'text-medical-200' : 'text-slate-400'}`}>
                      {m.time}
                    </span>
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-2 text-slate-500 flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 bg-medical-500 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce delay-100" />
                    <div className="w-1.5 h-1.5 bg-softgreen-500 rounded-full animate-bounce delay-200" />
                    <span className="text-[11px] text-slate-400 ml-1">Analyzing...</span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-1.5 bg-slate-100/70 border-t border-slate-200/60 flex items-center gap-1.5 overflow-x-auto text-[11px] no-scrollbar">
              <button
                onClick={() => { setInput('Suggest a 15-minute gentle mobility routine'); }}
                className="flex-shrink-0 px-2.5 py-1 bg-white rounded-full border border-slate-200 text-slate-600 hover:text-medical-600 hover:border-medical-200"
              >
                15-min Mobility?
              </button>
              <button
                onClick={() => { setInput('Explain normal hemoglobin levels'); }}
                className="flex-shrink-0 px-2.5 py-1 bg-white rounded-full border border-slate-200 text-slate-600 hover:text-medical-600 hover:border-medical-200"
              >
                Hemoglobin?
              </button>
              <button
                onClick={() => { setInput('What does LDL cholesterol mean?'); }}
                className="flex-shrink-0 px-2.5 py-1 bg-white rounded-full border border-slate-200 text-slate-600 hover:text-medical-600 hover:border-medical-200"
              >
                LDL Cholesterol?
              </button>
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-slate-100 flex items-center space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('assistant.placeholder')}
                className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-medical-500 focus:bg-white transition-all"
              />
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2 rounded-xl bg-medical-600 text-white disabled:opacity-50 hover:bg-medical-700 transition-colors shadow-xs"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
