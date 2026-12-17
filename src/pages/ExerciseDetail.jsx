import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { useNotifications } from '../context/NotificationContext';
import { getExerciseById, EXERCISES, EXERCISE_SAFETY_DISCLAIMER } from '../lib/exerciseData';
import ExerciseDemoPlayer from '../components/fitness/ExerciseDemoPlayer';
import {
  ArrowLeft,
  Clock,
  Repeat,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  Plus,
  Play,
  ChevronRight,
  HeartPulse,
  Info,
  XCircle
} from 'lucide-react';

export default function ExerciseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useNotifications();
  const prefersReducedMotion = useReducedMotion();

  const exercise = getExerciseById(id);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [addingToRoutine, setAddingToRoutine] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveStepIdx(0);
    setAddedFeedback(false);
  }, [id]);

  if (!exercise) {
    return (
      <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 shadow-card max-w-xl mx-auto mt-10 space-y-4">
        <XCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Exercise Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested exercise could not be located in the CareVista catalog.
        </p>
        <button
          onClick={() => navigate('/fitness')}
          className="px-5 py-2.5 rounded-xl bg-medical-600 text-white text-xs font-bold hover:bg-medical-700"
        >
          Back to Exercise & Fitness
        </button>
      </div>
    );
  }

  const relatedExercises = (exercise.related_ids || [])
    .map(rid => getExerciseById(rid))
    .filter(Boolean);

  const handleAddToDailyRoutine = async () => {
    if (!user) return;
    setAddingToRoutine(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const routines = await dataService.getExerciseRoutines(user.id);
      let dailyRoutine = routines.find(r => r.routine_date === todayStr) || routines[0];

      const newItem = {
        id: 'item-' + Date.now(),
        exerciseId: exercise.id,
        exercise_id: exercise.id,
        name: exercise.exercise_name,
        category: exercise.category,
        durationSeconds: exercise.durationSeconds || 60,
        duration: exercise.durationSeconds || 60,
        sequence_order: (dailyRoutine?.exercises?.length || 0) + 1,
        completion_status: 'pending'
      };

      if (dailyRoutine) {
        const updatedExercises = [...(dailyRoutine.exercises || []), newItem];
        await dataService.saveExerciseRoutine({
          ...dailyRoutine,
          routine_date: todayStr,
          exercises: updatedExercises
        });
      } else {
        await dataService.saveExerciseRoutine({
          user_id: user.id,
          name: "Today's Wellness Routine",
          routine_name: "Today's Wellness Routine",
          routine_date: todayStr,
          description: 'Personalized daily general wellness movement sequence',
          category: exercise.category,
          exercises: [newItem]
        });
      }

      setAddedFeedback(true);
      showToast(`"${exercise.exercise_name}" added to your Daily Routine!`, 'success', 'Routine Updated');
    } catch (err) {
      showToast('Failed to add to routine: ' + err.message, 'error');
    } finally {
      setAddingToRoutine(false);
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-8"
    >
      {/* Top Breadcrumb Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate('/fitness')}
          className="inline-flex items-center space-x-2 text-xs font-bold text-slate-600 hover:text-medical-700 bg-white px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Exercise & Fitness</span>
        </button>

        <div className="flex items-center gap-2">
          <motion.button
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            disabled={addingToRoutine}
            onClick={handleAddToDailyRoutine}
            className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all ${
              addedFeedback
                ? 'bg-emerald-600 text-white'
                : 'bg-white border border-medical-200 text-medical-700 hover:bg-medical-50'
            }`}
          >
            {addedFeedback ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{addedFeedback ? 'Added to Daily Routine' : 'Add to Daily Routine'}</span>
          </motion.button>

          <motion.button
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            onClick={() => navigate('/fitness', { state: { startExerciseId: exercise.id } })}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-medical-600 to-teal-600 hover:from-medical-700 hover:to-teal-700 text-white text-xs font-bold shadow-sm transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Start Timer Session</span>
          </motion.button>
        </div>
      </div>

      {/* Main Header Banner */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 uppercase tracking-wider">
            {exercise.category}
          </span>
          <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${
            exercise.difficulty === 'Beginner'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-amber-100 text-amber-800'
          }`}>
            {exercise.difficulty} Level
          </span>
          {exercise.tags?.map(tag => (
            <span key={tag} className="text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600">
              {tag}
            </span>
          ))}
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            {exercise.exercise_name}
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-3xl">
            {exercise.description}
          </p>
        </div>

        {/* Key Metadata Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="flex items-center space-x-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="w-9 h-9 rounded-xl bg-medical-100 text-medical-700 flex items-center justify-center flex-shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Estimated Duration</span>
              <span className="text-xs font-bold text-slate-900">{Math.max(1, Math.round((exercise.durationSeconds || 60) / 60))} minute(s) ({exercise.durationSeconds}s)</span>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center flex-shrink-0">
              <Repeat className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Suggested Repetitions</span>
              <span className="text-xs font-bold text-slate-900">{exercise.repetitions || 'Self-paced comfort'}</span>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
              <Wrench className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Equipment Required</span>
              <span className="text-xs font-bold text-slate-900">{exercise.equipment || 'None'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Demonstration + Step-by-Step Instructions Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <ExerciseDemoPlayer
            exercise={exercise}
            autoPlay
            onStepChange={(idx) => setActiveStepIdx(idx)}
          />

          {/* General Benefits & Purpose Card */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-card space-y-2">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-teal-600" />
              <span>Purpose & General Wellness Benefits</span>
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">{exercise.purpose}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{exercise.benefits}</p>
            <div className="pt-1 text-[11px] text-slate-500">
              <strong>Primary Areas Engaged:</strong> {exercise.targetMuscle}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          {/* Step-by-Step Instructions */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Step-by-Step Instructions</h2>
              <span className="text-[11px] font-semibold text-medical-700 bg-medical-50 px-2.5 py-0.5 rounded-full">
                {exercise.instructions?.length || 0} Steps
              </span>
            </div>

            <ol className="space-y-2.5">
              {exercise.instructions?.map((step, idx) => {
                const isHighlighted = idx === activeStepIdx;
                return (
                  <li
                    key={idx}
                    onClick={() => setActiveStepIdx(idx)}
                    className={`cursor-pointer p-3 rounded-2xl border text-xs transition-all flex items-start space-x-3 ${
                      isHighlighted
                        ? 'bg-medical-50/70 border-medical-300 shadow-2xs'
                        : 'bg-slate-50/60 border-slate-200/60 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-[11px] flex-shrink-0 ${
                      isHighlighted
                        ? 'bg-medical-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="text-slate-700 leading-relaxed pt-0.5">{step}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Correct Posture Guidance & Common Mistakes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-emerald-50/70 rounded-3xl p-5 border border-emerald-200/80 space-y-2">
              <h3 className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Correct Posture Cues</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-emerald-900 leading-relaxed">
                {(exercise.posture_guidance || []).map((cue, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-rose-50/70 rounded-3xl p-5 border border-rose-200/80 space-y-2">
              <h3 className="text-xs font-bold text-rose-950 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Common Mistakes to Avoid</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-rose-900 leading-relaxed">
                {(exercise.common_mistakes || []).map((mistake, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold">•</span>
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Safety Precautions */}
          <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-xs text-amber-950 flex items-start space-x-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-amber-900 mb-0.5">Safety Precautions & Wellness Disclaimer</strong>
              <p className="leading-relaxed mb-1.5">{exercise.safety_precautions || exercise.precautions}</p>
              <p className="text-[11px] text-amber-800/90">{EXERCISE_SAFETY_DISCLAIMER}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Exercises Section */}
      {relatedExercises.length > 0 && (
        <div className="space-y-3 pt-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-medical-600" />
            <span>Related Gentle Exercises</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedExercises.map(rel => (
              <motion.div
                key={rel.id}
                whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                onClick={() => navigate(`/fitness/exercise/${rel.id}`)}
                className="cursor-pointer bg-white rounded-2xl p-4 border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all flex items-center justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                    {rel.category}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm mt-1.5">{rel.exercise_name}</h3>
                  <span className="text-[11px] text-slate-500">
                    {Math.max(1, Math.round((rel.durationSeconds || 60) / 60))} min • {rel.difficulty}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
