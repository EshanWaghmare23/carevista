import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../lib/supabaseClient';
import { processDocumentFile, validateExtractedText } from '../lib/documentProcessor';
import { explainMedicalReport } from '../lib/aiService';
import { useNotifications } from '../context/NotificationContext';
import {
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Printer,
  Trash2,
  Sparkles,
  RefreshCw,
  Eye,
  FileSpreadsheet,
  AlertCircle,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function MedicalReports() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { showToast } = useNotifications();

  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);

  // Upload & Extraction state
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [reportTitle, setReportTitle] = useState('');
  const [reportCategory, setReportCategory] = useState('Blood Test');
  const [extracting, setExtracting] = useState(false);
  const [progressStatus, setProgressStatus] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [extractedText, setExtractedText] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [showRawText, setShowRawText] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    loadReports();
  }, [user]);

  const loadReports = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await dataService.getReports(user.id);
      setReports(data);
      if (data.length > 0 && !selectedReport) {
        setSelectedReport(data[0]);
      }
    } catch (err) {
      console.error('Error loading reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.size > 15 * 1024 * 1024) {
      showToast('File size exceeds 15MB limit', 'error', 'File Too Large');
      return;
    }

    setFile(selected);
    setReportTitle(selected.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
    setExtractedText('');
    setAiResult(null);

    // Generate local preview if image
    if (selected.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setFilePreview(reader.result);
      reader.readAsDataURL(selected);
    } else {
      setFilePreview(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      setFile(dropped);
      setReportTitle(dropped.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
      setExtractedText('');
      setAiResult(null);
      if (dropped.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => setFilePreview(reader.result);
        reader.readAsDataURL(dropped);
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleProcessDocument = async () => {
    if (!file) {
      showToast('Please select a PDF or image file first', 'warning');
      return;
    }

    try {
      setExtracting(true);
      setProgressPercent(15);
      setProgressStatus('Reading document data...');

      const text = await processDocumentFile(file, ({ status, progress }) => {
        setProgressStatus(status);
        setProgressPercent(progress);
      });

      const validation = validateExtractedText(text);
      if (!validation.valid) {
        showToast(validation.reason, 'error', 'OCR Validation');
        setExtracting(false);
        return;
      }

      setExtractedText(validation.text);
      setExtracting(false);

      // Now invoke AI Explanation
      setAiAnalyzing(true);
      const explanation = await explainMedicalReport({
        extractedText: validation.text,
        reportTitle: reportTitle || 'Medical Report',
        reportCategory,
        language: i18n.language || 'en'
      });

      setAiResult(explanation);
      showToast('Medical report explained successfully!', 'success', 'AI Analysis Complete');
    } catch (err) {
      console.error('Processing error:', err);
      showToast(err.message || 'Failed to process document', 'error', 'Error');
    } finally {
      setExtracting(false);
      setAiAnalyzing(false);
    }
  };

  const handleLoadSample = async (filename, title, category) => {
    try {
      const response = await fetch(`/sample_reports/${filename}`);
      const blob = await response.blob();
      const sampleFile = new File([blob], filename, { type: 'application/pdf' });
      setFile(sampleFile);
      setReportTitle(title);
      setReportCategory(category);
      setExtractedText('');
      setAiResult(null);
      showToast(`Selected ${title}. Click "Extract & Explain" below!`, 'info', 'Sample Report Loaded');
    } catch (e) {
      showToast('Could not load sample file', 'error');
    }
  };

  const handleSaveReport = async () => {
    if (!aiResult) return;

    try {
      const newReportData = {
        user_id: user.id,
        file_name: file?.name || 'Uploaded_Report.pdf',
        file_url: filePreview || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
        file_type: file?.type || 'application/pdf',
        report_title: reportTitle || 'Medical Diagnostic Report',
        report_category: reportCategory,
        report_date: new Date().toISOString().split('T')[0],
        extracted_text: extractedText,
        ai_summary: aiResult.summary,
        ai_explanation: aiResult,
        abnormal_flags: aiResult.abnormal_flags || [],
        is_saved: true
      };

      const saved = await dataService.saveReport(newReportData);
      setReports(prev => [saved, ...prev]);
      setSelectedReport(saved);
      showToast('Report and AI explanation saved to your private records!', 'success', 'Saved');

      // Clear upload form
      setFile(null);
      setFilePreview(null);
      setExtractedText('');
      setAiResult(null);
    } catch (err) {
      showToast('Failed to save report: ' + err.message, 'error');
    }
  };

  const handleDeleteReport = async (id) => {
    if (window.confirm('Are you sure you want to delete this report from your private records?')) {
      await dataService.deleteReport(id, user.id);
      setReports(prev => prev.filter(r => r.id !== id));
      if (selectedReport?.id === id) {
        setSelectedReport(reports.find(r => r.id !== id) || null);
      }
      showToast('Report deleted from records', 'info');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <FileText className="w-7 h-7 text-medical-600" />
          <span>{t('reports.title')}</span>
        </h1>
        <p className="text-slate-500 text-sm mt-1 max-w-3xl">
          {t('reports.subtitle')}
        </p>
      </div>

      {/* Main Upload Area Card */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Quick 1-Click Sample Reports Bar */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-medical-50 via-teal-50 to-slate-50 border border-medical-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-medical-600 flex-shrink-0" />
              <span className="text-xs font-bold text-slate-800">Quick Test Samples:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleLoadSample('Eshan_Waghmare_CBC_Iron_Report.pdf', 'Eshan Waghmare - CBC & Iron Panel', 'Blood Test')}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-medical-50 border border-slate-200 text-slate-700 hover:text-medical-700 text-xs font-semibold shadow-2xs transition-colors"
              >
                🩸 Eshan Waghmare (CBC)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('Rahi_Tupe_Lipid_Metabolic_Profile.pdf', 'Rahi Tupe - Lipid Profile', 'Lipid Profile')}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-teal-50 border border-slate-200 text-slate-700 hover:text-teal-700 text-xs font-semibold shadow-2xs transition-colors"
              >
                🫀 Rahi Tupe (Lipid)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('Shlok_Jalgi_Thyroid_Vitamin_Panel.pdf', 'Shlok Jalgi - Thyroid & Vit D', 'Thyroid Panel')}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-medical-50 border border-slate-200 text-slate-700 hover:text-medical-700 text-xs font-semibold shadow-2xs transition-colors"
              >
                🦋 Shlok Jalgi (Thyroid)
              </button>
            </div>
          </div>

          {/* Drag & Drop Box */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-medical-200 hover:border-medical-500 rounded-3xl p-8 text-center bg-medical-50/30 hover:bg-medical-50/60 cursor-pointer transition-all duration-200 group"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg"
              className="hidden"
            />
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-medical-600 to-teal-500 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform mb-4">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-slate-800 text-base mb-1">
              {file ? file.name : t('reports.uploadArea')}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {t('reports.supportedFormats')}
            </p>
            {file && (
              <span className="inline-block mt-3 px-3 py-1 bg-white border border-medical-200 text-medical-700 font-semibold rounded-full text-xs">
                {(file.size / (1024 * 1024)).toFixed(2)} MB Selected
              </span>
            )}
          </div>

          {/* Report Metadata Configuration */}
          {file && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/60">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Report Title / Patient Test</label>
                <input
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder="e.g. Complete Blood Count & Thyroid Panel"
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-medical-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Diagnostic Category</label>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-medical-500"
                >
                  <option value="Blood Test">Blood Test / CBC</option>
                  <option value="Lipid Profile">Lipid & Cholesterol Profile</option>
                  <option value="Thyroid Panel">Thyroid Panel (TSH / T3 / T4)</option>
                  <option value="Radiology & Scan">Radiology (X-Ray, MRI, CT, Ultrasound)</option>
                  <option value="Biochemistry & Liver">Liver / Kidney Function Test</option>
                  <option value="Urine Analysis">Urine Analysis</option>
                  <option value="Other">Other Clinical Lab Report</option>
                </select>
              </div>
            </div>
          )}

          {/* Action Button & Progress */}
          {file && !aiResult && (
            <div className="text-center space-y-3">
              <button
                onClick={handleProcessDocument}
                disabled={extracting || aiAnalyzing}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-medical-600 via-teal-600 to-teal-700 hover:from-medical-700 hover:to-teal-800 text-white font-bold text-sm shadow-lg disabled:opacity-60 transition-all flex items-center justify-center space-x-2 mx-auto"
              >
                {extracting || aiAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{extracting ? progressStatus : t('reports.analyzingAI')}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Extract & Explain with CareVista AI</span>
                  </>
                )}
              </button>

              {(extracting || aiAnalyzing) && (
                <div className="max-w-md mx-auto space-y-1">
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-medical-500 to-teal-500 h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${aiAnalyzing ? 85 : progressPercent}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">{progressStatus || 'Analyzing...'}</p>
                </div>
              )}
            </div>
          )}

          {/* Newly Generated AI Explanation Preview */}
          {aiResult && (
            <div className="space-y-6 pt-4 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-teal-600" />
                  <h3 className="text-lg font-bold text-slate-900">AI Explanation Ready</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleSaveReport}
                    className="px-4 py-2 rounded-xl bg-medical-600 hover:bg-medical-700 text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{t('reports.saveReport')}</span>
                  </button>
                  <button
                    onClick={() => { setFile(null); setAiResult(null); }}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              </div>

              {/* Summary Banner */}
              <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-sm leading-relaxed">
                <span className="font-bold block mb-1">Executive Summary:</span>
                {aiResult.summary}
              </div>

              {/* Flagged Values */}
              {aiResult.abnormal_flags && aiResult.abnormal_flags.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-2">
                  <div className="flex items-center space-x-2 font-bold text-amber-900 text-sm">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>{t('reports.abnormalNotice')}</span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-amber-800 space-y-1">
                    {aiResult.abnormal_flags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Findings Table */}
              {aiResult.findings && (
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm">{t('reports.keyFindings')}</h4>
                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3">Parameter</th>
                          <th className="px-4 py-3">Your Result</th>
                          <th className="px-4 py-3">Reference Range</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Meaning</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {aiResult.findings.map((f, i) => (
                          <tr key={i} className="hover:bg-slate-50/60">
                            <td className="px-4 py-2.5 font-semibold text-slate-900">{f.name}</td>
                            <td className="px-4 py-2.5 font-bold text-medical-700">{f.value}</td>
                            <td className="px-4 py-2.5 text-slate-500">{f.referenceRange || 'Standard'}</td>
                            <td className="px-4 py-2.5">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                f.status === 'Normal'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : f.status === 'Elevated' || f.status === 'Low'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}>
                                {f.status}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-slate-600 text-[11px]">{f.explanation}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Medical Terminology Explained */}
              {aiResult.terminology && aiResult.terminology.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm">{t('reports.terminology')}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {aiResult.terminology.map((tItem, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                        <span className="font-bold text-medical-800 block mb-0.5">{tItem.term}</span>
                        <span className="text-slate-600">{tItem.explanation}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Questions for Doctor */}
              {aiResult.questions_for_doctor && (
                <div className="p-4 rounded-2xl bg-medical-50/60 border border-medical-200/60 space-y-2">
                  <h4 className="font-bold text-medical-900 text-sm flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-medical-600" />
                    <span>{t('reports.questionsForDoctor')}</span>
                  </h4>
                  <ul className="list-disc list-inside text-xs text-medical-950 space-y-1">
                    {aiResult.questions_for_doctor.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Disclaimer */}
              <div className="p-3.5 rounded-xl bg-slate-100 text-slate-600 text-xs leading-relaxed border border-slate-200">
                <span className="font-bold text-slate-800 block mb-0.5">⚠️ {t('reports.disclaimerTitle')}</span>
                {aiResult.limitations_and_disclaimer || t('reports.disclaimerText')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Saved Reports Library & Detailed Inspector */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          Your Saved Health Reports Library ({reports.length})
        </h2>

        {reports.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs max-w-xl mx-auto">
            <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-bold text-slate-700 text-base">No Saved Reports Yet</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Upload your first lab test above to receive patient-friendly AI explanations.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* List of Reports (4 cols) */}
            <div className="lg:col-span-4 space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  onClick={() => setSelectedReport(rep)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedReport?.id === rep.id
                      ? 'bg-gradient-to-r from-medical-50 to-teal-50/60 border-medical-300 shadow-sm'
                      : 'bg-white hover:bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-medical-100 text-medical-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        PDF
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-xs truncate">{rep.report_title}</h4>
                        <p className="text-[11px] text-slate-500">{rep.report_category} • {rep.report_date}</p>
                      </div>
                    </div>
                  </div>
                  {rep.abnormal_flags && rep.abnormal_flags.length > 0 && (
                    <div className="mt-2 text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md inline-block">
                      {rep.abnormal_flags.length} Flagged Item(s)
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Detailed Report View (8 cols) */}
            {selectedReport && (
              <div className="lg:col-span-8 bg-white rounded-3xl p-6 md:p-8 border border-slate-200/80 shadow-card space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">
                      {selectedReport.report_category}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">{selectedReport.report_title}</h3>
                    <p className="text-xs text-slate-400">Uploaded on {selectedReport.report_date}</p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handlePrint}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      title={t('reports.printReport')}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                    <button
                      onClick={() => handleDeleteReport(selectedReport.id)}
                      className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      title={t('reports.deleteReport')}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('common.delete')}</span>
                    </button>
                  </div>
                </div>

                {/* AI Summary */}
                <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200/80 text-teal-950 text-sm leading-relaxed">
                  <span className="font-bold block mb-1">CareVista AI Summary:</span>
                  {selectedReport.ai_summary || selectedReport.ai_explanation?.summary}
                </div>

                {/* Findings Table */}
                {selectedReport.ai_explanation?.findings && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-slate-900 text-sm">{t('reports.keyFindings')}</h4>
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-2.5">Parameter</th>
                            <th className="px-4 py-2.5">Result</th>
                            <th className="px-4 py-2.5">Reference Range</th>
                            <th className="px-4 py-2.5">Status</th>
                            <th className="px-4 py-2.5">Meaning</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {selectedReport.ai_explanation.findings.map((f, i) => (
                            <tr key={i} className="hover:bg-slate-50/60">
                              <td className="px-4 py-2 font-semibold text-slate-900">{f.name}</td>
                              <td className="px-4 py-2 font-bold text-medical-700">{f.value}</td>
                              <td className="px-4 py-2 text-slate-500">{f.referenceRange}</td>
                              <td className="px-4 py-2">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  f.status === 'Normal'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {f.status}
                                </span>
                              </td>
                              <td className="px-4 py-2 text-slate-600 text-[11px]">{f.explanation}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Terminology */}
                {selectedReport.ai_explanation?.terminology && (
                  <div className="space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm">{t('reports.terminology')}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {selectedReport.ai_explanation.terminology.map((term, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                          <span className="font-bold text-medical-800 block">{term.term}</span>
                          <span className="text-slate-600">{term.explanation}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Extracted Text Toggle */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    onClick={() => setShowRawText(!showRawText)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
                  >
                    <span>{showRawText ? 'Hide Extracted Report Text' : 'View Extracted Report Text'}</span>
                    {showRawText ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {showRawText && (
                    <div className="mt-3 p-4 rounded-2xl bg-slate-900 text-slate-200 text-xs font-mono whitespace-pre-wrap max-h-64 overflow-y-auto">
                      {selectedReport.extracted_text || 'No raw text stored.'}
                    </div>
                  )}
                </div>

                {/* Disclaimer */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-[11px]">
                  <strong>Medical Disclaimer:</strong> {t('reports.disclaimerText')}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
