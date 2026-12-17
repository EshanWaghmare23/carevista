import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { useNotifications } from '../context/NotificationContext';
import {
  FolderHeart,
  Search,
  Download,
  Trash2,
  FileText,
  Pill,
  ClipboardList,
  Calendar,
  Activity,
  Printer,
  Sparkles,
  HelpCircle,
  Plus
} from 'lucide-react';

export default function HealthRecords() {
  const { t } = useTranslation();
  const { user, profile } = useAuth();
  const { showToast } = useNotifications();

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const [reports, setReports] = useState([]);
  const [instructions, setInstructions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [appointments, setAppointments] = useState([]);

  // Question generator state
  const [doctorQuestions, setDoctorQuestions] = useState([
    'How do my latest lipid and hemoglobin tests compare to previous baseline results?',
    'Are there specific dietary restrictions or adjustments I should follow for the next 2 months?',
    'Should any of my current daily supplements be modified or discontinued?'
  ]);
  const [newQuestion, setNewQuestion] = useState('');

  useEffect(() => {
    loadAllRecords();
  }, [user]);

  const loadAllRecords = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [reps, insts, meds, syms, apts] = await Promise.all([
        dataService.getReports(user.id),
        dataService.getInstructions(user.id),
        dataService.getMedicineReminders(user.id),
        dataService.getSymptoms(user.id),
        dataService.getAppointments(user.id)
      ]);
      setReports(reps);
      setInstructions(insts);
      setMedicines(meds);
      setSymptoms(syms);
      setAppointments(apts);
    } catch (err) {
      console.error('Records load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    setDoctorQuestions(prev => [...prev, newQuestion.trim()]);
    setNewQuestion('');
    showToast('Question added to your visit agenda', 'success');
  };

  const handleRemoveQuestion = (idx) => {
    setDoctorQuestions(prev => prev.filter((_, i) => i !== idx));
  };

  const handleExportSummary = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <FolderHeart className="w-7 h-7 text-medical-600" />
            <span>{t('nav.healthRecords')}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            Unified medical history, doctor guidelines, diagnostic archives, and doctor consultation planner.
          </p>
        </div>

        <button
          onClick={handleExportSummary}
          className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
        >
          <Printer className="w-4 h-4" />
          <span>Export Health Summary</span>
        </button>
      </div>

      {/* Prepare Questions for Doctor Visit Card */}
      <div className="bg-gradient-to-r from-medical-50 via-teal-50 to-white rounded-3xl p-6 md:p-8 border border-medical-200/80 shadow-card">
        <div className="flex items-center space-x-2.5 mb-3">
          <div className="w-9 h-9 rounded-xl bg-medical-600 text-white flex items-center justify-center font-bold shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">Doctor Consultation Question Planner</h3>
            <p className="text-xs text-slate-500">Organize key questions to ask your physician during your next visit</p>
          </div>
        </div>

        <div className="space-y-3 mt-4">
          {doctorQuestions.map((q, idx) => (
            <div
              key={idx}
              className="p-3 rounded-2xl bg-white border border-medical-200/60 shadow-2xs flex items-center justify-between gap-3 text-xs text-slate-800"
            >
              <div className="flex items-center space-x-2.5">
                <span className="w-6 h-6 rounded-full bg-medical-100 text-medical-800 font-bold flex items-center justify-center text-[10px] flex-shrink-0">
                  {idx + 1}
                </span>
                <span>{q}</span>
              </div>
              <button
                onClick={() => handleRemoveQuestion(idx)}
                className="text-slate-400 hover:text-rose-600 text-xs px-2 py-1"
                title="Remove question"
              >
                ✕
              </button>
            </div>
          ))}

          <form onSubmit={handleAddQuestion} className="flex items-center space-x-2 pt-2">
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Type a new question for your doctor..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-medical-600 hover:bg-medical-700 text-white font-bold text-xs shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Question</span>
            </button>
          </form>
        </div>
      </div>

      {/* Search and Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-card">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reports, instructions, medicines..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
          />
        </div>

        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto no-scrollbar">
          {['all', 'reports', 'medicines', 'instructions', 'symptoms', 'appointments'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                activeTab === tab ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Records Sections */}
      <div className="space-y-6">
        {/* Reports Section */}
        {(activeTab === 'all' || activeTab === 'reports') && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileText className="w-5 h-5 text-medical-600" />
              <span>Diagnostic Reports ({reports.length})</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reports
                .filter(r => r.report_title?.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(r => (
                  <div key={r.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm truncate">{r.report_title}</span>
                      <span className="text-[10px] text-slate-400">{r.report_date}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{r.ai_summary || 'Analyzed'}</p>
                    <div className="pt-2 flex items-center justify-between text-[11px] text-teal-700 font-semibold">
                      <span>Category: {r.report_category}</span>
                      <span>Verified</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Medicines Section */}
        {(activeTab === 'all' || activeTab === 'medicines') && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Pill className="w-5 h-5 text-teal-600" />
              <span>Medication Regimen ({medicines.length})</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {medicines
                .filter(m => m.medicine_name?.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(m => (
                  <div key={m.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-1.5 text-xs">
                    <h4 className="font-bold text-slate-900 text-sm">{m.medicine_name}</h4>
                    <p className="text-slate-600">{m.dosage} • {m.frequency}</p>
                    <p className="text-slate-400 text-[11px]">Times: {m.reminder_times?.join(', ')}</p>
                    {m.notes && <p className="text-slate-500 italic text-[11px]">"{m.notes}"</p>}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Instructions Section */}
        {(activeTab === 'all' || activeTab === 'instructions') && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-amber-600" />
              <span>Doctor Instructions ({instructions.length})</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {instructions
                .filter(i => i.title?.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(i => (
                  <div key={i.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{i.title}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800">
                        {i.category}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{i.instruction_text}</p>
                    <p className="text-[11px] text-slate-400">Doctor: {i.doctor_name || 'Physician'}</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Appointments Section */}
        {(activeTab === 'all' || activeTab === 'appointments') && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <span>Doctor Visits & Follow-ups ({appointments.length})</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appointments
                .filter(a => a.doctor_name?.toLowerCase().includes(searchQuery.toLowerCase()))
                .map(a => (
                  <div key={a.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{a.doctor_name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-medical-50 text-medical-700">
                        {a.appointment_date} @ {a.appointment_time}
                      </span>
                    </div>
                    <p className="text-slate-600">{a.specialty} • {a.hospital_clinic}</p>
                    {a.purpose && <p className="text-slate-500 italic text-[11px]">Purpose: {a.purpose}</p>}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
