import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { useNotifications } from '../context/NotificationContext';
import {
  Calendar,
  Plus,
  Clock,
  MapPin,
  Stethoscope,
  Trash2,
  Edit2,
  CheckCircle,
  HelpCircle,
  CalendarCheck,
  AlertCircle
} from 'lucide-react';

export default function Appointments() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useNotifications();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    doctor_name: '',
    specialty: 'Internal Medicine',
    hospital_clinic: '',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '10:00',
    purpose: '',
    status: 'Scheduled',
    questions_for_doctor: '',
    followup_notes: ''
  });

  useEffect(() => {
    loadAppointments();
  }, [user]);

  const loadAppointments = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await dataService.getAppointments(user.id);
      setAppointments(data);
    } catch (err) {
      console.error('Appointments error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      doctor_name: '',
      specialty: 'Internal Medicine',
      hospital_clinic: '',
      appointment_date: new Date().toISOString().split('T')[0],
      appointment_time: '10:00',
      purpose: '',
      status: 'Scheduled',
      questions_for_doctor: '',
      followup_notes: ''
    });
    setModalOpen(true);
  };

  const openEditModal = (apt) => {
    setEditingId(apt.id);
    setFormData({
      doctor_name: apt.doctor_name,
      specialty: apt.specialty || '',
      hospital_clinic: apt.hospital_clinic || '',
      appointment_date: apt.appointment_date,
      appointment_time: apt.appointment_time,
      purpose: apt.purpose || '',
      status: apt.status || 'Scheduled',
      questions_for_doctor: apt.questions_for_doctor || '',
      followup_notes: apt.followup_notes || ''
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this scheduled appointment?')) {
      await dataService.deleteAppointment(id);
      setAppointments(prev => prev.filter(a => a.id !== id));
      showToast('Appointment removed', 'info');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.doctor_name.trim() || !formData.appointment_date) {
      showToast('Please provide doctor name and appointment date', 'warning');
      return;
    }

    try {
      if (editingId) {
        const updated = await dataService.updateAppointment(editingId, formData);
        setAppointments(prev => prev.map(a => a.id === editingId ? updated : a));
        showToast('Appointment updated', 'success');
      } else {
        const created = await dataService.createAppointment({
          user_id: user.id,
          ...formData
        });
        setAppointments(prev => [...prev, created]);
        showToast('Doctor appointment scheduled', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast('Error saving appointment: ' + err.message, 'error');
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Calendar className="w-7 h-7 text-medical-600" />
            <span>{t('nav.appointments')}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            Keep track of upcoming physician consultations, specialist reviews, clinic locations, and prep notes.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-medical-600 to-teal-600 hover:from-medical-700 hover:to-teal-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Appointment</span>
        </button>
      </div>

      {/* Appointments Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {appointments.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs">
            <CalendarCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-bold text-slate-700 text-base">No Appointments Scheduled</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Schedule your next visit with your doctor or specialist.
            </p>
          </div>
        ) : (
          appointments.map((apt) => (
            <div
              key={apt.id}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    apt.status === 'Scheduled'
                      ? 'bg-medical-100 text-medical-800'
                      : apt.status === 'Completed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {apt.status}
                  </span>

                  <span className="text-xs font-semibold text-slate-400 font-mono">
                    {apt.appointment_time}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                  <Stethoscope className="w-4 h-4 text-medical-600" />
                  <span>{apt.doctor_name}</span>
                </h3>
                <p className="text-xs text-teal-700 font-medium mt-0.5">{apt.specialty}</p>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{apt.appointment_date}</span>
                  </div>
                  {apt.hospital_clinic && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{apt.hospital_clinic}</span>
                    </div>
                  )}
                </div>

                {apt.purpose && (
                  <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                    <span className="font-semibold block text-[11px] text-slate-500">Reason for visit:</span>
                    {apt.purpose}
                  </div>
                )}

                {apt.questions_for_doctor && (
                  <div className="mt-2 p-2.5 rounded-xl bg-medical-50/60 border border-medical-100 text-xs text-medical-950">
                    <span className="font-semibold block text-[11px] text-medical-800">Questions prepared:</span>
                    <p className="whitespace-pre-line">{apt.questions_for_doctor}</p>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end space-x-1">
                <button
                  onClick={() => openEditModal(apt)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(apt.id)}
                  className="p-1.5 rounded-lg text-rose-400 hover:text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl border border-slate-100 animate-in zoom-in-95">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Doctor Appointment' : 'Schedule Doctor Appointment'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Doctor Name</label>
                <input
                  type="text"
                  value={formData.doctor_name}
                  onChange={(e) => setFormData({ ...formData, doctor_name: e.target.value })}
                  placeholder="e.g. Dr. Vikram Mehta"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-medical-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Specialty</label>
                  <input
                    type="text"
                    value={formData.specialty}
                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    placeholder="e.g. Cardiology, Endocrinology"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Rescheduled">Rescheduled</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hospital / Clinic / Address</label>
                <input
                  type="text"
                  value={formData.hospital_clinic}
                  onChange={(e) => setFormData({ ...formData, hospital_clinic: e.target.value })}
                  placeholder="e.g. City Hospital, OPD Wing Room 204"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Appointment Date</label>
                  <input
                    type="date"
                    value={formData.appointment_date}
                    onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    value={formData.appointment_time}
                    onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Consultation Purpose</label>
                <input
                  type="text"
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  placeholder="e.g. 3-month lipid panel review & medication assessment"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-medical-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Prepared Questions for Doctor</label>
                <textarea
                  rows="2"
                  value={formData.questions_for_doctor}
                  onChange={(e) => setFormData({ ...formData, questions_for_doctor: e.target.value })}
                  placeholder="Questions you want to remember to ask..."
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
                  {editingId ? 'Update Appointment' : 'Save Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
