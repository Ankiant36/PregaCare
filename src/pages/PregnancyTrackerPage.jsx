import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2 } from 'lucide-react';
import MetricTile from '../components/MetricTile';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';

function previewFromLmp(lmpString) {
  if (!lmpString) return null;
  const lmp = new Date(`${lmpString}T00:00:00`);
  if (Number.isNaN(lmp.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const edd = new Date(lmp);
  edd.setDate(edd.getDate() + 280);

  const diffDays = Math.max(0, Math.floor((today - lmp) / (1000 * 60 * 60 * 24)));
  const week = Math.min(42, Math.max(1, Math.floor(diffDays / 7) + 1));
  const dayInWeek = diffDays % 7;
  const trimester = week <= 12 ? 1 : week <= 27 ? 2 : 3;
  const progress = Math.min(100, Math.max(0, Number(((diffDays / 280) * 100).toFixed(1))));
  const remaining = Math.max(0, Math.ceil((edd - today) / (1000 * 60 * 60 * 24)));

  return {
    lmp_date: lmpString,
    estimated_due_date: edd.toISOString().slice(0, 10),
    current_week: week,
    current_day_in_week: dayInWeek,
    trimester,
    progress_percent: progress,
    days_remaining: remaining,
  };
}

const TRIMESTER_MILESTONES = [
  {
    trimester: 1,
    range: 'Weeks 1 – 12',
    title: 'First Trimester',
    summary:
      'Early embryonic development, neural tube formation, initial prenatal labs, and LMP-based due date estimation.',
  },
  {
    trimester: 2,
    range: 'Weeks 13 – 27',
    title: 'Second Trimester',
    summary:
      'Mid-pregnancy anatomy ultrasound, fetal movement awareness, glucose screening preparation, and steady maternal energy.',
  },
  {
    trimester: 3,
    range: 'Weeks 28 – 40',
    title: 'Third Trimester',
    summary:
      'Rapid fetal growth, more frequent prenatal checkups, blood pressure monitoring, and birth preparation.',
  },
];

export default function PregnancyTrackerPage() {
  const [savedPregnancy, setSavedPregnancy] = useState(null);
  const [lmpDate, setLmpDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState({ type: 'info', text: '' });

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await api.getPregnancy();
        if (res?.pregnancy) {
          setSavedPregnancy(res.pregnancy);
          setLmpDate(res.pregnancy.lmp_date || '');
          setNotes(res.pregnancy.notes || '');
        }
      } catch (err) {
        setNotice({ type: 'error', text: err.message });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const displayData = useMemo(() => {
    if (lmpDate) {
      return previewFromLmp(lmpDate);
    }
    return savedPregnancy;
  }, [lmpDate, savedPregnancy]);

  const handleSaveLmp = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ type: 'info', text: '' });
    try {
      const res = await api.savePregnancy({
        lmp_date: lmpDate,
        pre_pregnancy_weight_kg: savedPregnancy?.pre_pregnancy_weight_kg ?? null,
        gravida: savedPregnancy?.gravida ?? 1,
        para: savedPregnancy?.para ?? 0,
        status: savedPregnancy?.status || 'active',
        notes: notes || null,
      });
      setSavedPregnancy(res.pregnancy);
      setNotice({
        type: 'success',
        text: 'LMP date and calculated pregnancy milestones saved.',
      });
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 pc-card animate-pulse bg-[#F7F3FA]" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#9D4E7B]">Gestational Calculator</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
          Pregnancy Tracker
        </h1>
      </div>

      <StatusNotice
        type={notice.type}
        message={notice.text}
        onDismiss={() => setNotice({ type: 'info', text: '' })}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 pc-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#24192C]">
              Enter Last Menstrual Period (LMP)
            </h2>
            <p className="mt-1 text-xs text-[#5C4C68] leading-relaxed">
              Uses standard Naegele&apos;s Rule (LMP + 280 days) to calculate estimated
              delivery date, current week, and trimester.
            </p>
          </div>

          <form onSubmit={handleSaveLmp} className="space-y-4">
            <div>
              <label
                htmlFor="lmp-date-input"
                className="block text-sm font-medium text-[#24192C] mb-1.5"
              >
                First Day of Last Menstrual Period *
              </label>
              <input
                id="lmp-date-input"
                type="date"
                required
                max={new Date().toISOString().slice(0, 10)}
                value={lmpDate}
                onChange={(e) => setLmpDate(e.target.value)}
                className="pc-input font-mono-nums"
              />
            </div>

            <div>
              <label
                htmlFor="lmp-notes"
                className="block text-sm font-medium text-[#24192C] mb-1.5"
              >
                Tracking Notes
              </label>
              <textarea
                id="lmp-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional ultrasound adjustment notes or personal reminders"
                className="pc-input"
              />
            </div>

            <button type="submit" disabled={saving || !lmpDate} className="pc-btn-primary w-full">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Calculate & Save Progress'}</span>
            </button>
          </form>

          <p className="text-xs text-[#7D6D89] leading-relaxed border-t border-[#EADFF0] pt-4">
            Note: All calculated dates are estimates for informational wellness tracking.
            Your obstetrician may refine your due date based on ultrasound measurements.
          </p>
        </section>

        <section className="lg:col-span-7 space-y-4">
          {displayData ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MetricTile
                  label="Current Gestational Week"
                  value={`Week ${displayData.current_week}`}
                  detail={`Day ${displayData.current_day_in_week} · ${displayData.days_remaining} estimated days to go`}
                />
                <MetricTile
                  label="Estimated Delivery Date (EDD)"
                  value={displayData.estimated_due_date}
                  detail="Estimated using 280-day Naegele formula"
                />
              </div>

              <div className="pc-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#24192C]">
                    Trimester &amp; 40-Week Progress
                  </h3>
                  <span className="font-mono-nums text-sm font-semibold text-[#9D4E7B]">
                    {displayData.progress_percent}%
                  </span>
                </div>
                <div className="h-3.5 w-full rounded-full bg-[#F2EBF6] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D982B5] to-[#7C5BA6]"
                    style={{
                      width: `${Math.min(100, Math.max(2, displayData.progress_percent))}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {TRIMESTER_MILESTONES.map((item) => {
                    const isCurrent = displayData.trimester === item.trimester;
                    const isCompleted = displayData.trimester > item.trimester;
                    return (
                      <div
                        key={item.trimester}
                        className={`rounded-xl border p-4 space-y-1.5 ${
                          isCurrent
                            ? 'bg-[#FDF2F7] border-[#E8B8D1]'
                            : 'bg-[#FAF7FC] border-[#EADFF0]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-nums text-xs font-medium text-[#7D6D89]">
                            {item.range}
                          </span>
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                          ) : isCurrent ? (
                            <span className="text-xs font-semibold text-[#9D4E7B]">
                              Active
                            </span>
                          ) : null}
                        </div>
                        <p className="text-sm font-semibold text-[#24192C]">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#5C4C68] leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="pc-card p-8 text-center">
              <h3 className="font-display text-lg font-semibold text-[#24192C]">
                Select an LMP Date to Begin
              </h3>
              <p className="mt-2 text-sm text-[#5C4C68]">
                Enter the first day of your Last Menstrual Period on the left to preview
                and save your pregnancy progress.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
