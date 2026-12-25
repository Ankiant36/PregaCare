import React, { useCallback, useEffect, useState } from 'react';
import {
  HeartHandshake,
  Info,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Stethoscope,
  Trash2,
  Wind,
} from 'lucide-react';
import EmptyState from '../components/EmptyState';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';
import { useLanguage } from '../services/languageContext';

const MOOD_OPTIONS = [
  { id: 'calm', en: 'Calm', bn: 'শান্ত', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { id: 'happy', en: 'Happy', bn: 'আনন্দিত', cls: 'bg-[#FDF2F7] text-[#9D4E7B] border-[#E8B8D1]' },
  { id: 'tired', en: 'Tired', bn: 'ক্লান্ত', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  { id: 'anxious', en: 'Anxious', bn: 'দুশ্চিন্তাগ্রস্ত', cls: 'bg-[#F5F0FA] text-[#634489] border-[#DFD2EE]' },
  { id: 'overwhelmed', en: 'Overwhelmed', bn: 'বিপর্যস্ত', cls: 'bg-rose-50 text-rose-800 border-rose-200' },
];

const STRESS_STYLES = {
  low: { en: 'Low', bn: 'কম', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  moderate: { en: 'Moderate', bn: 'মাঝারি', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  high: { en: 'High', bn: 'বেশি', cls: 'bg-rose-50 text-rose-800 border-rose-200' },
};

const BREATH_PHASES = [
  { key: 'inhale', seconds: 4, en: 'Breathe In Slowly', bn: 'ধীরে শ্বাস নিন', scale: 'scale-110' },
  { key: 'hold', seconds: 4, en: 'Hold Gently', bn: 'ধীরে ধরে রাখুন', scale: 'scale-110' },
  { key: 'exhale', seconds: 6, en: 'Breathe Out Softly', bn: 'ধীরে শ্বাস ছাড়ুন', scale: 'scale-90' },
];

const GROUNDING_TIPS = {
  en: [
    {
      title: '5-4-3-2-1 Grounding Pause',
      text: 'Notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 calm thought you can hold onto.',
    },
    {
      title: 'Rest Without Guilt',
      text: 'Pregnancy uses steady physical and emotional energy. A 20-minute quiet rest or gentle stretch can ease mental fatigue.',
    },
    {
      title: 'Share One Honest Feeling',
      text: 'Talk to a trusted partner, family member, or close friend about how you really feel today instead of keeping worries inside.',
    },
    {
      title: 'Limit Overwhelming Feeds',
      text: 'Step away from alarming online stories or comparisons. Rely on your obstetrician and trusted prenatal guidance.',
    },
  ],
  bn: [
    {
      title: '৫-৪-৩-২-১ গ্রাউন্ডিং বিরতি',
      text: 'চারপাশে দেখা যায় এমন ৫টি জিনিস, ছোঁয়া যায় ৪টি, শোনা যায় ৩টি শব্দ, ২টি গন্ধ এবং ১টি শান্ত ভাবনার দিকে মন দিন।',
    },
    {
      title: 'নিজেকে বিশ্রাম দিন',
      text: 'গর্ভাবস্থায় শরীর ও মনের অনেক শক্তি খরচ হয়। দিনে ২০ মিনিট নিরিবিলি বিশ্রাম বা হালকা স্ট্রেচ মানসিক ক্লান্তি কমায়।',
    },
    {
      title: 'কাছের কারো সাথে কথা বলুন',
      text: 'মনের দুশ্চিন্তা একা চেপে না রেখে স্বামী, পরিবার বা বিশ্বস্ত বন্ধুর সাথে আজকের অনুভূতি ভাগ করে নিন।',
    },
    {
      title: 'অতিরিক্ত তথ্য থেকে বিরতি নিন',
      text: 'ভয় বা দুশ্চিন্তা বাড়ায় এমন অনলাইন পোস্ট এড়িয়ে চলুন। নির্ভরযোগ্য তথ্য ও নিজের ডাক্তারের পরামর্শকে গুরুত্ব দিন।',
    },
  ],
};

const EMPTY_FORM = {
  check_in_date: new Date().toISOString().slice(0, 10),
  mood: 'calm',
  stress_level: 'low',
  sleep_hours: '',
  notes: '',
};

export default function MentalHealthPage({ onNavigate }) {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';

  const [checkIns, setCheckIns] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ type: 'info', text: '' });

  // Guided breathing timer state
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathState, setBreathState] = useState({
    phaseIdx: 0,
    secondsLeft: BREATH_PHASES[0].seconds,
    cyclesCompleted: 0,
  });

  const loadCheckIns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listMentalHealthCheckIns();
      setCheckIns(res.check_ins || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCheckIns();
  }, [loadCheckIns]);

  useEffect(() => {
    if (!isBreathing) return undefined;
    const timer = window.setInterval(() => {
      setBreathState((prev) => {
        if (prev.secondsLeft > 1) {
          return { ...prev, secondsLeft: prev.secondsLeft - 1 };
        }
        const nextPhaseIdx = (prev.phaseIdx + 1) % BREATH_PHASES.length;
        return {
          phaseIdx: nextPhaseIdx,
          secondsLeft: BREATH_PHASES[nextPhaseIdx].seconds,
          cyclesCompleted:
            nextPhaseIdx === 0 ? prev.cyclesCompleted + 1 : prev.cyclesCompleted,
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isBreathing]);

  const resetBreathing = () => {
    setIsBreathing(false);
    setBreathState({
      phaseIdx: 0,
      secondsLeft: BREATH_PHASES[0].seconds,
      cyclesCompleted: 0,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice({ type: 'info', text: '' });
    try {
      await api.createMentalHealthCheckIn({
        check_in_date: form.check_in_date,
        mood: form.mood,
        stress_level: form.stress_level,
        sleep_hours: form.sleep_hours !== '' ? Number(form.sleep_hours) : null,
        notes: form.notes.trim() || null,
      });
      setNotice({
        type: 'success',
        text: isBn
          ? 'আজকের মানসিক স্বাস্থ্য চেক-ইন সংরক্ষিত হয়েছে।'
          : 'Your emotional check-in has been saved.',
      });
      setForm(EMPTY_FORM);
      await loadCheckIns();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteMentalHealthCheckIn(id);
      setNotice({
        type: 'success',
        text: isBn ? 'চেক-ইন মুছে ফেলা হয়েছে।' : 'Check-in entry deleted.',
      });
      await loadCheckIns();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const latest = checkIns[0] || null;
  const needsExtraSupport =
    latest &&
    (latest.stress_level === 'high' ||
      latest.mood === 'anxious' ||
      latest.mood === 'overwhelmed');
  const activePhase = BREATH_PHASES[breathState.phaseIdx];
  const tips = isBn ? GROUNDING_TIPS.bn : GROUNDING_TIPS.en;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7C5BA6]">
            {isBn ? 'মানসিক ও আবেগীয় যত্ন' : 'Emotional & Maternal Well-Being'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
            {isBn ? 'মানসিক স্বাস্থ্য সাপোর্ট' : 'Mental Health Support'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('doctors')}
          className="pc-btn-secondary self-start sm:self-auto"
        >
          <Stethoscope className="h-4 w-4 text-[#9D4E7B]" aria-hidden="true" />
          <span>{isBn ? 'ডাক্তারের পরামর্শ নিন' : 'Consult a Doctor'}</span>
        </button>
      </div>

      {/* Non-diagnostic support notice */}
      <div className="rounded-xl border border-[#DFD2EE] bg-[#F7F3FA] px-5 py-4 flex items-start gap-3 text-sm text-[#24192C]">
        <Info className="h-5 w-5 text-[#7C5BA6] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">
            {isBn ? 'আপনার মনের যত্ন নেওয়াও সমান জরুরি' : 'Your Emotional Health Matters Too'}
          </p>
          <p className="mt-0.5 text-xs text-[#5C4C68] leading-relaxed">
            {isBn
              ? 'এই অংশটি সাধারণ মানসিক প্রশান্তি ও দৈনিক অনুভূতি ট্র্যাক করার জন্য। টানা দুই সপ্তাহ মন খারাপ, অতিরিক্ত দুশ্চিন্তা বা ঘুমে সমস্যা থাকলে অবশ্যই আপনার ডাক্তার বা মানসিক স্বাস্থ্য বিশেষজ্ঞের সাথে কথা বলুন।'
              : 'This space helps you track daily feelings and practice calm routines. If anxiety, sadness, or overwhelm persists for more than two weeks, please reach out to your obstetrician or a licensed mental health professional.'}
          </p>
        </div>
      </div>

      <StatusNotice
        type={notice.type}
        message={notice.text}
        onDismiss={() => setNotice({ type: 'info', text: '' })}
      />

      {/* Contextual Support Banner when stress is high or mood is anxious/overwhelmed */}
      {needsExtraSupport ? (
        <div className="rounded-xl border border-[#E8B8D1] bg-[#FDF2F7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <HeartHandshake className="h-5 w-5 text-[#9D4E7B] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#24192C]">
                {isBn
                  ? 'আপনার সাম্প্রতিক চেক-ইনে মানসিক চাপ বেশি দেখা যাচ্ছে'
                  : 'Your latest check-in shows elevated stress or worry'}
              </p>
              <p className="text-xs text-[#5C4C68] leading-relaxed">
                {isBn
                  ? 'নিচের শ্বাস-প্রশ্বাসের অনুশীলন দিয়ে একটু শান্ত হওয়ার চেষ্টা করুন এবং প্রয়োজনে বিশেষজ্ঞ ডাক্তারের সাথে পরামর্শ বুক করুন।'
                  : 'Try a couple of calm breathing cycles below, lean on someone you trust, and consider booking a supportive check-in with your doctor.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="pc-btn-primary self-start sm:self-center"
          >
            {isBn ? 'অ্যাপয়েন্টমেন্ট বুক করুন' : 'Book Appointment'}
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Emotional Check-In Form */}
        <section className="lg:col-span-5 pc-card p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#24192C]">
              {isBn ? 'দৈনিক অনুভূতি চেক-ইন' : 'Daily Mood & Stress Check-In'}
            </h2>
            <p className="mt-1 text-xs text-[#5C4C68]">
              {isBn
                ? 'আজ আপনার মন কেমন আছে তা সহজভাবে লিখে রাখুন।'
                : 'Take a quiet moment to note how you are feeling today.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1.5">
                {isBn ? 'আজকের মুড নির্বাচন করুন *' : 'How are you feeling? *'}
              </label>
              <div className="flex flex-wrap gap-2">
                {MOOD_OPTIONS.map((m) => {
                  const selected = form.mood === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, mood: m.id }))}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#9D4E7B] text-white border-[#9D4E7B]'
                          : 'bg-white text-[#5C4C68] border-[#EADFF0] hover:bg-[#FAF7FC]'
                      }`}
                    >
                      {isBn ? m.bn : m.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  {isBn ? 'তারিখ *' : 'Date *'}
                </label>
                <input
                  type="date"
                  required
                  value={form.check_in_date}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, check_in_date: e.target.value }))
                  }
                  className="pc-input font-mono-nums"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  {isBn ? 'মানসিক চাপের মাত্রা *' : 'Stress Level *'}
                </label>
                <select
                  value={form.stress_level}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, stress_level: e.target.value }))
                  }
                  className="pc-input"
                >
                  <option value="low">{isBn ? 'কম (Low)' : 'Low'}</option>
                  <option value="moderate">{isBn ? 'মাঝারি (Moderate)' : 'Moderate'}</option>
                  <option value="high">{isBn ? 'বেশি (High)' : 'High'}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                {isBn ? 'গত রাতের ঘুম (ঘণ্টা)' : 'Last Night Sleep (hours)'}
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={24}
                value={form.sleep_hours}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sleep_hours: e.target.value }))
                }
                placeholder="e.g., 7.5"
                className="pc-input font-mono-nums"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                {isBn ? 'মনের কথা বা নোট (ঐচ্ছিক)' : 'Personal Reflection / Notes'}
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder={
                  isBn
                    ? 'কী আপনাকে শান্ত করেছে বা কী নিয়ে দুশ্চিন্তা হচ্ছে...'
                    : 'What brought you calm today, or what is on your mind?'
                }
                className="pc-input"
              />
            </div>

            <button type="submit" disabled={submitting} className="pc-btn-primary w-full">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? isBn
                    ? 'সংরক্ষণ হচ্ছে...'
                    : 'Saving...'
                  : isBn
                  ? 'চেক-ইন সংরক্ষণ করুন'
                  : 'Save Check-In'}
              </span>
            </button>
          </form>
        </section>

        {/* Guided Breathing Exercise */}
        <section className="lg:col-span-7 pc-card p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-[#24192C]">
                <Wind className="h-5 w-5 text-[#7C5BA6]" aria-hidden="true" />
                <span>
                  {isBn
                    ? '৪-৪-৬ শান্ত শ্বাস-প্রশ্বাস অনুশীলন'
                    : '4-4-6 Calm Breathing Exercise'}
                </span>
              </h2>
              <p className="text-xs text-[#5C4C68]">
                {isBn
                  ? '৪ সেকেন্ড শ্বাস নিন · ৪ সেকেন্ড ধরে রাখুন · ৬ সেকেন্ডে ধীরে ছাড়ুন'
                  : 'Inhale 4 seconds · Hold 4 seconds · Exhale slowly for 6 seconds'}
              </p>
            </div>
            <span className="font-mono-nums text-xs font-medium text-[#7C5BA6]">
              {isBn
                ? `সম্পন্ন চক্র: ${breathState.cyclesCompleted}`
                : `Cycles completed: ${breathState.cyclesCompleted}`}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center py-6 gap-5">
            <div
              className={`h-40 w-40 rounded-full bg-gradient-to-br from-[#FDF2F7] to-[#EFE7F8] border-2 border-[#D9C2EB] flex flex-col items-center justify-center transition-transform duration-1000 ${
                isBreathing ? activePhase.scale : 'scale-100'
              }`}
            >
              <span className="font-mono-nums text-3xl font-semibold text-[#9D4E7B]">
                {breathState.secondsLeft}s
              </span>
              <span className="mt-1 px-3 text-center text-xs font-medium text-[#5C4C68]">
                {isBreathing
                  ? isBn
                    ? activePhase.bn
                    : activePhase.en
                  : isBn
                  ? 'শুরু করতে প্রস্তুত'
                  : 'Ready to begin'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsBreathing((prev) => !prev)}
                className="pc-btn-primary"
              >
                {isBreathing ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>{isBn ? 'বিরতি' : 'Pause'}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{isBn ? 'শুরু করুন' : 'Start Exercise'}</span>
                  </>
                )}
              </button>
              <button type="button" onClick={resetBreathing} className="pc-btn-secondary">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{isBn ? 'রিসেট' : 'Reset'}</span>
              </button>
            </div>
          </div>

          {/* Grounding Tips Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#EADFF0]">
            {tips.map((tip) => (
              <div key={tip.title} className="pc-surface-subtle p-4 space-y-1">
                <p className="text-sm font-semibold text-[#24192C]">{tip.title}</p>
                <p className="text-xs text-[#5C4C68] leading-relaxed">{tip.text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Emotional Check-In History */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#24192C]">
          {isBn ? 'পূর্ববর্তী চেক-ইন ইতিহাস' : 'Check-In History'}
        </h2>

        {loading ? (
          <div className="h-36 pc-card animate-pulse bg-[#F7F3FA]" />
        ) : checkIns.length === 0 ? (
          <EmptyState
            title={
              isBn ? 'এখনো কোনো চেক-ইন নেই' : 'No Emotional Check-Ins Logged Yet'
            }
            description={
              isBn
                ? 'উপরের ফর্ম দিয়ে আজ আপনার মুড ও মানসিক চাপের মাত্রা সংরক্ষণ করুন।'
                : 'Use the check-in form above to keep a gentle timeline of your mood, stress, and sleep.'
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {checkIns.map((entry) => {
              const moodMeta =
                MOOD_OPTIONS.find((m) => m.id === entry.mood) || MOOD_OPTIONS[0];
              const stressMeta =
                STRESS_STYLES[entry.stress_level] || STRESS_STYLES.low;
              return (
                <article
                  key={entry.checkin_id}
                  className="pc-card p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md border px-2.5 py-0.5 text-xs font-medium ${moodMeta.cls}`}
                      >
                        {isBn ? moodMeta.bn : moodMeta.en}
                      </span>
                      <span
                        className={`rounded-md border px-2.5 py-0.5 text-xs font-medium ${stressMeta.cls}`}
                      >
                        {isBn ? `চাপ: ${stressMeta.bn}` : `Stress: ${stressMeta.en}`}
                      </span>
                    </div>
                    <p className="font-mono-nums text-xs text-[#7D6D89]">
                      {entry.check_in_date}
                      {entry.sleep_hours != null
                        ? isBn
                          ? ` · ঘুম: ${entry.sleep_hours} ঘণ্টা`
                          : ` · Sleep: ${entry.sleep_hours} hrs`
                        : ''}
                    </p>
                    {entry.notes ? (
                      <p className="text-sm text-[#5C4C68] leading-relaxed">
                        {entry.notes}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.checkin_id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isBn ? 'মুছুন' : 'Delete'}</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
