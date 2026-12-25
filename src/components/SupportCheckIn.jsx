import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  HeartHandshake,
  RotateCcw,
  Smile,
  Stethoscope,
} from 'lucide-react';
import { useLanguage } from '../services/languageContext';

const CHECKIN_STORAGE_KEY = 'pregacare_support_choice';

const OPTIONS = [
  {
    id: 'mental',
    Icon: HeartHandshake,
    accent: 'text-[#7C5BA6]',
    cardHover: 'hover:border-[#C5B0DF] hover:bg-[#F7F3FA]',
    recBg: 'bg-[#F7F3FA] border-[#DFD2EE]',
    badgeCls: 'text-[#634489] bg-white border-[#DFD2EE]',
    cta1Target: 'mental-health',
    cta2Target: 'doctors',
  },
  {
    id: 'physical',
    Icon: Activity,
    accent: 'text-[#9D4E7B]',
    cardHover: 'hover:border-[#E8B8D1] hover:bg-[#FDF2F7]',
    recBg: 'bg-[#FDF2F7] border-[#E8B8D1]',
    badgeCls: 'text-[#9D4E7B] bg-white border-[#E8B8D1]',
    cta1Target: 'symptoms',
    cta2Target: 'doctors',
  },
  {
    id: 'urgent',
    Icon: AlertTriangle,
    accent: 'text-rose-700',
    cardHover: 'hover:border-rose-300 hover:bg-rose-50/70',
    recBg: 'bg-rose-50 border-rose-200',
    badgeCls: 'text-rose-800 bg-white border-rose-200',
    cta1Target: 'doctors',
    cta2Target: 'health',
  },
  {
    id: 'doctor',
    Icon: Stethoscope,
    accent: 'text-[#7C5BA6]',
    cardHover: 'hover:border-[#C5B0DF] hover:bg-[#F7F3FA]',
    recBg: 'bg-[#F7F3FA] border-[#DFD2EE]',
    badgeCls: 'text-[#634489] bg-white border-[#DFD2EE]',
    cta1Target: 'appointments',
    cta2Target: 'doctors',
  },
  {
    id: 'good',
    Icon: Smile,
    accent: 'text-emerald-700',
    cardHover: 'hover:border-emerald-300 hover:bg-emerald-50/60',
    recBg: 'bg-emerald-50/70 border-emerald-200',
    badgeCls: 'text-emerald-800 bg-white border-emerald-200',
    cta1Target: 'health',
    cta2Target: 'wellness',
  },
];

export default function SupportCheckIn({ onNavigate }) {
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState(() => {
    try {
      const saved = window.localStorage.getItem(CHECKIN_STORAGE_KEY);
      return OPTIONS.some((opt) => opt.id === saved) ? saved : '';
    } catch {
      return '';
    }
  });

  const handleSelect = (id) => {
    setSelectedId(id);
    try {
      window.localStorage.setItem(CHECKIN_STORAGE_KEY, id);
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleReset = () => {
    setSelectedId('');
    try {
      window.localStorage.removeItem(CHECKIN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const activeOption = OPTIONS.find((opt) => opt.id === selectedId) || null;

  return (
    <section className="pc-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#9D4E7B]">{t('supportEyebrow')}</p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#24192C]">
            {t('supportTitle')}
          </h2>
          <p className="text-sm text-[#5C4C68] max-w-2xl leading-relaxed">
            {t('supportSubtitle')}
          </p>
        </div>

        {activeOption ? (
          <button
            type="button"
            onClick={handleReset}
            className="pc-btn-secondary !py-1.5 !px-3 !text-xs self-start"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('supportChangeBtn')}</span>
          </button>
        ) : null}
      </div>

      {!activeOption ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {OPTIONS.map((opt) => {
            const Icon = opt.Icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelect(opt.id)}
                className={`text-left rounded-xl border border-[#EADFF0] bg-white p-4 flex flex-col gap-2.5 transition-colors cursor-pointer ${opt.cardHover}`}
              >
                <div className="h-9 w-9 rounded-lg bg-[#FAF7FC] border border-[#EADFF0] flex items-center justify-center shrink-0">
                  <Icon className={`h-4 w-4 ${opt.accent}`} aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#24192C] leading-snug">
                    {t(`opt_${opt.id}_title`)}
                  </p>
                  <p className="text-xs text-[#5C4C68] leading-relaxed">
                    {t(`opt_${opt.id}_desc`)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className={`rounded-xl border p-5 sm:p-6 space-y-4 ${activeOption.recBg}`}>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${activeOption.badgeCls}`}
            >
              <activeOption.Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t(`rec_${activeOption.id}_badge`)}</span>
            </span>
            <span className="text-xs text-[#5C4C68]">{t('supportRecommendedLabel')}</span>
          </div>

          <div className="space-y-1.5 max-w-3xl">
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#24192C]">
              {t(`rec_${activeOption.id}_title`)}
            </h3>
            <p className="text-sm text-[#5C4C68] leading-relaxed">
              {t(`rec_${activeOption.id}_body`)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate(activeOption.cta1Target)}
              className="pc-btn-primary"
            >
              <span>{t(`rec_${activeOption.id}_cta1`)}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate(activeOption.cta2Target)}
              className="pc-btn-secondary"
            >
              <span>{t(`rec_${activeOption.id}_cta2`)}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
