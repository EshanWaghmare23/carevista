import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { useNotifications } from '../context/NotificationContext';
import StatCard from '../components/common/StatCard';
import {
  FileText,
  Pill,
  ClipboardList,
  Activity,
  Upload,
  Bot,
  Dumbbell,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Sparkles,
  ChevronRight,
  Heart
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

export default function Dashboard() {
  const { t } = useTranslation();
  const { user, profile } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [instructions, setInstructions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [recoveryData, setRecoveryData] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [checklists, setChecklists] = useState([]);

  useEffect(() => {
    async function loadDashboardData() {
      if (!user) return;
      try {
        setLoading(true);
        const [reps, insts, meds, recs, syms, apts, chks] = await Promise.all([
          dataService.getReports(user.id),
          dataService.getInstructions(user.id),
          dataService.getMedicineReminders(user.id),
          dataService.getRecoveryTracking(user.id),
          dataService.getSymptoms(user.id),
          dataService.getAppointments(user.id),
          dataService.getCareChecklists(user.id)
        ]);

        setReports(reps);
        setInstructions(insts);
        setMedicines(meds);
        setRecoveryData(recs);
        setSymptoms(syms);
        setAppointments(apts);
        setChecklists(chks);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [user]);

  // Action handlers
  const handleMarkDose = async (medId) => {
    const updated = await dataService.markMedicineTaken(medId);
    if (updated) {
      setMedicines(prev => prev.map(m => m.id === medId ? updated : m));
      showToast('Medicine marked as taken for today!', 'success', 'Dose Recorded');
    }
  };

  const handleToggleChecklist = async (taskId, currentState) => {
    const updated = await dataService.toggleChecklistTask(taskId, !currentState);
    if (updated) {
      setChecklists(prev => prev.map(c => c.id === taskId ? updated : c));
      showToast(!currentState ? 'Task marked complete!' : 'Task moved back to pending', 'info');
    }
  };

  // Metrics
  const activeRemindersCount = medicines.filter(m => m.is_active).length;
  const pendingInstructionsCount = instructions.filter(i => !i.is_completed).length;
  const latestRecoveryScore = recoveryData.length > 0 ? recoveryData[recoveryData.length - 1].recovery_rating : 85;

  // Format recovery data for chart
  const formattedChartData = recoveryData.map(r => ({
    date: r.entry_date?.slice(5) || 'Recent',
    recoveryScore: r.recovery_rating,
    energy: (r.energy_level || 7) * 10,
    pain: (r.pain_level || 2) * 10
  }));

  // Format symptom data for bar chart
  const recentSymptomData = symptoms.slice(0, 5).map(s => ({
    name: s.symptom_name.split(' ')[0],
    severity: s.severity
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome & Top Banner */}
      <div className="bg-gradient-to-r from-medical-700 via-teal-700 to-navy-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Subtle decorative background circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-teal-400/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-teal-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>CareVista Patient Portal</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
              {t('dashboard.welcome')}, {profile?.full_name || 'Patient'}!
            </h1>
            <p className="text-slate-200 text-sm md:text-base leading-relaxed">
              {t('dashboard.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/reports')}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-white text-medical-800 font-bold text-sm shadow-md hover:bg-slate-100 transition-all"
            >
              <Upload className="w-4 h-4 text-medical-600" />
              <span>{t('dashboard.quickUpload')}</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/fitness')}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-teal-500/80 hover:bg-teal-500 text-white font-semibold text-sm border border-teal-300/40 backdrop-blur-md transition-all"
            >
              <Dumbbell className="w-4 h-4 text-teal-100" />
              <span>Exercise & Fitness</span>
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/assistant')}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/20 backdrop-blur-md transition-all"
            >
              <Bot className="w-4 h-4" />
              <span>{t('dashboard.askAI')}</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          title={t('dashboard.totalReports')}
          value={reports.length}
          subtitle="All reports analyzed with AI"
          icon={FileText}
          color="medical"
          onClick={() => navigate('/reports')}
        />
        <StatCard
          title={t('dashboard.activeReminders')}
          value={activeRemindersCount}
          subtitle="Scheduled medications"
          icon={Pill}
          color="teal"
          trend={{ text: 'Active', positive: true }}
          onClick={() => navigate('/reminders')}
        />
        <StatCard
          title={t('dashboard.pendingTasks')}
          value={pendingInstructionsCount}
          subtitle="Care tasks from doctor"
          icon={ClipboardList}
          color="amber"
          onClick={() => navigate('/instructions')}
        />
        <StatCard
          title={t('dashboard.recoveryStatus')}
          value={`${latestRecoveryScore}%`}
          subtitle="Self-reported well-being"
          icon={Activity}
          color="emerald"
          trend={{ text: '+6% this week', positive: true }}
          onClick={() => navigate('/recovery')}
        />
      </div>

      {/* Main Grid: Medicine Schedule & Doctor Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Medicine Reminders (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Pill className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{t('dashboard.todayMeds')}</h3>
                  <p className="text-xs text-slate-500">Track and log today's scheduled doses</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/reminders')}
                className="text-xs font-semibold text-medical-600 hover:text-medical-800 flex items-center gap-1"
              >
                <span>{t('dashboard.viewAll')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {medicines.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">{t('dashboard.noMedsToday')}</p>
              ) : (
                medicines.slice(0, 3).map((med) => {
                  const todayStr = new Date().toISOString().split('T')[0];
                  const isTakenToday = Array.isArray(med.taken_history) && med.taken_history.some(h => h.date === todayStr);

                  return (
                    <div
                      key={med.id}
                      className="p-4 rounded-2xl border border-slate-100 hover:border-teal-200 bg-slate-50/50 hover:bg-teal-50/20 transition-all flex items-center justify-between gap-4"
                    >
                      <div className="flex items-start space-x-3 min-w-0">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          isTakenToday ? 'bg-emerald-100 text-emerald-700' : 'bg-teal-100 text-teal-700'
                        }`}>
                          <Clock className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 text-sm truncate">{med.medicine_name}</h4>
                          <p className="text-xs text-slate-500">
                            {med.dosage} • {med.frequency}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            {med.reminder_times?.map((time, idx) => (
                              <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                                ⏰ {time}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleMarkDose(med.id)}
                        disabled={isTakenToday}
                        className={`flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                          isTakenToday
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                            : 'bg-medical-600 text-white hover:bg-medical-700 shadow-xs'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isTakenToday ? t('dashboard.taken') : t('dashboard.takeDose')}</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Reminders powered by prescription schedule</span>
            <span className="text-teal-600 font-medium">Synced with alerts</span>
          </div>
        </div>

        {/* Doctor's Care Checklist (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{t('dashboard.pendingInstructions')}</h3>
                  <p className="text-xs text-slate-500">Daily tasks prescribed by your physician</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/instructions')}
                className="text-xs font-semibold text-medical-600 hover:text-medical-800 flex items-center gap-1"
              >
                <span>{t('dashboard.viewAll')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {checklists.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">{t('dashboard.noInstructions')}</p>
              ) : (
                checklists.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleToggleChecklist(task.id, task.is_completed)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      task.is_completed
                        ? 'bg-emerald-50/40 border-emerald-200/60 text-slate-500 line-through'
                        : 'bg-slate-50 border-slate-100 hover:border-amber-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                        task.is_completed ? 'bg-emerald-500 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                      }`}>
                        {task.is_completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                      <span className="text-xs font-medium truncate">{task.task_name}</span>
                    </div>

                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 uppercase flex-shrink-0">
                      {task.task_category || 'Care'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            onClick={() => navigate('/instructions')}
            className="w-full mt-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold text-center transition-colors"
          >
            Manage Care Instructions
          </button>
        </div>
      </div>

      {/* Charts Section: Recovery Rating Trends & Symptom History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recovery Rating Trend Line Chart (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-medical-600" />
                <h3 className="font-bold text-slate-900 text-base">{t('dashboard.recoveryTrends')}</h3>
              </div>
              <p className="text-xs text-slate-500">Patient-reported wellness score over recent days (0 - 100%)</p>
            </div>
            <div className="flex items-center space-x-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-medical-600">
                <span className="w-3 h-3 rounded-full bg-medical-500 inline-block" /> Recovery Score
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-teal-600">
                <span className="w-3 h-3 rounded-full bg-teal-500 inline-block" /> Energy Level
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={formattedChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '12px' }}
                />
                <Line
                  type="monotone"
                  dataKey="recoveryScore"
                  name="Recovery Score (%)"
                  stroke="#0284c7"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#0284c7', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  name="Energy (Scaled %)"
                  stroke="#0d9488"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#0d9488' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-right">
            <button
              onClick={() => navigate('/recovery')}
              className="text-xs font-semibold text-medical-600 hover:text-medical-800"
            >
              Log Daily Recovery Score →
            </button>
          </div>
        </div>

        {/* Recent Symptom Severity (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <Activity className="w-5 h-5 text-teal-600" />
              <h3 className="font-bold text-slate-900 text-base">{t('dashboard.symptomSeverity')}</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">Patient-recorded severity rating (1 to 10 scale)</p>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recentSymptomData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 10]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Bar dataKey="severity" name="Severity" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <button
            onClick={() => navigate('/recovery')}
            className="w-full mt-2 py-2 rounded-xl bg-teal-50 hover:bg-teal-100/70 text-teal-800 text-xs font-semibold text-center transition-colors"
          >
            + Record New Symptom
          </button>
        </div>
      </div>

      {/* Bottom Grid: Recent Medical Reports & Upcoming Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Medical Reports (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">{t('dashboard.recentReports')}</h3>
                <p className="text-xs text-slate-500">Uploaded documents with simplified AI breakdown</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/reports')}
              className="text-xs font-semibold text-medical-600 hover:text-medical-800 flex items-center gap-1"
            >
              <span>{t('dashboard.viewAll')}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {reports.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-8">{t('dashboard.noReports')}</p>
            ) : (
              reports.slice(0, 3).map((rep) => (
                <div
                  key={rep.id}
                  onClick={() => navigate('/reports')}
                  className="p-4 rounded-2xl border border-slate-100 hover:border-medical-200 bg-slate-50/50 hover:bg-medical-50/20 transition-all cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-medical-100 text-medical-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      PDF
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 text-sm truncate">{rep.report_title}</h4>
                      <p className="text-xs text-slate-500 truncate">{rep.report_category} • {rep.report_date}</p>
                      {rep.abnormal_flags && rep.abnormal_flags.length > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                            {rep.abnormal_flags.length} Note(s) flagged
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="flex-shrink-0 text-xs font-semibold text-medical-600 flex items-center gap-1">
                    <span>{t('dashboard.explainWithAI')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Appointments (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">{t('dashboard.upcomingAppointments')}</h3>
                  <p className="text-xs text-slate-500">Scheduled doctor consultations</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/appointments')}
                className="text-xs font-semibold text-medical-600 hover:text-medical-800"
              >
                + {t('dashboard.scheduleVisit')}
              </button>
            </div>

            <div className="space-y-3">
              {appointments.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-6">{t('dashboard.noAppointments')}</p>
              ) : (
                appointments.slice(0, 2).map((apt) => (
                  <div
                    key={apt.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900 text-xs">{apt.doctor_name}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-medical-50 text-medical-700 border border-medical-200">
                        {apt.appointment_date} @ {apt.appointment_time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{apt.specialty} • {apt.hospital_clinic}</p>
                    {apt.purpose && (
                      <p className="text-[11px] text-slate-500 italic">Purpose: {apt.purpose}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            onClick={() => navigate('/records')}
            className="w-full mt-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold text-center transition-colors"
          >
            Prepare Doctor Visit Questions →
          </button>
        </div>
      </div>
    </div>
  );
}
