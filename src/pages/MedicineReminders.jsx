import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { useNotifications } from '../context/NotificationContext';
import {
  Pill,
  Plus,
  Clock,
  Calendar,
  CheckCircle2,
  Trash2,
  Edit2,
  Bell,
  Power,
  ShieldAlert,
  History,
  AlertCircle
} from 'lucide-react';

export default function MedicineReminders() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { showToast, addNotification, requestBrowserPermission } = useNotifications();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    medicine_name: '',
    dosage: '',
    frequency: 'Once daily',
    reminder_times: ['08:00'],
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    notes: ''
  });

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadMedicines();
  }, [user]);

  const loadMedicines = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await dataService.getMedicineReminders(user.id);
      setMedicines(data);
    } catch (err) {
      console.error('Error loading medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkDose = async (medId) => {
    const updated = await dataService.markMedicineTaken(medId);
    if (updated) {
      setMedicines(prev => prev.map(m => m.id === medId ? updated : m));
      showToast('Dose recorded as taken for today!', 'success', 'Dose Completed');
      addNotification({
        title: 'Dose Logged',
        message: `${updated.medicine_name} recorded as taken.`,
        type: 'medicine'
      });
    }
  };

  const handleToggleActive = async (med) => {
    const newState = !med.is_active;
    const updated = await dataService.updateMedicineReminder(med.id, { is_active: newState });
    if (updated) {
      setMedicines(prev => prev.map(m => m.id === med.id ? updated : m));
      showToast(
        newState ? 'Reminder activated' : 'Reminder paused',
        'info'
      );
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this medicine reminder?')) {
      await dataService.deleteMedicineReminder(id);
      setMedicines(prev => prev.filter(m => m.id !== id));
      showToast('Medicine reminder deleted', 'info');
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      medicine_name: '',
      dosage: '',
      frequency: 'Once daily',
      reminder_times: ['08:00'],
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      notes: ''
    });
    setModalOpen(true);
  };

  const openEditModal = (med) => {
    setEditingId(med.id);
    setFormData({
      medicine_name: med.medicine_name,
      dosage: med.dosage,
      frequency: med.frequency,
      reminder_times: med.reminder_times || ['08:00'],
      start_date: med.start_date || new Date().toISOString().split('T')[0],
      end_date: med.end_date || '',
      notes: med.notes || ''
    });
    setModalOpen(true);
  };

  const handleAddTime = () => {
    setFormData(prev => ({
      ...prev,
      reminder_times: [...prev.reminder_times, '20:00']
    }));
  };

  const handleRemoveTime = (index) => {
    setFormData(prev => ({
      ...prev,
      reminder_times: prev.reminder_times.filter((_, i) => i !== index)
    }));
  };

  const handleTimeChange = (index, val) => {
    const nextTimes = [...formData.reminder_times];
    nextTimes[index] = val;
    setFormData(prev => ({ ...prev, reminder_times: nextTimes }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.medicine_name.trim() || !formData.dosage.trim()) {
      showToast('Please enter both medicine name and prescribed dosage', 'warning');
      return;
    }

    try {
      if (editingId) {
        const updated = await dataService.updateMedicineReminder(editingId, formData);
        setMedicines(prev => prev.map(m => m.id === editingId ? updated : m));
        showToast('Medicine reminder updated', 'success');
      } else {
        const created = await dataService.createMedicineReminder({
          user_id: user.id,
          ...formData
        });
        setMedicines(prev => [created, ...prev]);
        showToast('New medicine reminder scheduled', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast('Error saving medicine reminder: ' + err.message, 'error');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Pill className="w-7 h-7 text-teal-600" />
            <span>{t('medicines.title')}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {t('medicines.subtitle')}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={requestBrowserPermission}
            className="px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Enable browser notifications for reminders"
          >
            <Bell className="w-4 h-4 text-medical-600" />
            <span>Enable Push Alerts</span>
          </button>
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-medical-600 to-teal-600 hover:from-medical-700 hover:to-teal-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>{t('medicines.addMedicine')}</span>
          </button>
        </div>
      </div>

      {/* Safety Notice Banner */}
      <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/80 text-amber-950 text-xs flex items-start space-x-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {t('medicines.safetyNote')}
        </p>
      </div>

      {/* Medicines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medicines.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs">
            <Pill className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-bold text-slate-700 text-base">No Medicine Reminders Configured</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Schedule your prescriptions to receive on-time reminders and track daily doses.
            </p>
          </div>
        ) : (
          medicines.map((med) => {
            const isTakenToday = Array.isArray(med.taken_history) && med.taken_history.some(h => h.date === todayStr);

            return (
              <div
                key={med.id}
                className={`bg-white rounded-3xl p-6 border shadow-card transition-all flex flex-col justify-between ${
                  !med.is_active ? 'opacity-65 border-slate-200' : 'border-slate-200/80 hover:border-teal-200 hover:shadow-card-hover'
                }`}
              >
                <div>
                  {/* Status Pill & Power switch */}
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      med.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {med.is_active ? t('medicines.active') : t('medicines.paused')}
                    </span>

                    <button
                      onClick={() => handleToggleActive(med)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                      title={med.is_active ? 'Pause reminders' : 'Activate reminders'}
                    >
                      <Power className={`w-4 h-4 ${med.is_active ? 'text-teal-600' : 'text-slate-400'}`} />
                    </button>
                  </div>

                  <h3 className="font-bold text-slate-900 text-base">{med.medicine_name}</h3>
                  <div className="mt-2 space-y-1 text-xs text-slate-600">
                    <p><strong>{t('medicines.dosage')}:</strong> {med.dosage}</p>
                    <p><strong>{t('medicines.frequency')}:</strong> {med.frequency}</p>
                  </div>

                  {/* Reminder Times Pill Array */}
                  <div className="mt-3">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      {t('medicines.times')}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {med.reminder_times?.map((time, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{time}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {med.notes && (
                    <p className="mt-3 text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      "{med.notes}"
                    </p>
                  )}

                  {med.taken_history && med.taken_history.length > 0 && (
                    <div className="mt-3 text-[10px] text-slate-400 flex items-center gap-1">
                      <History className="w-3 h-3 text-slate-400" />
                      <span>{t('medicines.lastTaken')}: {med.taken_history[med.taken_history.length - 1].date} @ {med.taken_history[med.taken_history.length - 1].time}</span>
                    </div>
                  )}
                </div>

                {/* Mark Taken Button & Controls */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => handleMarkDose(med.id)}
                    disabled={isTakenToday}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                      isTakenToday
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                        : 'bg-medical-600 text-white hover:bg-medical-700 shadow-xs'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isTakenToday ? t('dashboard.taken') : t('medicines.takeNow')}</span>
                  </button>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => openEditModal(med)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(med.id)}
                      className="p-1.5 rounded-lg text-rose-400 hover:text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl border border-slate-100 animate-in zoom-in-95">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Medicine Reminder' : 'Add Medicine Reminder'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Medicine Name</label>
                <input
                  type="text"
                  value={formData.medicine_name}
                  onChange={(e) => setFormData({ ...formData, medicine_name: e.target.value })}
                  placeholder="e.g. Ferrous Ascorbate + Folic Acid"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-medical-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Prescribed Dosage</label>
                  <input
                    type="text"
                    value={formData.dosage}
                    onChange={(e) => setFormData({ ...formData, dosage: e.target.value })}
                    placeholder="e.g. 100 mg / 1 tablet"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Frequency</label>
                  <select
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                  >
                    <option value="Once daily">Once daily</option>
                    <option value="Twice daily">Twice daily</option>
                    <option value="Thrice daily">Thrice daily</option>
                    <option value="Every 8 hours">Every 8 hours</option>
                    <option value="Before meals">Before meals</option>
                    <option value="After meals">After meals</option>
                    <option value="Bedtime">At bedtime</option>
                    <option value="Weekly">Once weekly</option>
                  </select>
                </div>
              </div>

              {/* Reminder Times Array */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-700">Reminder Times</label>
                  <button
                    type="button"
                    onClick={handleAddTime}
                    className="text-xs text-medical-600 font-semibold hover:text-medical-800"
                  >
                    + Add Dose Time
                  </button>
                </div>
                <div className="space-y-2">
                  {formData.reminder_times.map((tVal, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <input
                        type="time"
                        value={tVal}
                        onChange={(e) => handleTimeChange(idx, e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                      />
                      {formData.reminder_times.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTime(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Doctor's Food / Intake Instructions</label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Take with orange juice. Avoid milk or caffeine."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-medical-600 hover:bg-medical-700 text-white text-xs font-bold shadow-xs"
                >
                  {editingId ? 'Update Medicine' : 'Save Reminder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
