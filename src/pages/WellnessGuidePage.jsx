import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Info } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';

export default function WellnessGuidePage() {
  const [guides, setGuides] = useState([]);
  const [trimesterFilter, setTrimesterFilter] = useState(1);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadGuides() {
      setLoading(true);
      try {
        const res = await api.listWellnessGuides();
        const items = res.guides || [];
        setGuides(items);
        setDisclaimer(res.medical_disclaimer || '');
        if (items.length > 0) {
          setSelectedWeek(items[0].week_number);
          setTrimesterFilter(items[0].trimester);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadGuides();
  }, []);

  const trimesterGuides = useMemo(
    () => guides.filter((g) => g.trimester === trimesterFilter),
    [guides, trimesterFilter]
  );

  const activeGuide = useMemo(
    () =>
      guides.find((g) => g.week_number === selectedWeek) ||
      trimesterGuides[0] ||
      null,
    [guides, trimesterGuides, selectedWeek]
  );

  const handleSelectTrimester = (tri) => {
    setTrimesterFilter(tri);
    const firstInTri = guides.find((g) => g.trimester === tri);
    if (firstInTri) {
      setSelectedWeek(firstInTri.week_number);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9D4E7B]">Educational Resources</p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
            Pregnancy Wellness Guide
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F3FA] border border-[#EADFF0]">
          {[1, 2, 3].map((tri) => (
            <button
              key={tri}
              type="button"
              onClick={() => handleSelectTrimester(tri)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                trimesterFilter === tri
                  ? 'bg-white text-[#9D4E7B] border border-[#EADFF0]'
                  : 'text-[#5C4C68] hover:text-[#24192C]'
              }`}
            >
              Trimester {tri}
            </button>
          ))}
        </div>
      </div>

      {/* Explicit Medical Disclaimer */}
      <div className="rounded-xl border border-[#DFD2EE] bg-[#F7F3FA] px-5 py-4 flex items-start gap-3 text-sm text-[#24192C]">
        <Info className="h-5 w-5 text-[#7C5BA6] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">Educational Information Notice</p>
          <p className="mt-0.5 text-xs text-[#5C4C68] leading-relaxed">
            {disclaimer ||
              'Content below is educational pregnancy wellness information and does not constitute medical diagnosis or replace care from your obstetrician.'}
          </p>
        </div>
      </div>

      <StatusNotice type="error" message={error} onDismiss={() => setError('')} />

      {loading ? (
        <div className="h-64 pc-card animate-pulse bg-[#F7F3FA]" />
      ) : guides.length === 0 ? (
        <EmptyState
          title="No Weekly Wellness Guides Loaded"
          description="Weekly pregnancy wellness guides are currently unavailable."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Week Selector List */}
          <aside className="lg:col-span-4 pc-card p-4 space-y-3">
            <h2 className="px-2 font-display text-base font-semibold text-[#24192C]">
              Select Week (Trimester {trimesterFilter})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5 max-h-[520px] overflow-y-auto pr-1">
              {trimesterGuides.map((g) => {
                const selected = activeGuide?.week_number === g.week_number;
                return (
                  <button
                    key={g.week_number}
                    type="button"
                    onClick={() => setSelectedWeek(g.week_number)}
                    className={`text-left rounded-xl border px-3 py-2.5 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#FDF2F7] border-[#E8B8D1] text-[#9D4E7B]'
                        : 'bg-white border-[#EADFF0] text-[#5C4C68] hover:bg-[#FAF7FC]'
                    }`}
                  >
                    <p className="font-mono-nums text-xs font-semibold">
                      Week {g.week_number}
                    </p>
                    <p className="mt-0.5 text-xs truncate">{g.baby_size_comparison}</p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Week Editorial Content */}
          <section className="lg:col-span-8 space-y-5">
            {activeGuide ? (
              <article className="pc-card overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-12 items-stretch border-b border-[#EADFF0]">
                  <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
                    <div>
                      <p className="font-mono-nums text-xs font-medium text-[#9D4E7B]">
                        Week {activeGuide.week_number} · Trimester {activeGuide.trimester}
                      </p>
                      <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
                        Size of a {activeGuide.baby_size_comparison}
                      </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#F2EAF6]">
                      <div>
                        <p className="text-xs text-[#7D6D89]">Estimated Length</p>
                        <p className="font-mono-nums text-lg font-semibold text-[#24192C]">
                          {activeGuide.baby_length_cm} cm
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#7D6D89]">Estimated Weight</p>
                        <p className="font-mono-nums text-lg font-semibold text-[#24192C]">
                          {activeGuide.baby_weight_g} g
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-5 bg-[#FFFDF2] min-h-[180px] flex items-center justify-center p-3">
                    <img
                      src="/assets/aistudio/image_e8d82fde.png"
                      alt="PregaCare maternal wellness illustration"
                      referrerPolicy="no-referrer"
                      className="h-full max-h-48 w-full object-contain"
                    />
                  </div>
                </div>

                <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-2 font-display text-base font-semibold text-[#24192C]">
                      <BookOpen className="h-4 w-4 text-[#9D4E7B]" />
                      <span>Baby Development</span>
                    </h3>
                    <p className="text-sm text-[#5C4C68] leading-relaxed">
                      {activeGuide.baby_development}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-base font-semibold text-[#24192C]">
                      Maternal Body Changes
                    </h3>
                    <p className="text-sm text-[#5C4C68] leading-relaxed">
                      {activeGuide.maternal_changes}
                    </p>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-[#F2EAF6]">
                    <h3 className="font-display text-base font-semibold text-[#24192C]">
                      Nutrition &amp; Healthy Lifestyle
                    </h3>
                    <p className="text-sm text-[#5C4C68] leading-relaxed">
                      {activeGuide.nutrition_advice}
                    </p>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-[#F2EAF6]">
                    <h3 className="font-display text-base font-semibold text-[#24192C]">
                      General Pregnancy Care
                    </h3>
                    <p className="text-sm text-[#5C4C68] leading-relaxed">
                      {activeGuide.wellness_tips}
                    </p>
                  </div>

                  <div className="sm:col-span-2 pc-surface-subtle p-4 space-y-1">
                    <h3 className="text-sm font-semibold text-[#24192C]">
                      When to Consult Your Doctor
                    </h3>
                    <p className="text-xs text-[#5C4C68] leading-relaxed">
                      {activeGuide.when_to_consult_doctor}
                    </p>
                  </div>
                </div>
              </article>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
