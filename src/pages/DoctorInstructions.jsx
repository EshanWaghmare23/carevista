import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { useNotifications } from '../context/NotificationContext';
import {
  ClipboardList,
  Plus,
  CheckCircle2,
  Clock,
  Trash2,
  Edit2,
  Calendar,
  AlertCircle,
  Tag,
  Stethoscope,
  Filter,
  CheckCheck
} from 'lucide-react';

export default function DoctorInstructions() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useNotifications();

  const [instructions, setInstructions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'pending', 'completed'
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    instruction_text: '',
    category: 'Medicine',
    doctor_name: 'Dr. V. Mehta',
    priority: 'Medium',
    due_date: new Date().toISOString().split('T')[0]
  });

  const categories = ['All', 'Medicine', 'Diet', 'Exercise', 'General Care', 'Follow-up', 'Other'];

  useEffect(() => {
    loadInstructions();
  }, [user]);

  const loadInstructions = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await dataService.getInstructions(user.id);
      setInstructions(data);
    } catch (err) {
      console.error('Error loading instructions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (inst) => {
    const updatedStatus = !inst.is_completed;
    const res = await dataService.updateInstruction(inst.id, {
      is_completed: updatedStatus,
      completed_at: updatedStatus ? new Date().toISOString() : null
    });

    if (res) {
      setInstructions(prev => prev.map(i => i.id === inst.id ? res : i));
      showToast(
        updatedStatus ? 'Instruction marked as completed!' : 'Moved back to pending',
        updatedStatus ? 'success' : 'info'
      );
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this instruction?')) {
      await dataService.deleteInstruction(id);
      setInstructions(prev => prev.filter(i => i.id !== id));
      showToast('Instruction removed', 'info');
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      title: '',
      instruction_text: '',
      category: 'Medicine',
      doctor_name: 'Dr. V. Mehta',
      priority: 'Medium',
      due_date: new Date().toISOString().split('T')[0]
    });
    setModalOpen(true);
  };

  const openEditModal = (inst) => {
    setEditingId(inst.id);
    setFormData({
      title: inst.title,
      instruction_text: inst.instruction_text,
      category: inst.category,
      doctor_name: inst.doctor_name || '',
      priority: inst.priority || 'Medium',
      due_date: inst.due_date || new Date().toISOString().split('T')[0]
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.instruction_text.trim()) {
      showToast('Please enter both title and instruction details', 'warning');
      return;
    }

    try {
      if (editingId) {
        const updated = await dataService.updateInstruction(editingId, formData);
        setInstructions(prev => prev.map(i => i.id === editingId ? updated : i));
        showToast('Instruction updated successfully', 'success');
      } else {
        const created = await dataService.createInstruction({
          user_id: user.id,
          ...formData
        });
        setInstructions(prev => [created, ...prev]);
        showToast('New doctor instruction added to care plan', 'success');
      }
      setModalOpen(false);
    } catch (err) {
      showToast('Error saving instruction: ' + err.message, 'error');
    }
  };

  // Filter instructions
  const filteredInstructions = instructions.filter(i => {
    const matchesTab = activeTab === 'all' ? true : activeTab === 'completed' ? i.is_completed : !i.is_completed;
    const matchesCategory = categoryFilter === 'All' ? true : i.category === categoryFilter;
    return matchesTab && matchesCategory;
  });

  const pendingCount = instructions.filter(i => !i.is_completed).length;
  const completedCount = instructions.filter(i => i.is_completed).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-7 h-7 text-amber-600" />
            <span>{t('instructions.title')}</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1 max-w-2xl">
            {t('instructions.subtitle')}
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-medical-600 to-teal-600 hover:from-medical-700 hover:to-teal-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t('instructions.addInstruction')}</span>
        </button>
      </div>

      {/* Tabs & Category Filter Pill Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-card">
        {/* State Tabs */}
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'all' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Tasks ({instructions.length})
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'pending' ? 'bg-white text-medical-700 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'completed' ? 'bg-white text-emerald-700 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Completed ({completedCount})
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto text-xs no-scrollbar">
          <Filter className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                categoryFilter === cat
                  ? 'bg-medical-100 text-medical-800 font-bold border border-medical-200'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Instructions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredInstructions.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs">
            <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-bold text-slate-700 text-base">No Instructions Found</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Add instructions or change category filters above.
            </p>
          </div>
        ) : (
          filteredInstructions.map((inst) => (
            <div
              key={inst.id}
              className={`bg-white rounded-3xl p-5 border shadow-card transition-all flex flex-col justify-between ${
                inst.is_completed
                  ? 'border-emerald-200/70 bg-emerald-50/20 opacity-85'
                  : 'border-slate-200/80 hover:border-amber-200 hover:shadow-card-hover'
              }`}
            >
              <div>
                {/* Category & Priority Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                    inst.category === 'Medicine'
                      ? 'bg-medical-100 text-medical-700'
                      : inst.category === 'Diet'
                      ? 'bg-teal-100 text-teal-700'
                      : inst.category === 'Exercise'
                      ? 'bg-softgreen-100 text-softgreen-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {inst.category}
                  </span>

                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    inst.priority === 'High' || inst.priority === 'Urgent'
                      ? 'bg-rose-100 text-rose-800'
                      : inst.priority === 'Medium'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {inst.priority} Priority
                  </span>
                </div>

                <h3 className={`font-bold text-slate-900 text-base leading-snug ${
                  inst.is_completed ? 'line-through text-slate-500' : ''
                }`}>
                  {inst.title}
                </h3>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed whitespace-pre-line">
                  {inst.instruction_text}
                </p>

                {inst.doctor_name && (
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                    <Stethoscope className="w-3.5 h-3.5 text-medical-600" />
                    <span>{inst.doctor_name}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => handleToggleComplete(inst)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    inst.is_completed
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-medical-50 text-medical-700 hover:bg-medical-100 border border-medical-200'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{inst.is_completed ? t('instructions.completed') : t('instructions.markDone')}</span>
                </button>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => openEditModal(inst)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    title={t('common.edit')}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(inst.id)}
                    className="p-1.5 rounded-lg text-rose-400 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                    title={t('common.delete')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Instruction Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full shadow-2xl border border-slate-100 animate-in zoom-in-95">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Doctor Instruction' : 'Add Doctor Care Instruction'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Instruction Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Morning Iron Chelate with Citrus Water"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-medical-500 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-medical-500 text-xs"
                >
                  <option value="Medicine">Medicine</option>
                  <option value="Diet">Diet</option>
                  <option value="Exercise">Exercise</option>
                  <option value="General Care">General Care</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Doctor / Clinic Name</label>
                <input
                  type="text"
                  value={formData.doctor_name}
                  onChange={(e) => setFormData({ ...formData, doctor_name: e.target.value })}
                  placeholder="e.g. Dr. Vikram Mehta"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-medical-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-medical-500 text-xs"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Date</label>
                  <input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-medical-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Instruction Details</label>
                <textarea
                  rows="4"
                  value={formData.instruction_text}
                  onChange={(e) => setFormData({ ...formData, instruction_text: e.target.value })}
                  placeholder="Provide precise details prescribed by doctor..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-medical-500 text-xs"
                  required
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
                  {editingId ? 'Update Instruction' : 'Save Instruction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
