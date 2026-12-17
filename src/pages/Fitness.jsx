import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { useNotifications } from '../context/NotificationContext';
import {
  EXERCISE_CATEGORIES,
  EXERCISES,
  PRESET_ROUTINES,
  EXERCISE_SAFETY_DISCLAIMER,
  getExerciseById
} from '../lib/exerciseData';
import { analyzeReportsAndRecommendExercises } from '../lib/aiService';
import ExerciseDemoPlayer from '../components/fitness/ExerciseDemoPlayer';
import {
  Dumbbell,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SkipBack,
  CheckCircle2,
  Circle,
  Clock,
  Award,
  Sparkles,
  ShieldAlert,
  Calendar,
  Plus,
  Trash2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  TrendingUp,
  Activity,
  HeartPulse,
  SunMedium,
  Footprints,
  Wind,
  Layers,
  AlertTriangle,
  X,
  Target,
  FileText,
  ClipboardList,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

const CATEGORY_ICON_MAP = {
  Sparkles,
  SunMedium,
  HeartPulse,
  Dumbbell,
  Activity,
  Footprints,
  Wind
};

export default function Fitness() {
  const { i18n } = useTranslation();
  const { user, profile } = useAuth();
  const { showToast } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  // Tabs: 'dashboard' (Overview + Recommended + Catalog), 'planner' (Daily Routine), 'progress' (Tracking + History)
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [expandedCardId, setExpandedCardId] = useState(null);

  // Backend / Context State
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reports, setReports] = useState([]);
  const [instructions, setInstructions] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [exerciseLogs, setExerciseLogs] = useState([]);

  // User Exercise Preferences State
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [preferences, setPreferences] = useState({
    fitness_level: 'Beginner',
    exercise_preferences: ['Warm-up', 'Cardio', 'Flexibility', 'Relaxation'],
    available_equipment: ['None', 'Chair', 'Wall'],
    physical_limitations: '',
    doctor_cleared: true
  });

  // Intelligent Recommendation State ("Recommended For You")
  const [aiLoading, setAiLoading] = useState(false);
  const [recResult, setRecResult] = useState(null);

  // Live Exercise Timer Session State
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('Wellness Session');
  const [sessionExercises, setSessionExercises] = useState([]);
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [sessionFeedback, setSessionFeedback] = useState('Moderate');
  const [sessionTotalSeconds, setSessionTotalSeconds] = useState(0);

  // Custom Routine Builder Modal State
  const [routineModalOpen, setRoutineModalOpen] = useState(false);
  const [newRoutineName, setNewRoutineName] = useState('');
  const [newRoutineDesc, setNewRoutineDesc] = useState('');
  const [newRoutineExercises, setNewRoutineExercises] = useState([]);

  useEffect(() => {
    loadAllFitnessData();
  }, [user]);

  // Handle direct timer launch from ExerciseDetail page
  useEffect(() => {
    if (location.state?.startExerciseId) {
      const targetEx = getExerciseById(location.state.startExerciseId);
      if (targetEx) {
        startExerciseSession([targetEx], targetEx.exercise_name);
        navigate(location.pathname, { replace: true, state: {} });
      }
    }
  }, [location.state]);

  // Live Countdown Timer Effect
  useEffect(() => {
    let interval = null;
    if (isTimerRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
        setSessionTotalSeconds(prev => prev + 1);
      }, 1000);
    } else if (isTimerRunning && timeRemaining === 0) {
      if (currentExerciseIdx < sessionExercises.length - 1) {
        const nextIdx = currentExerciseIdx + 1;
        setCurrentExerciseIdx(nextIdx);
        setTimeRemaining(sessionExercises[nextIdx].durationSeconds || 60);
      } else {
        setIsTimerRunning(false);
        setSessionCompleted(true);
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeRemaining, currentExerciseIdx, sessionExercises]);

  const loadAllFitnessData = async () => {
    if (!user) return;
    setLoading(true);
    setLoadError(null);
    try {
      const [userRoutines, userLogs, userReports, userInstructions, userPrefs] = await Promise.all([
        dataService.getExerciseRoutines(user.id),
        dataService.getExerciseLogs(user.id),
        dataService.getReports(user.id),
        dataService.getInstructions(user.id),
        dataService.getExercisePreferences(user.id)
      ]);

      setRoutines(userRoutines.length > 0 ? userRoutines : PRESET_ROUTINES);
      setExerciseLogs(userLogs || []);
      setReports(userReports || []);
      setInstructions(userInstructions || []);
      if (userPrefs) {
        setPreferences(prev => ({ ...prev, ...userPrefs }));
      }

      await runRecommendationEngine(userReports || [], userInstructions || [], userPrefs || preferences);
    } catch (err) {
      console.error('Error loading fitness module:', err);
      setLoadError('Unable to load some fitness records right now. Please refresh or try again.');
    } finally {
      setLoading(false);
    }
  };

  const runRecommendationEngine = async (reps = reports, insts = instructions, prefs = preferences) => {
    setAiLoading(true);
    try {
      const res = await analyzeReportsAndRecommendExercises({
        profile,
        reports: reps,
        instructions: insts,
        preferences: prefs,
        language: i18n.language || 'en'
      });
      setRecResult(res);
    } catch (err) {
      console.error('Recommendation error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    try {
      const saved = await dataService.saveExercisePreferences({
        ...preferences,
        user_id: user?.id
      });
      setPreferences(saved);
      setPrefsOpen(false);
      showToast('Exercise preferences updated & recommendations refreshed.', 'success', 'Preferences Saved');
      await runRecommendationEngine(reports, instructions, saved);
    } catch (err) {
      showToast('Failed to save preferences: ' + err.message, 'error');
    }
  };

  const togglePrefCategory = (cat) => {
    setPreferences(prev => {
      const current = prev.exercise_preferences || [];
      const updated = current.includes(cat) ? current.filter(c => c !== cat) : [...current, cat];
      return { ...prev, exercise_preferences: updated };
    });
  };

  const toggleEquipment = (eq) => {
    setPreferences(prev => {
      const current = prev.available_equipment || [];
      const updated = current.includes(eq) ? current.filter(item => item !== eq) : [...current, eq];
      return { ...prev, available_equipment: updated };
    });
  };

  // --- Today's Daily Routine Helpers ---
  const todayStr = new Date().toISOString().split('T')[0];
  const dailyRoutine = routines.find(r => r.routine_date === todayStr) || routines[0] || null;
  const dailyItems = dailyRoutine?.exercises || [];
  const totalPlannedSeconds = dailyItems.reduce((sum, item) => sum + (item.durationSeconds || item.duration || 60), 0);
  const completedDailyCount = dailyItems.filter(item => item.completion_status === 'completed').length;
  const dailyCompletionPct = dailyItems.length > 0 ? Math.round((completedDailyCount / dailyItems.length) * 100) : 0;

  const updateDailyRoutineItems = async (newItems, successMsg) => {
    if (!user) return;
    const baseRoutine = dailyRoutine || {
      user_id: user.id,
      name: "Today's Wellness Routine",
      routine_name: "Today's Wellness Routine",
      routine_date: todayStr,
      description: 'Daily general wellness movement routine',
      category: 'General Wellness'
    };

    const normalized = newItems.map((item, idx) => ({
      ...item,
      sequence_order: idx + 1
    }));

    const saved = await dataService.saveExerciseRoutine({
      ...baseRoutine,
      routine_date: todayStr,
      exercises: normalized
    });

    setRoutines(prev => {
      const exists = prev.some(r => r.id === saved.id);
      return exists ? prev.map(r => (r.id === saved.id ? saved : r)) : [saved, ...prev];
    });
    if (successMsg) showToast(successMsg, 'success');
  };

  const handleAddExerciseToDaily = async (exercise) => {
    const newItem = {
      id: 'item-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      exerciseId: exercise.id,
      exercise_id: exercise.id,
      name: exercise.exercise_name || exercise.name,
      category: exercise.category,
      durationSeconds: exercise.suggestedDurationSeconds || exercise.durationSeconds || 60,
      duration: exercise.suggestedDurationSeconds || exercise.durationSeconds || 60,
      completion_status: 'pending'
    };
    await updateDailyRoutineItems([...dailyItems, newItem], `Added "${newItem.name}" to Today's Daily Routine`);
  };

  const handleToggleDailyItemStatus = async (itemId) => {
    const updated = dailyItems.map(item => {
      if ((item.id || item.exerciseId) === itemId) {
        const nextStatus = item.completion_status === 'completed' ? 'pending' : 'completed';
        return { ...item, completion_status: nextStatus };
      }
      return item;
    });
    await updateDailyRoutineItems(updated);
  };

  const handleMoveDailyItem = async (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= dailyItems.length) return;
    const reordered = [...dailyItems];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    await updateDailyRoutineItems(reordered);
  };

  const handleChangeDailyItemDuration = async (itemId, deltaSeconds) => {
    // Strictly user-driven duration adjustment (never automated intensity escalation)
    const updated = dailyItems.map(item => {
      if ((item.id || item.exerciseId) === itemId) {
        const currentSec = item.durationSeconds || item.duration || 60;
        const nextSec = Math.max(30, Math.min(900, currentSec + deltaSeconds));
        return { ...item, durationSeconds: nextSec, duration: nextSec };
      }
      return item;
    });
    await updateDailyRoutineItems(updated);
  };

  const handleRemoveDailyItem = async (itemId) => {
    const filtered = dailyItems.filter(item => (item.id || item.exerciseId) !== itemId);
    await updateDailyRoutineItems(filtered, 'Exercise removed from daily routine');
  };

  // --- Timer Session Handlers ---
  const startExerciseSession = (exerciseList, title = 'Wellness Session') => {
    if (!exerciseList || exerciseList.length === 0) return;
    const hydrated = exerciseList.map(item => {
      const catalogMatch = getExerciseById(item.exerciseId || item.exercise_id || item.id);
      return {
        ...(catalogMatch || {}),
        ...item,
        name: item.name || catalogMatch?.exercise_name || 'Exercise',
        durationSeconds: item.durationSeconds || item.duration || catalogMatch?.durationSeconds || 60
      };
    });
    setSessionTitle(title);
    setSessionExercises(hydrated);
    setCurrentExerciseIdx(0);
    setTimeRemaining(hydrated[0].durationSeconds || 60);
    setSessionTotalSeconds(0);
    setSessionCompleted(false);
    setIsTimerRunning(true);
    setSessionModalOpen(true);
  };

  const handleResetCurrentTimer = () => {
    const current = sessionExercises[currentExerciseIdx];
    setTimeRemaining(current?.durationSeconds || 60);
    setIsTimerRunning(false);
  };

  const handleFinishSession = async () => {
    const totalMinutes = Math.max(1, Math.round(sessionTotalSeconds / 60));
    const activeEx = sessionExercises[currentExerciseIdx];

    const logEntry = {
      user_id: user?.id,
      exercise_id: activeEx?.id || null,
      exercise_name: sessionExercises.length > 1 ? sessionTitle : activeEx?.name || 'Exercise Session',
      category: activeEx?.category || 'Routine',
      activity_date: todayStr,
      duration_minutes: totalMinutes,
      completion_status: 'Completed',
      user_feedback: sessionFeedback,
      notes: `Self-reported wellness activity (${sessionExercises.length} exercise item(s), perceived effort: ${sessionFeedback}).`
    };

    try {
      const saved = await dataService.saveExerciseLog(logEntry);
      setExerciseLogs(prev => [...prev, saved]);
      showToast(`Activity logged! ${totalMinutes} self-reported minute(s) saved.`, 'success', 'Session Recorded');
    } catch (e) {
      console.error('Error saving exercise log:', e);
    }

    setSessionModalOpen(false);
    setIsTimerRunning(false);
  };

  // --- Custom Routine Modal Handlers ---
  const handleSaveCustomRoutine = async (e) => {
    e.preventDefault();
    if (!newRoutineName.trim() || newRoutineExercises.length === 0) {
      showToast('Please enter a routine name and add at least one exercise.', 'warning');
      return;
    }

    try {
      const saved = await dataService.saveExerciseRoutine({
        user_id: user?.id,
        name: newRoutineName,
        routine_name: newRoutineName,
        routine_date: todayStr,
        description: newRoutineDesc || 'Custom general wellness routine',
        category: newRoutineExercises[0]?.category || 'General Wellness',
        exercises: newRoutineExercises.map((ex, idx) => ({
          id: 'item-' + Date.now() + '-' + idx,
          exerciseId: ex.id,
          exercise_id: ex.id,
          name: ex.exercise_name,
          category: ex.category,
          durationSeconds: ex.customDuration || ex.durationSeconds || 60,
          duration: ex.customDuration || ex.durationSeconds || 60,
          sequence_order: idx + 1,
          completion_status: 'pending'
        }))
      });
      setRoutines(prev => [saved, ...prev]);
      setRoutineModalOpen(false);
      setNewRoutineName('');
      setNewRoutineDesc('');
      setNewRoutineExercises([]);
      showToast('Custom routine saved!', 'success');
    } catch (err) {
      showToast('Error saving routine: ' + err.message, 'error');
    }
  };

  const handleDeleteRoutine = async (id) => {
    if (window.confirm('Delete this saved routine?')) {
      await dataService.deleteExerciseRoutine(id);
      setRoutines(prev => prev.filter(r => r.id !== id));
      showToast('Routine deleted', 'info');
    }
  };

  // --- Analytics & Filtering ---
  const filteredExercises = EXERCISES.filter(ex => {
    const matchesCat = selectedCategory === 'all' || ex.category === selectedCategory;
    const matchesDiff = selectedDifficulty === 'all' || ex.difficulty === selectedDifficulty;
    return matchesCat && matchesDiff;
  });

  const totalCompletedCount = exerciseLogs.length;
  const totalActivityMinutes = exerciseLogs.reduce((acc, l) => acc + (l.duration_minutes || l.duration || 0), 0);
  const weeklyLogs = exerciseLogs.slice(-7);
  const weeklyMinutes = weeklyLogs.reduce((acc, l) => acc + (l.duration_minutes || l.duration || 0), 0);

  const categoryCounts = exerciseLogs.reduce((acc, l) => {
    const cat = l.category || 'Routine';
    acc[cat] = (acc[cat] || 0) + (l.duration_minutes || l.duration || 0);
    return acc;
  }, {});

  const categoryChartData = Object.keys(categoryCounts).map(cat => ({
    name: cat,
    minutes: categoryCounts[cat]
  }));

  const past7DaysChart = weeklyLogs.map(l => ({
    date: (l.activity_date || l.completed_at || '').slice(5, 10) || 'Day',
    minutes: l.duration_minutes || l.duration || 0
  }));

  const currentSessionEx = sessionExercises[currentExerciseIdx] || {};
  const currentTotalDuration = currentSessionEx.durationSeconds || 60;

  return (
    <div className="space-y-7 pb-8">
      {/* 1. EXERCISE DASHBOARD BANNER */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-medical-700 via-teal-700 to-navy-900 rounded-3xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-teal-200 text-xs font-semibold">
              <Dumbbell className="w-3.5 h-3.5" />
              <span>CareVista Exercise & Wellness Guidance</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Hello, {profile?.full_name?.split(' ')[0] || 'Patient'} — Guided Movement & Mobility
            </h1>
            <p className="text-slate-200 text-xs md:text-sm leading-relaxed">
              Explore safe general wellness demonstrations, connect your uploaded health context, plan your daily routine, and track self-reported activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              onClick={() => setPrefsOpen(!prefsOpen)}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs border border-white/20 backdrop-blur-md transition-all"
            >
              <SlidersHorizontal className="w-4 h-4 text-teal-200" />
              <span>Movement Preferences</span>
            </motion.button>

            <motion.button
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              onClick={() =>
                startExerciseSession(
                  dailyItems.length > 0 ? dailyItems : EXERCISES.slice(0, 3),
                  dailyRoutine?.name || "Today's Wellness Session"
                )
              }
              className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-white text-medical-800 font-bold text-xs shadow-md hover:bg-slate-100 transition-all"
            >
              <Play className="w-4 h-4 fill-medical-600 text-medical-600" />
              <span>Start Today&apos;s Timer</span>
            </motion.button>
          </div>
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3">
            <span className="text-[11px] text-teal-200 uppercase font-semibold block">Daily Routine Progress</span>
            <span className="text-xl font-extrabold text-white">{dailyCompletionPct}% ({completedDailyCount}/{dailyItems.length})</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3">
            <span className="text-[11px] text-teal-200 uppercase font-semibold block">Weekly Self-Reported</span>
            <span className="text-xl font-extrabold text-white">{weeklyMinutes} mins</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3">
            <span className="text-[11px] text-teal-200 uppercase font-semibold block">Total Activity Time</span>
            <span className="text-xl font-extrabold text-white">{totalActivityMinutes} mins</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3">
            <span className="text-[11px] text-teal-200 uppercase font-semibold block">Completed Sessions</span>
            <span className="text-xl font-extrabold text-white">{totalCompletedCount} logged</span>
          </div>
        </div>
      </motion.div>

      {/* Mandatory Clinical Disclaimer */}
      <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-950 text-xs flex items-start space-x-3 shadow-2xs">
        <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="block font-bold text-amber-900 mb-0.5">General Wellness & Safety Guidance:</strong>
          {EXERCISE_SAFETY_DISCLAIMER}
        </div>
      </div>

      {/* Collapsible User Exercise Preferences Drawer */}
      <AnimatePresence>
        {prefsOpen && (
          <motion.form
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSavePreferences}
            className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-card space-y-5 overflow-hidden text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Your Exercise Profile & Physical Limitations</h2>
                <p className="text-slate-500">Used alongside your medical reports and doctor instructions to guide general wellness recommendations.</p>
              </div>
              <button type="button" onClick={() => setPrefsOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Current Fitness Level</label>
                <select
                  value={preferences.fitness_level}
                  onChange={e => setPreferences(p => ({ ...p, fitness_level: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-medical-500 outline-none"
                >
                  <option value="Beginner">Beginner (Gentle, joint-friendly pace)</option>
                  <option value="Intermediate">Intermediate (Moderate daily stamina)</option>
                  <option value="Advanced">Advanced (Active wellness conditioning)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Stated Physical Limitations / Restrictions</label>
                <input
                  type="text"
                  value={preferences.physical_limitations || ''}
                  onChange={e => setPreferences(p => ({ ...p, physical_limitations: e.target.value }))}
                  placeholder="e.g., Mild knee stiffness, recent surgery, dizziness, lower back sensitivity..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-medical-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Preferred Exercise Categories</label>
                <div className="flex flex-wrap gap-1.5">
                  {EXERCISE_CATEGORIES.filter(c => c.id !== 'all').map(cat => {
                    const selected = (preferences.exercise_preferences || []).includes(cat.id);
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => togglePrefCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl font-semibold border transition-all ${
                          selected
                            ? 'bg-medical-600 text-white border-medical-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Available Equipment</label>
                <div className="flex flex-wrap gap-1.5">
                  {['None', 'Chair', 'Wall', 'Supportive Walking Shoes', 'Light Resistance Band', 'Stationary Bike', 'Mat'].map(eq => {
                    const selected = (preferences.available_equipment || []).includes(eq);
                    return (
                      <button
                        type="button"
                        key={eq}
                        onClick={() => toggleEquipment(eq)}
                        className={`px-3 py-1.5 rounded-xl font-semibold border transition-all ${
                          selected
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {eq}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <label className="flex items-start space-x-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(preferences.doctor_cleared)}
                onChange={e => setPreferences(p => ({ ...p, doctor_cleared: e.target.checked }))}
                className="w-4 h-4 rounded text-medical-600 mt-0.5"
              />
              <span className="text-slate-600 leading-relaxed">
                I confirm my healthcare provider or physiotherapist has cleared me for light general wellness movement, and I have no unaddressed concerning symptoms.
              </span>
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPrefsOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-medical-600 hover:bg-medical-700 text-white font-bold shadow-xs"
              >
                Save & Refresh Recommendations
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-1.5 bg-white rounded-2xl p-2 border border-slate-200/80 shadow-card overflow-x-auto no-scrollbar">
        {[
          { id: 'dashboard', label: 'Recommended & Categories', icon: Sparkles },
          { id: 'planner', label: 'Daily Routine Planner', icon: Calendar },
          { id: 'progress', label: 'Progress & History', icon: TrendingUp }
        ].map(tab => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-gradient-to-r from-medical-600 to-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <TabIcon className="w-4 h-4" />
              <span>{tab.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Loading / Error State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map(n => (
            <div key={n} className="bg-white rounded-3xl p-6 border border-slate-200/80 space-y-3 animate-pulse">
              <div className="h-4 w-24 bg-slate-200 rounded-md" />
              <div className="h-6 w-3/4 bg-slate-200 rounded-md" />
              <div className="h-24 w-full bg-slate-100 rounded-2xl" />
              <div className="h-8 w-full bg-slate-200 rounded-xl" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-xs text-rose-900 flex items-center justify-between">
          <span>{loadError}</span>
          <button onClick={loadAllFitnessData} className="px-3 py-1.5 bg-rose-600 text-white rounded-xl font-bold">
            Retry
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {/* TAB 1: RECOMMENDED FOR YOU + CATEGORIES + CATALOG */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="tab-dashboard"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* SECTION 2: RECOMMENDED FOR YOU */}
              <section className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-medical-600 to-teal-500 text-white flex items-center justify-center shadow-sm flex-shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">Recommended For You</h2>
                      <p className="text-xs text-slate-500">
                        General wellness exercises aligned with your uploaded medical reports ({reports.length}), doctor instructions ({instructions.length}), and preferences.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPrefsOpen(true)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                    >
                      Edit Limitations / Preferences
                    </button>
                    <button
                      onClick={() => runRecommendationEngine(reports, instructions, preferences)}
                      disabled={aiLoading}
                      className="text-xs font-bold px-3.5 py-1.5 rounded-xl bg-medical-50 hover:bg-medical-100 text-medical-700 border border-medical-200 transition-colors"
                    >
                      {aiLoading ? 'Analyzing...' : 'Refresh Guidance'}
                    </button>
                  </div>
                </div>

                {/* Medical Reports & Doctor Context Analyzed Chips */}
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-bold text-slate-500 uppercase tracking-wider mr-1">Context Checked:</span>
                  {reports.length > 0 ? (
                    reports.slice(0, 2).map(rep => (
                      <span key={rep.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-medical-50 text-medical-800 border border-medical-100 font-medium">
                        <FileText className="w-3 h-3" />
                        {rep.report_title}
                      </span>
                    ))
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">No medical reports uploaded yet</span>
                  )}
                  {instructions.filter(i => !i.is_completed).slice(0, 2).map(inst => (
                    <span key={inst.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-100 font-medium">
                      <ClipboardList className="w-3 h-3" />
                      {inst.title}
                    </span>
                  ))}
                  {profile?.age && (
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                      Age: {profile.age} yrs
                    </span>
                  )}
                </div>

                {aiLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map(i => (
                      <div key={i} className="h-32 rounded-2xl bg-slate-100 animate-pulse" />
                    ))}
                  </div>
                ) : recResult?.requiresDoctorClearance ? (
                  <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950 space-y-2">
                    <div className="flex items-center space-x-2 font-bold text-sm text-rose-900">
                      <AlertTriangle className="w-5 h-5 text-rose-600" />
                      <span>Doctor or Physiotherapist Guidance Recommended</span>
                    </div>
                    <p className="text-xs leading-relaxed">{recResult.safetyNotice}</p>
                    {recResult.reportInsights?.map((ins, i) => (
                      <p key={i} className="text-[11px] font-semibold text-rose-800">• {ins}</p>
                    ))}
                  </div>
                ) : recResult ? (
                  <div className="space-y-4">
                    {recResult.reportInsights?.length > 0 && (
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700 space-y-1">
                        <strong className="text-slate-900 flex items-center gap-1.5">
                          <Info className="w-4 h-4 text-medical-600" />
                          <span>Wellness Insights From Your Health Information:</span>
                        </strong>
                        <ul className="space-y-0.5 pl-5 list-disc text-[11px] text-slate-600">
                          {recResult.reportInsights.map((ins, i) => <li key={i}>{ins}</li>)}
                        </ul>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recResult.recommendations?.map((rec, idx) => (
                        <motion.div
                          key={rec.id}
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                          className="p-4 rounded-2xl border border-medical-100 bg-gradient-to-br from-white to-medical-50/30 hover:shadow-card transition-all flex flex-col justify-between space-y-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 uppercase">
                                {rec.category}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                {rec.difficulty}
                              </span>
                            </div>

                            <h3
                              onClick={() => navigate(`/fitness/exercise/${rec.id}`)}
                              className="font-bold text-slate-900 text-sm hover:text-medical-700 cursor-pointer"
                            >
                              {rec.exercise_name}
                            </h3>

                            <p className="text-[11px] font-medium text-medical-800 bg-medical-50/80 px-2.5 py-1.5 rounded-xl border border-medical-100">
                              {rec.reason}
                            </p>

                            <p className="text-[11px] text-slate-600 line-clamp-2">{rec.benefits}</p>

                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                              <span><Clock className="w-3 h-3 inline mr-1 text-medical-600" />{Math.max(1, Math.round((rec.suggestedDurationSeconds || rec.durationSeconds) / 60))} min</span>
                              {rec.suggestedRepetitions && <span>• {rec.suggestedRepetitions}</span>}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                            <button
                              onClick={() => navigate(`/fitness/exercise/${rec.id}`)}
                              className="text-xs font-bold text-medical-700 hover:underline flex items-center gap-1"
                            >
                              <span>Demo & Details</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleAddExerciseToDaily(rec)}
                              className="px-3 py-1.5 rounded-xl bg-medical-600 hover:bg-medical-700 text-white text-[11px] font-bold flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Daily</span>
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>

              {/* SECTION 3: EXERCISE CATEGORIES & ANIMATED CATALOG */}
              <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Exercise Categories & Guided Demonstrations</h2>
                    <p className="text-xs text-slate-500">Click any exercise card to view animated movement demonstrations, posture cues, and full instructions.</p>
                  </div>

                  <div className="flex items-center space-x-1.5 text-xs">
                    <span className="text-slate-400 font-medium">Level:</span>
                    {['all', 'Beginner', 'Intermediate'].map(diff => (
                      <button
                        key={diff}
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`px-2.5 py-1 rounded-lg capitalize transition-all ${
                          selectedDifficulty === diff
                            ? 'bg-slate-900 text-white font-bold'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animated Category Filter Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                  {EXERCISE_CATEGORIES.map(cat => {
                    const CatIcon = CATEGORY_ICON_MAP[cat.icon] || Sparkles;
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <motion.button
                        key={cat.id}
                        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'bg-gradient-to-br from-medical-600 to-teal-600 text-white border-transparent shadow-md'
                            : 'bg-white border-slate-200/80 text-slate-700 hover:border-medical-300 shadow-2xs'
                        }`}
                      >
                        <motion.div
                          animate={isSelected && !prefersReducedMotion ? { rotate: [0, -8, 8, 0] } : {}}
                          transition={{ duration: 0.5 }}
                          className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-medical-50 text-medical-700'
                          }`}
                        >
                          <CatIcon className="w-4 h-4" />
                        </motion.div>
                        <span className="text-xs font-bold truncate">{cat.name}</span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Exercise Cards Grid */}
                {filteredExercises.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 text-xs text-slate-500">
                    No exercises match that category and difficulty filter.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredExercises.map(ex => {
                      const isExpanded = expandedCardId === ex.id;
                      return (
                        <motion.div
                          key={ex.id}
                          whileHover={prefersReducedMotion ? undefined : { y: -4, transition: { duration: 0.2 } }}
                          className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-card hover:shadow-card-hover flex flex-col justify-between transition-all"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 uppercase tracking-wider">
                                {ex.category}
                              </span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                ex.difficulty === 'Beginner' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {ex.difficulty}
                              </span>
                            </div>

                            <h3
                              onClick={() => navigate(`/fitness/exercise/${ex.id}`)}
                              className="font-bold text-slate-900 text-base leading-snug mb-1 cursor-pointer hover:text-medical-700 transition-colors"
                            >
                              {ex.exercise_name}
                            </h3>
                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                              {ex.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 pt-2 border-t border-slate-100">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-medical-600" />
                                {Math.max(1, Math.round(ex.durationSeconds / 60))} min
                              </span>
                              <span className="text-slate-300">•</span>
                              <span>{ex.equipment}</span>
                            </div>

                            {/* Expandable Quick Steps Preview */}
                            <button
                              type="button"
                              onClick={() => setExpandedCardId(isExpanded ? null : ex.id)}
                              className="mt-2.5 text-[11px] font-semibold text-slate-500 hover:text-medical-700 flex items-center gap-1"
                            >
                              <span>{isExpanded ? 'Hide quick steps' : 'Quick steps preview'}</span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>

                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="mt-2 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600 space-y-1 overflow-hidden"
                                >
                                  {ex.instructions.slice(0, 3).map((step, idx) => (
                                    <p key={idx}>{idx + 1}. {step}</p>
                                  ))}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                            <button
                              onClick={() => navigate(`/fitness/exercise/${ex.id}`)}
                              className="text-xs font-bold text-medical-600 hover:text-medical-800 flex items-center gap-1"
                            >
                              <span>Demo & Details</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleAddExerciseToDaily(ex)}
                                className="p-2 rounded-xl bg-slate-100 hover:bg-medical-50 text-slate-700 hover:text-medical-700 transition-colors"
                                title="Add to Daily Routine"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <motion.button
                                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                                onClick={() => startExerciseSession([ex], ex.exercise_name)}
                                className="px-3 py-1.5 rounded-xl bg-medical-600 hover:bg-medical-700 text-white text-xs font-bold shadow-xs flex items-center gap-1"
                              >
                                <Play className="w-3 h-3 fill-white" />
                                <span>Start</span>
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </section>
            </motion.div>
          )}

          {/* TAB 2: DAILY EXERCISE ROUTINE PLANNER */}
          {activeTab === 'planner' && (
            <motion.div
              key="tab-planner"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Today's Active Daily Routine Card */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-medical-50 text-medical-700">
                      Daily Routine ({todayStr})
                    </span>
                    <h2 className="text-xl font-extrabold text-slate-900 mt-1">
                      {dailyRoutine?.name || "Today's Wellness Routine"}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Total Planned Time: <strong className="text-slate-800">{Math.max(1, Math.round(totalPlannedSeconds / 60))} minutes ({totalPlannedSeconds}s)</strong> • Reorder, adjust duration, or check off items below.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setRoutineModalOpen(true)}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Routine</span>
                    </button>

                    <motion.button
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                      disabled={dailyItems.length === 0}
                      onClick={() => startExerciseSession(dailyItems, dailyRoutine?.name || "Today's Routine")}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-medical-600 to-teal-600 hover:from-medical-700 hover:to-teal-700 disabled:opacity-50 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Start Daily Timer</span>
                    </motion.button>
                  </div>
                </div>

                {/* Animated Daily Completion Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-600">Daily Routine Completion</span>
                    <span className="text-medical-700">{dailyCompletionPct}% Completed ({completedDailyCount} of {dailyItems.length})</span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-medical-500 to-emerald-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${dailyCompletionPct}%` }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                {/* Reorderable, Editable Daily Routine Items */}
                {dailyItems.length === 0 ? (
                  <div className="p-8 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 space-y-2">
                    <p>No exercises in your daily routine yet.</p>
                    <button
                      onClick={() => setActiveTab('dashboard')}
                      className="px-4 py-2 rounded-xl bg-medical-600 text-white font-bold"
                    >
                      Browse Exercises to Add
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {dailyItems.map((item, idx) => {
                      const itemId = item.id || item.exerciseId || idx;
                      const isDone = item.completion_status === 'completed';
                      const durationSec = item.durationSeconds || item.duration || 60;
                      return (
                        <motion.div
                          key={itemId}
                          layout={!prefersReducedMotion}
                          className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                            isDone ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-50/70 border-slate-200/80'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <button
                              type="button"
                              onClick={() => handleToggleDailyItemStatus(itemId)}
                              className="text-emerald-600 hover:scale-110 transition-transform flex-shrink-0"
                              title={isDone ? 'Mark pending' : 'Mark completed'}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-5 h-5 fill-emerald-100 text-emerald-600" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-400" />
                              )}
                            </button>

                            <div>
                              <span
                                onClick={() => item.exerciseId && navigate(`/fitness/exercise/${item.exerciseId}`)}
                                className={`text-sm font-bold cursor-pointer hover:text-medical-700 ${
                                  isDone ? 'line-through text-slate-500' : 'text-slate-900'
                                }`}
                              >
                                {idx + 1}. {item.name}
                              </span>
                              <span className="block text-[11px] text-slate-500">{item.category}</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 justify-end">
                            {/* Manual Duration Setter */}
                            <div className="flex items-center bg-white rounded-xl border border-slate-200 px-2 py-1 text-xs font-mono">
                              <button
                                type="button"
                                onClick={() => handleChangeDailyItemDuration(itemId, -30)}
                                className="px-1.5 text-slate-500 hover:text-slate-900 font-bold"
                                title="Decrease 30s"
                              >
                                -
                              </button>
                              <span className="px-2 font-bold text-slate-800">{durationSec}s</span>
                              <button
                                type="button"
                                onClick={() => handleChangeDailyItemDuration(itemId, 30)}
                                className="px-1.5 text-slate-500 hover:text-slate-900 font-bold"
                                title="Increase 30s"
                              >
                                +
                              </button>
                            </div>

                            {/* Reorder Controls */}
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveDailyItem(idx, -1)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === dailyItems.length - 1}
                              onClick={() => handleMoveDailyItem(idx, 1)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRemoveDailyItem(itemId)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200"
                              title="Remove from routine"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Saved Routines Library */}
              <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-900">Saved Wellness Routines</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {routines.map(routine => (
                    <div
                      key={routine.id}
                      className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-card flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-medical-50 text-medical-800 uppercase">
                            {routine.category || 'Wellness'}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            {routine.target_duration_mins || 15} mins
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">{routine.name || routine.routine_name}</h4>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{routine.description}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <button
                          onClick={() => startExerciseSession(routine.exercises || [], routine.name || routine.routine_name)}
                          className="px-3.5 py-1.5 rounded-xl bg-medical-600 hover:bg-medical-700 text-white font-bold text-xs flex items-center gap-1"
                        >
                          <Play className="w-3 h-3 fill-white" />
                          <span>Start</span>
                        </button>
                        <button
                          onClick={() => handleDeleteRoutine(routine.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                          title="Delete routine"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: PROGRESS TRACKING & EXERCISE HISTORY */}
          {activeTab === 'progress' && (
            <motion.div
              key="tab-progress"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Self-reported notice */}
              <div className="p-3.5 rounded-2xl bg-medical-50/70 border border-medical-200 text-xs text-medical-950 flex items-center gap-2.5">
                <Info className="w-4 h-4 text-medical-600 flex-shrink-0" />
                <span>
                  All charts and totals below reflect <strong>self-reported wellness activity</strong> only and are not presented as clinical or medical measurements.
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Weekly Activity Minutes */}
                <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2 mb-1">
                    <Activity className="w-5 h-5 text-medical-600" />
                    <span>Weekly Self-Reported Activity Minutes</span>
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">Minutes logged across recent sessions</p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={past7DaysChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', fontSize: '12px' }} />
                        <Bar dataKey="minutes" name="Minutes" fill="#0284c7" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Category Distribution */}
                <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-2 mb-1">
                      <Target className="w-5 h-5 text-teal-600" />
                      <span>Activity Category Balance</span>
                    </h3>
                    <p className="text-xs text-slate-500 mb-4">Self-reported time across movement types</p>
                    <div className="h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryChartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                          <XAxis type="number" stroke="#94a3b8" fontSize={10} />
                          <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={10} width={75} />
                          <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', fontSize: '12px' }} />
                          <Bar dataKey="minutes" name="Minutes" fill="#0d9488" radius={[0, 6, 6, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="pt-2 text-xs text-slate-400 text-center">
                    Total logged wellness time: <strong>{totalActivityMinutes} mins</strong> ({totalCompletedCount} sessions)
                  </div>
                </div>
              </div>

              {/* Exercise History Table */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-medical-600" />
                  <span>Self-Reported Exercise History</span>
                </h3>

                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Exercise / Routine</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Duration</th>
                        <th className="px-4 py-3">Self Feedback</th>
                        <th className="px-4 py-3">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {exerciseLogs.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="text-center py-6 text-slate-400">
                            No self-reported exercise sessions recorded yet.
                          </td>
                        </tr>
                      ) : (
                        exerciseLogs.slice().reverse().map(log => (
                          <tr key={log.id} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">
                              {(log.activity_date || log.completed_at || '').slice(0, 10)}
                            </td>
                            <td className="px-4 py-3 font-bold text-slate-900">{log.exercise_name}</td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px]">
                                {log.category}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-semibold text-medical-700">
                              {log.duration_minutes || log.duration} mins
                            </td>
                            <td className="px-4 py-3 text-slate-600">{log.user_feedback || 'Moderate'}</td>
                            <td className="px-4 py-3 text-slate-500 text-[11px] max-w-xs truncate">{log.notes || '—'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* LIVE SESSION TIMER + SYNCHRONIZED ANIMATED DEMO MODAL */}
      <AnimatePresence>
        {sessionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="bg-white rounded-3xl p-6 md:p-7 max-w-2xl w-full shadow-2xl border border-slate-100 relative max-h-[92vh] overflow-y-auto space-y-5"
            >
              {!sessionCompleted ? (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-bold text-medical-700">
                      {sessionTitle} • Exercise {currentExerciseIdx + 1} of {sessionExercises.length}
                    </span>
                    <button
                      onClick={() => {
                        if (window.confirm('Stop and exit this exercise session?')) {
                          setSessionModalOpen(false);
                          setIsTimerRunning(false);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Close Session"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                    {/* Synced Exercise Demonstration */}
                    <ExerciseDemoPlayer exercise={currentSessionEx} compact autoPlay={isTimerRunning} />

                    {/* Timer Controls Column */}
                    <div className="text-center space-y-4">
                      <div>
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 uppercase">
                          {currentSessionEx.category || 'Wellness'}
                        </span>
                        <h3 className="text-lg font-extrabold text-slate-900 mt-1.5">
                          {currentSessionEx.name}
                        </h3>
                      </div>

                      <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                        <svg className="w-36 h-36 transform -rotate-90">
                          <circle cx="72" cy="72" r="60" stroke="#f1f5f9" strokeWidth="9" fill="transparent" />
                          <circle
                            cx="72"
                            cy="72"
                            r="60"
                            stroke="#0284c7"
                            strokeWidth="9"
                            strokeDasharray="377"
                            strokeDashoffset={377 * (1 - timeRemaining / currentTotalDuration)}
                            strokeLinecap="round"
                            fill="transparent"
                            className="transition-all duration-1000 ease-linear"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-3xl font-extrabold text-slate-900 font-mono">
                            {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-slate-400">
                            {isTimerRunning ? 'Active' : 'Paused'}
                          </span>
                        </div>
                      </div>

                      {/* Start / Pause / Resume / Reset / Next */}
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => {
                            if (currentExerciseIdx > 0) {
                              const prevIdx = currentExerciseIdx - 1;
                              setCurrentExerciseIdx(prevIdx);
                              setTimeRemaining(sessionExercises[prevIdx].durationSeconds || 60);
                            }
                          }}
                          disabled={currentExerciseIdx === 0}
                          className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-40"
                          title="Previous Exercise"
                        >
                          <SkipBack className="w-4 h-4" />
                        </button>

                        <button
                          onClick={handleResetCurrentTimer}
                          className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                          title="Reset Timer"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setIsTimerRunning(!isTimerRunning)}
                          className="p-3.5 rounded-2xl bg-medical-600 text-white shadow-md hover:bg-medical-700"
                          title={isTimerRunning ? 'Pause' : 'Start / Resume'}
                        >
                          {isTimerRunning ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
                        </button>

                        <button
                          onClick={() => {
                            if (currentExerciseIdx < sessionExercises.length - 1) {
                              const nextIdx = currentExerciseIdx + 1;
                              setCurrentExerciseIdx(nextIdx);
                              setTimeRemaining(sessionExercises[nextIdx].durationSeconds || 60);
                            } else {
                              setIsTimerRunning(false);
                              setSessionCompleted(true);
                            }
                          }}
                          className="p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
                          title="Next Exercise / Complete"
                        >
                          <SkipForward className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          setIsTimerRunning(false);
                          setSessionCompleted(true);
                        }}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-800 block mx-auto"
                      >
                        Finish & Log Now
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center space-y-5 py-4"
                >
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-xl">
                    <Award className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-extrabold text-slate-900">Session Completed!</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Well done! Rate how this general wellness session felt to save it to your personal activity log.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto">
                    {['Easy', 'Moderate', 'Challenging'].map(rating => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setSessionFeedback(rating)}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                          sessionFeedback === rating
                            ? 'bg-medical-50 text-medical-800 border-medical-500'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {rating}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleFinishSession}
                    className="w-full max-w-sm py-3 rounded-2xl bg-gradient-to-r from-medical-600 to-teal-600 text-white font-bold text-sm shadow-md"
                  >
                    Save Self-Reported Activity
                  </button>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CUSTOM ROUTINE BUILDER MODAL */}
      <AnimatePresence>
        {routineModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto space-y-4 text-xs"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-900">Create Daily Routine</h3>
                <button onClick={() => setRoutineModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveCustomRoutine} className="space-y-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Routine Name</label>
                  <input
                    type="text"
                    value={newRoutineName}
                    onChange={e => setNewRoutineName(e.target.value)}
                    placeholder="e.g., Gentle Evening Stretch & Breathwork"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Notes / Goal (Optional)</label>
                  <input
                    type="text"
                    value={newRoutineDesc}
                    onChange={e => setNewRoutineDesc(e.target.value)}
                    placeholder="e.g., Unwind upper-back tension after desk work"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Selected Exercises ({newRoutineExercises.length})
                  </label>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 min-h-[70px] space-y-1.5">
                    {newRoutineExercises.length === 0 ? (
                      <p className="text-slate-400 text-center py-3">Select exercises below to add</p>
                    ) : (
                      newRoutineExercises.map((item, idx) => (
                        <div key={item.id} className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200">
                          <span className="font-semibold text-slate-800">{idx + 1}. {item.exercise_name}</span>
                          <button
                            type="button"
                            onClick={() => setNewRoutineExercises(prev => prev.filter(e => e.id !== item.id))}
                            className="text-slate-400 hover:text-rose-600 font-bold"
                          >
                            ✕
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="max-h-44 overflow-y-auto space-y-1.5 p-2 rounded-xl border border-slate-200 bg-slate-50">
                  {EXERCISES.map(ex => (
                    <div key={ex.id} className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-100">
                      <div>
                        <span className="font-bold text-slate-900">{ex.exercise_name}</span>
                        <span className="text-[10px] text-slate-400 block">{ex.category} • {Math.round(ex.durationSeconds / 60)} min</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!newRoutineExercises.some(e => e.id === ex.id)) {
                            setNewRoutineExercises(prev => [...prev, ex]);
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-medical-50 text-medical-700 hover:bg-medical-100 font-bold"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setRoutineModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-medical-600 hover:bg-medical-700 text-white font-bold"
                  >
                    Save Routine
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
