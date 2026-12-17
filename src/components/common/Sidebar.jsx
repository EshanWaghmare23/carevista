import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FileText,
  Bot,
  Dumbbell,
  ClipboardList,
  Pill,
  Activity,
  FolderHeart,
  CalendarDays,
  User,
  Settings,
  LogOut,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

export default function Sidebar({ collapsed, setCollapsed }) {
  const { t } = useTranslation();
  const { logout, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { path: '/reports', label: t('nav.medicalReports'), icon: FileText, badge: 'AI' },
    { path: '/assistant', label: t('nav.aiAssistant'), icon: Bot, highlight: true },
    { path: '/fitness', label: t('nav.exerciseFitness') || 'Exercise & Fitness', icon: Dumbbell, badge: 'NEW' },
    { path: '/instructions', label: t('nav.doctorInstructions'), icon: ClipboardList },
    { path: '/reminders', label: t('nav.medicineReminders'), icon: Pill },
    { path: '/recovery', label: t('nav.recoveryTracking'), icon: Activity },
    { path: '/records', label: t('nav.healthRecords'), icon: FolderHeart },
    { path: '/appointments', label: t('nav.appointments'), icon: CalendarDays },
    { path: '/profile', label: t('nav.profile'), icon: User },
    { path: '/settings', label: t('nav.settings'), icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 z-30 h-screen transition-all duration-300 ease-in-out bg-white border-r border-slate-200/80 shadow-sm flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
        <div className="flex items-center space-x-3 overflow-hidden">
          <motion.div
            whileHover={{ rotate: 10, scale: 1.05 }}
            className="w-10 h-10 rounded-xl bg-gradient-to-tr from-medical-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-medical-500/20 flex-shrink-0 cursor-pointer"
            onClick={() => navigate('/dashboard')}
          >
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </motion.div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
            >
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-medical-700 via-teal-700 to-navy-900 bg-clip-text text-transparent">
                CareVista
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-teal-600">
                AI Health Hub
              </span>
            </motion.div>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors hidden md:block"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </motion.button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-medical-50 to-teal-50/50 text-medical-700 font-semibold shadow-xs border border-medical-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                } ${item.highlight && !collapsed ? 'border-dashed border-teal-300/60' : ''}`
              }
              title={collapsed ? item.label : undefined}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-5 h-5 flex-shrink-0 transition-colors ${
                      isActive ? 'text-medical-600' : item.highlight ? 'text-teal-600' : 'text-slate-500 group-hover:text-medical-600'
                    }`}
                  />
                  {!collapsed && (
                    <span className="ml-3 truncate flex-1">{item.label}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-md border uppercase ${
                      item.badge === 'NEW'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : 'bg-teal-100 text-teal-700 border-teal-200'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Emergency Helpline Disclaimer Widget */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mx-3 my-2 p-3 rounded-xl bg-amber-50/80 border border-amber-200/70 text-amber-900 text-xs"
        >
          <div className="flex items-center space-x-1.5 font-semibold text-amber-800 mb-1">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            <span>Emergency 24x7</span>
          </div>
          <p className="text-[11px] text-amber-800/90 leading-tight">
            In medical crisis call <strong>112 / 108</strong> immediately.
          </p>
        </motion.div>
      )}

      {/* User & Logout Footer */}
      <div className="p-3 border-t border-slate-100 space-y-2">
        {!collapsed && profile && (
          <div className="flex items-center space-x-3 px-2 py-1.5 rounded-lg bg-slate-50">
            <div className="w-8 h-8 rounded-full bg-medical-100 text-medical-700 font-bold flex items-center justify-center text-xs">
              {profile.full_name?.charAt(0) || 'P'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">{profile.full_name}</p>
              <p className="text-[10px] text-slate-500 truncate">{profile.email}</p>
            </div>
          </div>
        )}

        <motion.button
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="w-full flex items-center px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          title={collapsed ? t('nav.logout') : undefined}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="ml-3">{t('nav.logout')}</span>}
        </motion.button>
      </div>
    </aside>
  );
}
