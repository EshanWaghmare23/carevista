import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { useNotifications } from '../context/NotificationContext';
import {
  Activity,
  Plus,
  TrendingUp,
  Heart,
  Moon,
  Zap,
  ShieldAlert,
  Calendar,
  Clock,
  Info,
  Sliders,
  History,
  Smile
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function RecoveryTracking() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useNotifications();

  const [recoveryLogs, setRecoveryLogs] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Recovery Log form state
  const [recoveryScore, setRecoveryScore] = useState(85);
  const [energyLevel, setEnergyLevel] = useState(8);
  const [sleepQuality, setSleepQuality] = useState(8);
  const [painLevel, setPainLevel] = useState(2);
  const [recoveryNotes, setRecoveryNotes] = useState('');

  // Symptom modal state
  const [symptomModalOpen, setSymptomModalOpen] = useState(false);
  const [symptomForm, setSymptomForm] = useState({
    symptom_name: '',
    severity: 4,
    body_location: 'General',
    duration: '1-2 hours',
    notes: ''
  });

  const [chartView, setChartView] = useState('weekly'); // 'weekly' or 'monthly'

  useEffect(() => {
    loadTrackingData();
  }, [user]);

  const loadTrackingData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [recs, syms] = await Promise.all([
        dataService.getRecoveryTracking(user.id),
        dataService.getSymptoms(user.id)
      ]);
      setRecoveryLogs(recs);
      setSymptoms(syms);
    } catch (err) {
      console.error('Tracking load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecoveryScore = async (e) => {
    e.preventDefault();
    try {
      const today = new Date().toISOString().split('T')[0];
      const entry = {
        user_id: user.id,
        recovery_rating: parseInt(recoveryScore),
        energy_level: parseInt(energyLevel),
        sleep_quality: parseInt(sleepQuality),
        pain_level: parseInt(painLevel),
        notes: recoveryNotes,
        entry_date: today
      };

      const saved = await dataService.saveRecoveryRating(entry);
      setRecoveryLogs(prev => [...prev.filter(r => r.entry_date !== today), saved]);
      setRecoveryNotes('');
      showToast('Daily recovery rating recorded successfully!', 'success', 'Score Logged');
    } catch (err) {
      showToast('Failed to save score: ' + err.message, 'error');
    }
  };

  const handleAddSymptom = async (e) => {
    e.preventDefault();
    if (!symptomForm.symptom_name.trim()) {
      showToast('Please specify symptom name', 'warning');
      return;
    }

    try {
      const newSym = await dataService.addSymptom({
        user_id: user.id,
        symptom_name: symptomForm.symptom_name,
        severity: parseInt(symptomForm.severity),
        body_location: symptomForm.body_location,
        duration: symptomForm.duration,
        notes: symptomForm.notes
      });

      setSymptoms(prev => [newSym, ...prev]);
      setSymptomModalOpen(false);
      setSymptomForm({
        symptom_name: '',
        severity: 4,
        body_location: 'General',
        duration: '1-2 hours',
        notes: ''
      });
      showToast('Symptom logged to your medical diary', 'success', 'Symptom Recorded');
    } catch (err) {
      showToast('Error recording symptom: ' + err.message, 'error');
    }
  };

  // Prepare chart data
  const chartData = recoveryLogs.map(r => ({
    date: r.entry_date?.slice(5) || 'Day',
    recoveryScore: r.recovery_rating,
    energy: (r.energy_level || 5) * 10,
    pain: (r.pain_level || 0) * 10,
    sleep: (r.sleep_quality || 5) * 10
  }));

  const symptomChartData = symptoms.slice(0, 7).map(s => ({
    name: s.symptom_name.length > 12 ? s.symptom_name.slice(0, 12) + '...' : s.symptom_name,
    severity: s.severity,
    date: s.logged_at ? s.logged_at.slice(5, 10) : 'Recent'
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Activity className="w-7 h-7 text-emerald-600" />
            <span>{t('recovery.title')}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {t('recovery.subtitle')}
          </p>
        </div>

        <button
          onClick={() => setSymptomModalOpen(true)}
          className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-medical-600 to-teal-600 hover:from-medical-700 hover:to-teal-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t('recovery.logSymptom')}</span>
        </button>
      </div>

      {/* Mandatory Patient-Reported Notice */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 text-xs flex items-center space-x-2">
        <Info className="w-4 h-4 text-medical-600 flex-shrink-0" />
        <span>{t('recovery.notice')}</span>
      </div>

      {/* Recovery Score Slider & Logging Box */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card">
        <div className="flex items-center space-x-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Smile className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">{t('recovery.recordRecovery')}</h3>
            <p className="text-xs text-slate-500">Record your perceived recovery score and well-being markers</p>
          </div>
        </div>

        <form onSubmit={handleSaveRecoveryScore} className="space-y-6">
          {/* Recovery Score Big Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {t('recovery.recoveryScore')}
              </label>
              <span className="text-2xl font-extrabold text-medical-700 bg-medical-50 px-3 py-1 rounded-xl border border-medical-200">
                {recoveryScore}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={recoveryScore}
              onChange={(e) => setRecoveryScore(e.target.value)}
              className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-medical-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>0% (Poor / Severe)</span>
              <span>50% (Moderate)</span>
              <span>100% (Fully Recovered)</span>
            </div>
          </div>

          {/* Three Sub-sliders: Energy, Sleep, Pain */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
            {/* Energy */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5 text-teal-700">
                  <Zap className="w-4 h-4" />
                  {t('recovery.energyLevel')} (1-10)
                </span>
                <span className="font-bold text-teal-800">{energyLevel}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={energyLevel}
                onChange={(e) => setEnergyLevel(e.target.value)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
              />
            </div>

            {/* Sleep Quality */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5 text-medical-700">
                  <Moon className="w-4 h-4" />
                  {t('recovery.sleepQuality')} (1-10)
                </span>
                <span className="font-bold text-medical-800">{sleepQuality}/10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={sleepQuality}
                onChange={(e) => setSleepQuality(e.target.value)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-medical-600"
              />
            </div>

            {/* Pain Level */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span className="flex items-center gap-1.5 text-rose-700">
                  <Heart className="w-4 h-4" />
                  {t('recovery.painLevel')} (0-10)
                </span>
                <span className="font-bold text-rose-800">{painLevel}/10</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={painLevel}
                onChange={(e) => setPainLevel(e.target.value)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">{t('recovery.notes')}</label>
            <input
              type="text"
              value={recoveryNotes}
              onChange={(e) => setRecoveryNotes(e.target.value)}
              placeholder="e.g. Completed morning walk with minimal fatigue. Sleeping well."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
            >
              Save Today's Recovery Entry
            </button>
          </div>
        </form>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recovery Trend Over Time (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-medical-600" />
                <span>Recovery Score Trends</span>
              </h3>
              <p className="text-xs text-slate-500">Patient-reported healing curve over time</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="recoveryScore"
                  name="Recovery Score (%)"
                  stroke="#0284c7"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRec)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Symptom Severity Bar Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Heart className="w-5 h-5 text-teal-600" />
                <span>{t('recovery.symptomDiary')}</span>
              </h3>
              <p className="text-xs text-slate-500">Recorded severity (1 to 10 scale)</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={symptomChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 10]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="severity" name="Severity" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Symptom Diary Historical Log */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card space-y-4">
        <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
          <History className="w-5 h-5 text-medical-600" />
          <span>{t('recovery.history')}</span>
        </h3>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Logged Date & Time</th>
                <th className="px-4 py-3">Symptom</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Body Location</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Patient Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {symptoms.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-slate-400">
                    No symptoms logged yet.
                  </td>
                </tr>
              ) : (
                symptoms.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">
                      {new Date(s.logged_at).toLocaleDateString()} {new Date(s.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{s.symptom_name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                        s.severity >= 7 ? 'bg-rose-100 text-rose-800' : s.severity >= 4 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {s.severity} / 10
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{s.body_location || 'General'}</td>
                    <td className="px-4 py-3 text-slate-600">{s.duration || 'N/A'}</td>
                    <td className="px-4 py-3 text-slate-500 text-[11px] max-w-xs truncate">{s.notes || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Symptom Modal */}
      {symptomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl border border-slate-100 animate-in zoom-in-95">
            <h3 className="text-xl font-bold text-slate-900 mb-4">{t('recovery.logSymptom')}</h3>

            <form onSubmit={handleAddSymptom} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Symptom Description</label>
                <input
                  type="text"
                  value={symptomForm.symptom_name}
                  onChange={(e) => setSymptomForm({ ...symptomForm, symptom_name: e.target.value })}
                  placeholder="e.g. Throbbing Headache, Mild Nausea, Joint Stiffness"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-medical-500"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700">{t('recovery.severityScale')}</label>
                  <span className="font-bold text-sm text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-200">
                    {symptomForm.severity} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={symptomForm.severity}
                  onChange={(e) => setSymptomForm({ ...symptomForm, severity: e.target.value })}
                  className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Body Location</label>
                  <input
                    type="text"
                    value={symptomForm.body_location}
                    onChange={(e) => setSymptomForm({ ...symptomForm, body_location: e.target.value })}
                    placeholder="e.g. Forehead, Knee, Lower Back"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={symptomForm.duration}
                    onChange={(e) => setSymptomForm({ ...symptomForm, duration: e.target.value })}
                    placeholder="e.g. 45 mins, 2 hours, intermittent"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes & Potential Triggers</label>
                <textarea
                  rows="3"
                  value={symptomForm.notes}
                  onChange={(e) => setSymptomForm({ ...symptomForm, notes: e.target.value })}
                  placeholder="e.g. Occurred after prolonged screen time. Relieved with resting."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSymptomModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-medical-600 hover:bg-medical-700 text-white text-xs font-bold shadow-xs"
                >
                  Record Symptom
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
