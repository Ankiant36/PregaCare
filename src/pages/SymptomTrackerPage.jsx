import React, { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';
import { SEVERITY_STYLES } from '../styles/theme';

const QUICK_SYMPTOMS = [
  'Morning Nausea',
  'Fatigue',
  'Lower Back Ache',
  'Mild Swelling',
  'Heartburn',
  'Headache',
];

const EMPTY_FORM = {
  log_date: new Date().toISOString().slice(0, 10),
  symptom_name: '',
  severity: 'mild',
  notes: '',
};

export default function SymptomTrackerPage() {
  const [symptoms, setSymptoms] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ type: 'info', text: '' });

  const loadSymptoms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listSymptoms();
      setSymptoms(res.symptoms || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSymptoms();
  }, [loadSymptoms]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice({ type: 'info', text: '' });
    try {
      const payload = {
        log_date: form.log_date,
        symptom_name: form.symptom_name.trim(),
        severity: form.severity,
        notes: form.notes.trim() || null,
      };
      if (editingId) {
        await api.updateSymptom(editingId, payload);
        setNotice({ type: 'success', text: 'Symptom log updated.' });
      } else {
        await api.createSymptom(payload);
        setNotice({ type: 'success', text: 'Symptom logged.' });
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadSymptoms();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (sym) => {
    setEditingId(sym.symptom_id);
    setForm({
      log_date: sym.log_date,
      symptom_name: sym.symptom_name,
      severity: sym.severity,
      notes: sym.notes || '',
    });
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteSymptom(id);
      setNotice({ type: 'success', text: 'Symptom log deleted.' });
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadSymptoms();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const filtered =
    filterSeverity === 'all'
      ? symptoms
      : symptoms.filter((s) => s.severity === filterSeverity);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#9D4E7B]">Daily Wellness Log</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
          Symptom Tracker
        </h1>
      </div>

      <StatusNotice
        type={notice.type}
        message={notice.text}
        onDismiss={() => setNotice({ type: 'info', text: '' })}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 pc-card p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#24192C]">
            {editingId ? 'Edit Symptom Entry' : 'Record Symptom'}
          </h2>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#7D6D89]">Common Presets</p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SYMPTOMS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, symptom_name: item }))}
                  className="rounded-lg border border-[#EADFF0] bg-[#FAF7FC] px-2.5 py-1 text-xs font-medium text-[#5C4C68] hover:border-[#9D4E7B] hover:text-[#9D4E7B] cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Symptom *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={form.symptom_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, symptom_name: e.target.value }))
                }
                placeholder="e.g., Morning Nausea"
                className="pc-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.log_date}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, log_date: e.target.value }))
                  }
                  className="pc-input font-mono-nums"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Severity *
                </label>
                <select
                  value={form.severity}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, severity: e.target.value }))
                  }
                  className="pc-input"
                >
                  <option value="mild">Mild</option>
                  <option value="moderate">Moderate</option>
                  <option value="severe">Severe</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Notes
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Time of day, triggers, what helped..."
                className="pc-input"
              />
            </div>

            <div className="flex items-center gap-2">
              <button type="submit" disabled={submitting} className="pc-btn-primary flex-1">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Saving...'
                    : editingId
                    ? 'Update Symptom'
                    : 'Log Symptom'}
                </span>
              </button>
              {editingId ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY_FORM);
                  }}
                  className="pc-btn-secondary"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </section>

        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-[#24192C]">
              Symptom History
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F3FA] border border-[#EADFF0]">
              {['all', 'mild', 'moderate', 'severe'].map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setFilterSeverity(sev)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize cursor-pointer whitespace-nowrap ${
                    filterSeverity === sev
                      ? 'bg-white text-[#9D4E7B] border border-[#EADFF0]'
                      : 'text-[#5C4C68] hover:text-[#24192C]'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-48 pc-card animate-pulse bg-[#F7F3FA]" />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No Symptom Entries Found"
              description="Log any symptoms you experience to keep an organized timeline for your prenatal appointments."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((sym) => {
                const badge = SEVERITY_STYLES[sym.severity] || SEVERITY_STYLES.mild;
                return (
                  <article
                    key={sym.symptom_id}
                    className="pc-card p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-base font-semibold text-[#24192C]">
                          {sym.symptom_name}
                        </h3>
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-medium ${badge.classes}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="font-mono-nums text-xs text-[#7D6D89]">
                        Logged on {sym.log_date}
                      </p>
                      {sym.notes ? (
                        <p className="text-sm text-[#5C4C68] leading-relaxed">
                          {sym.notes}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEdit(sym)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#7C5BA6] hover:underline cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(sym.symptom_id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
