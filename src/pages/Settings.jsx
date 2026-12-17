import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '../context/NotificationContext';
import { isConfigured } from '../lib/supabaseClient';
import { hasAiConfigured } from '../lib/aiService';
import {
  Settings as SettingsIcon,
  Globe,
  Bell,
  Key,
  Database,
  CheckCircle2,
  AlertTriangle,
  Save,
  Shield,
  HelpCircle,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { showToast, requestBrowserPermission } = useNotifications();

  // Settings State
  const [supabaseUrl, setSupabaseUrl] = useState(
    localStorage.getItem('carevista_supabase_url') || import.meta.env.VITE_SUPABASE_URL || ''
  );
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(
    localStorage.getItem('carevista_supabase_anon_key') || import.meta.env.VITE_SUPABASE_ANON_KEY || ''
  );
  const [geminiApiKey, setGeminiApiKey] = useState(
    localStorage.getItem('carevista_gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY || ''
  );

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleSaveApiKeys = (e) => {
    e.preventDefault();
    if (supabaseUrl) localStorage.setItem('carevista_supabase_url', supabaseUrl.trim());
    if (supabaseAnonKey) localStorage.setItem('carevista_supabase_anon_key', supabaseAnonKey.trim());
    if (geminiApiKey) localStorage.setItem('carevista_gemini_api_key', geminiApiKey.trim());

    showToast('API credentials saved! Reloading configuration...', 'success', 'Settings Saved');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  const handleClearApiKeys = () => {
    if (window.confirm('Clear stored custom credentials and revert to default environment?')) {
      localStorage.removeItem('carevista_supabase_url');
      localStorage.removeItem('carevista_supabase_anon_key');
      localStorage.removeItem('carevista_gemini_api_key');
      showToast('Cleared custom API keys', 'info');
      setTimeout(() => window.location.reload(), 800);
    }
  };

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('carevista_lang', lang);
    showToast(`Interface language switched to ${lang.toUpperCase()}`, 'info');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-7 h-7 text-medical-600" />
          <span>CareVista Settings & Backend Configuration</span>
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Configure multilingual display, notification preferences, and Supabase / Gemini AI connection parameters.
        </p>
      </div>

      {/* Language Preferences Card */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <Globe className="w-5 h-5 text-teal-600" />
          <span>Language & Regional Preferences</span>
        </h3>
        <p className="text-xs text-slate-500">
          CareVista is fully translated across English, Hindi, and Marathi for accessibility.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {[
            { code: 'en', title: 'English', desc: 'Standard Medical English' },
            { code: 'hi', title: 'हिंदी (Hindi)', desc: 'सरल एवं स्पष्ट हिंदी' },
            { code: 'mr', title: 'मराठी (Marathi)', desc: 'सोपी आणि सुलभ मराठी' },
          ].map(lang => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                i18n.language === lang.code
                  ? 'bg-medical-50/80 border-medical-500 shadow-xs'
                  : 'bg-white hover:bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-slate-900">{lang.title}</span>
                {i18n.language === lang.code && <CheckCircle2 className="w-4 h-4 text-medical-600" />}
              </div>
              <span className="text-[11px] text-slate-500">{lang.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card space-y-4">
        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-600" />
          <span>Notification & Reminder Preferences</span>
        </h3>

        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Medicine Reminder In-App Toasts</h4>
              <p className="text-[11px] text-slate-500">Display floating reminder banners when medications are scheduled</p>
            </div>
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(e) => setNotificationsEnabled(e.target.checked)}
              className="w-4 h-4 rounded text-medical-600 focus:ring-medical-500"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div>
              <h4 className="font-bold text-slate-900 text-xs">Browser Push Notification Permission</h4>
              <p className="text-[11px] text-slate-500">Receive alerts even when the browser tab is minimized</p>
            </div>
            <button
              onClick={requestBrowserPermission}
              className="px-3 py-1.5 rounded-xl bg-medical-50 border border-medical-200 text-medical-700 font-semibold text-xs hover:bg-medical-100 transition-colors"
            >
              Request Permission
            </button>
          </div>
        </div>
      </div>

      {/* Backend & AI Connection Status Card */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-medical-600 text-white flex items-center justify-center font-bold">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Backend & AI Credentials</h3>
              <p className="text-xs text-slate-500">Supabase PostgreSQL & Google Gemini API Integration</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
              isConfigured ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
            }`}>
              {isConfigured ? 'Supabase Connected' : 'Local Offline Mode Active'}
            </span>
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
              hasAiConfigured() ? 'bg-teal-100 text-teal-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {hasAiConfigured() ? 'AI Connected' : 'Local Medical Engine'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveApiKeys} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Supabase Project URL</label>
            <input
              type="text"
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
              placeholder="https://your-project.supabase.co"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Supabase Anon Public Key</label>
            <input
              type="password"
              value={supabaseAnonKey}
              onChange={(e) => setSupabaseAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-700">Google Gemini API Key</label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-medical-600 hover:text-medical-800 flex items-center gap-1 text-[11px]"
              >
                <span>Get Free Gemini Key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Used securely for real-time medical report parsing and multilingual patient assistance.
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClearApiKeys}
              className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
            >
              Reset to Defaults
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-2xl bg-medical-600 hover:bg-medical-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save & Apply Credentials</span>
            </button>
          </div>
        </form>
      </div>

      {/* System Information */}
      <div className="p-4 rounded-2xl bg-slate-100 text-slate-500 text-xs flex items-center justify-between">
        <span>CareVista Platform Version 1.0.0</span>
        <span>Built with React, Vite, Supabase & Gemini</span>
      </div>
    </div>
  );
}
