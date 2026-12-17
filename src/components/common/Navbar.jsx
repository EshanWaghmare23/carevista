import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  Bell,
  Globe,
  Upload,
  User,
  CheckCheck,
  ChevronDown,
  Menu,
  Sparkles,
  ShieldCheck,
  Dumbbell
} from 'lucide-react';

export default function Navbar({ onMobileMenuToggle }) {
  const { t, i18n } = useTranslation();
  const { profile, updateProfile } = useAuth();
  const { notifications, unreadCount, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);

  const languages = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'hi', label: 'हिंदी (Hindi)', flag: '🇮🇳' },
    { code: 'mr', label: 'मराठी (Marathi)', flag: '🇮🇳' },
  ];

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  const changeLanguage = async (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('carevista_lang', code);
    setLangMenuOpen(false);
    if (profile?.id) {
      await updateProfile({ preferred_language: code });
    }
  };

  // Human friendly page title
  const getPageTitle = () => {
    const p = location.pathname;
    if (p.includes('/reports')) return t('nav.medicalReports');
    if (p.includes('/assistant')) return t('nav.aiAssistant');
    if (p.includes('/fitness')) return t('nav.exerciseFitness') || 'Exercise & Fitness';
    if (p.includes('/instructions')) return t('nav.doctorInstructions');
    if (p.includes('/reminders')) return t('nav.medicineReminders');
    if (p.includes('/recovery')) return t('nav.recoveryTracking');
    if (p.includes('/records')) return t('nav.healthRecords');
    if (p.includes('/appointments')) return t('nav.appointments');
    if (p.includes('/profile')) return t('nav.profile');
    if (p.includes('/settings')) return t('nav.settings');
    return t('nav.dashboard');
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 md:px-8 flex items-center justify-between">
      {/* Left: Mobile menu toggle + breadcrumb title */}
      <div className="flex items-center space-x-3">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onMobileMenuToggle}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </motion.button>
        <div>
          <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            {getPageTitle()}
          </h1>
        </div>
      </div>

      {/* Right Controls: Quick Upload, Language Switcher, Notifications, Profile */}
      <div className="flex items-center space-x-2 md:space-x-3">
        {/* Quick Upload Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/reports')}
          className="hidden sm:inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-medical-600 to-teal-600 text-white text-xs font-semibold shadow-xs hover:shadow-md hover:from-medical-700 hover:to-teal-700 transition-all"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{t('dashboard.quickUpload')}</span>
        </motion.button>

        {/* Language Selector Dropdown */}
        <div className="relative">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => { setLangMenuOpen(!langMenuOpen); setNotifMenuOpen(false); }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 transition-all"
            aria-label="Select Language"
          >
            <Globe className="w-3.5 h-3.5 text-medical-600" />
            <span className="hidden sm:inline">{currentLang.label}</span>
            <span className="sm:hidden">{currentLang.code.toUpperCase()}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </motion.button>

          <AnimatePresence>
            {langMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-40"
              >
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  {t('common.language')}
                </div>
                {languages.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      i18n.language === lang.code ? 'font-bold text-medical-700 bg-medical-50/60' : 'text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.label}</span>
                    </span>
                    {i18n.language === lang.code && <ShieldCheck className="w-3.5 h-3.5 text-medical-600" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Notification Bell Dropdown */}
        <div className="relative">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => { setNotifMenuOpen(!notifMenuOpen); setLangMenuOpen(false); }}
            className="relative p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4 md:w-5 md:h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white animate-pulse" />
            )}
          </motion.button>

          <AnimatePresence>
            {notifMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-xl border border-slate-100 p-3 z-40"
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-sm text-slate-900">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-medical-100 text-medical-800">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-medical-600 hover:text-medical-800 font-medium flex items-center gap-1"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-6">No notifications</p>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl border text-xs transition-all ${
                          n.read ? 'bg-slate-50/60 border-slate-100 text-slate-600' : 'bg-medical-50/50 border-medical-200/60 text-slate-800 font-medium'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-slate-900">{n.title}</span>
                          <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Pill */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate('/profile')}
          className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-medical-600 to-teal-500 text-white font-bold flex items-center justify-center text-xs shadow-xs">
            {profile?.full_name?.charAt(0) || 'P'}
          </div>
          <span className="hidden lg:inline text-xs font-semibold text-slate-800">
            {profile?.full_name || 'Patient'}
          </span>
        </motion.button>
      </div>
    </header>
  );
}
