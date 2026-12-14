import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';

const EMPTY_FORM = {
  record_date: new Date().toISOString().slice(0, 10),
  weight_kg: '',
  systolic_bp: '',
  diastolic_bp: '',
  blood_sugar_mg_dl: '',
  heart_rate_bpm: '',
  notes: '',
};

function getBpLabel(sys, dia) {
  if (sys >= 140 || dia >= 90) {
    return { text: 'Consult Doctor', cls: 'text-rose-800 bg-rose-50 border-rose-200' };
  }
  if (sys >= 130 || dia >= 80) {
    return { text: 'Elevated', cls: 'text-amber-800 bg-amber-50 border-amber-200' };
  }
  return { text: 'Normal Range', cls: 'text-emerald-800 bg-emerald-50 border-emerald-200' };
}

export default function HealthRecordsPage() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ type: 'info', text: '' });

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listHealthRecords();
      setRecords(res.records || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice({ type: 'info', text: '' });

    const payload = {
      record_date: form.record_date,
      weight_kg: Number(form.weight_kg),
      systolic_bp: Number(form.systolic_bp),
      diastolic_bp: Number(form.diastolic_bp),
      blood_sugar_mg_dl: form.blood_sugar_mg_dl ? Number(form.blood_sugar_mg_dl) : null,
      heart_rate_bpm: form.heart_rate_bpm ? Number(form.heart_rate_bpm) : null,
      notes: form.notes.trim() || null,
    };

    try {
      if (editingId) {
        await api.updateHealthRecord(editingId, payload);
        setNotice({ type: 'success', text: 'Health record updated.' });
      } else {
        await api.createHealthRecord(payload);
        setNotice({ type: 'success', text: 'New health record saved.' });
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadRecords();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (rec) => {
    setEditingId(rec.record_id);
    setForm({
      record_date: rec.record_date,
      weight_kg: String(rec.weight_kg),
      systolic_bp: String(rec.systolic_bp),
      diastolic_bp: String(rec.diastolic_bp),
      blood_sugar_mg_dl: rec.blood_sugar_mg_dl != null ? String(rec.blood_sugar_mg_dl) : '',
      heart_rate_bpm: rec.heart_rate_bpm ? String(rec.heart_rate_bpm) : '',
      notes: rec.notes || '',
    });
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteHealthRecord(id);
      setNotice({ type: 'success', text: 'Health record deleted.' });
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadRecords();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  // Chronological weight sparkline points
  const chartPoints = useMemo(() => {
    const ordered = [...records].slice(0, 10).reverse();
    if (ordered.length < 2) return null;
    const weights = ordered.map((r) => Number(r.weight_kg));
    const minW = Math.min(...weights) - 1;
    const maxW = Math.max(...weights) + 1;
    const span = Math.max(1, maxW - minW);
    return ordered
      .map((r, i) => {
        const x = (i / (ordered.length - 1)) * 280 + 10;
        const y = 70 - ((Number(r.weight_kg) - minW) / span) * 55;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [records]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#9D4E7B]">Health Monitoring</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
          Maternal Health Records
        </h1>
      </div>

      <StatusNotice
        type={notice.type}
        message={notice.text}
        onDismiss={() => setNotice({ type: 'info', text: '' })}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <section className="lg:col-span-4 pc-card p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#24192C]">
            {editingId ? 'Edit Health Reading' : 'Log New Reading'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Record Date *
              </label>
              <input
                type="date"
                required
                value={form.record_date}
                onChange={(e) => setForm((f) => ({ ...f, record_date: e.target.value }))}
                className="pc-input font-mono-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  min={25}
                  max={250}
                  value={form.weight_kg}
                  onChange={(e) => setForm((f) => ({ ...f, weight_kg: e.target.value }))}
                  placeholder="62.5"
                  className="pc-input font-mono-nums"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Blood Sugar (mg/dL)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={30}
                  max={550}
                  value={form.blood_sugar_mg_dl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, blood_sugar_mg_dl: e.target.value }))
                  }
                  placeholder="95 (optional)"
                  className="pc-input font-mono-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-[#24192C] mb-1">
                  Systolic BP *
                </label>
                <input
                  type="number"
                  required
                  min={60}
                  max={250}
                  value={form.systolic_bp}
                  onChange={(e) => setForm((f) => ({ ...f, systolic_bp: e.target.value }))}
                  placeholder="118"
                  className="pc-input font-mono-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#24192C] mb-1">
                  Diastolic BP *
                </label>
                <input
                  type="number"
                  required
                  min={35}
                  max={150}
                  value={form.diastolic_bp}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, diastolic_bp: e.target.value }))
                  }
                  placeholder="76"
                  className="pc-input font-mono-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#24192C] mb-1">
                  Pulse (bpm)
                </label>
                <input
                  type="number"
                  min={35}
                  max={220}
                  value={form.heart_rate_bpm}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, heart_rate_bpm: e.target.value }))
                  }
                  placeholder="78"
                  className="pc-input font-mono-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Notes
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Fasting reading, post-meal, clinic visit..."
                className="pc-input"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button type="submit" disabled={submitting} className="pc-btn-primary flex-1">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Saving...'
                    : editingId
                    ? 'Update Record'
                    : 'Save Health Record'}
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

        {/* History Table & Trend */}
        <section className="lg:col-span-8 space-y-4">
          {chartPoints ? (
            <div className="pc-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#24192C]">
                  Recent Weight Trend
                </p>
                <p className="text-xs text-[#5C4C68]">
                  Latest {Math.min(10, records.length)} readings recorded
                </p>
              </div>
              <svg
                viewBox="0 0 300 80"
                className="w-full sm:w-64 h-16 overflow-visible"
                aria-label="Weight trend chart"
              >
                <polyline
                  fill="none"
                  stroke="#9D4E7B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={chartPoints}
                />
              </svg>
            </div>
          ) : null}

          {loading ? (
            <div className="h-52 pc-card animate-pulse bg-[#F7F3FA]" />
          ) : records.length === 0 ? (
            <EmptyState
              title="No Health Records Logged"
              description="Use the form on the left to record your weight, blood pressure, and blood sugar readings."
            />
          ) : (
            <div className="pc-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FAF7FC] border-b border-[#EADFF0] text-xs text-[#7D6D89]">
                    <tr>
                      <th className="py-3 px-4 font-medium">Date</th>
                      <th className="py-3 px-4 font-medium text-right">Weight</th>
                      <th className="py-3 px-4 font-medium text-right">Blood Pressure</th>
                      <th className="py-3 px-4 font-medium text-right">Blood Sugar</th>
                      <th className="py-3 px-4 font-medium">BP Indicator</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2EAF6]">
                    {records.map((rec) => {
                      const bp = getBpLabel(rec.systolic_bp, rec.diastolic_bp);
                      return (
                        <tr key={rec.record_id} className="hover:bg-[#FAF7FC]">
                          <td className="py-3 px-4 font-mono-nums text-xs text-[#24192C]">
                            {rec.record_date}
                          </td>
                          <td className="py-3 px-4 font-mono-nums text-right text-[#24192C]">
                            {rec.weight_kg} kg
                          </td>
                          <td className="py-3 px-4 font-mono-nums text-right text-[#24192C]">
                            {rec.systolic_bp}/{rec.diastolic_bp}
                          </td>
                          <td className="py-3 px-4 font-mono-nums text-right text-[#24192C]">
                            {rec.blood_sugar_mg_dl != null
                              ? `${rec.blood_sugar_mg_dl} mg/dL`
                              : '—'}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${bp.cls}`}
                            >
                              {bp.text}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleEdit(rec)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#7C5BA6] hover:underline mr-3 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(rec.record_id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
