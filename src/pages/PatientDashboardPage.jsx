import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, HeartPulse, Pill, Plus, RefreshCw } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import MetricTile from '../components/MetricTile';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';
import { APPOINTMENT_STATUS_STYLES } from '../styles/theme';

export default function PatientDashboardPage({ onNavigate }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getDashboard();
      setDashboard(data);
    } catch (err) {
      setError(err.message || 'Failed to load patient dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 pc-card animate-pulse bg-[#F7F3FA]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 pc-card animate-pulse bg-[#F7F3FA]" />
          ))}
        </div>
      </div>
    );
  }

  const pregnancy = dashboard?.pregnancy;
  const guide = dashboard?.weekly_guide;
  const records = dashboard?.recent_health_records || [];
  const appointments = dashboard?.upcoming_appointments || [];
  const reminders = dashboard?.medication_reminders || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9D4E7B]">Patient Overview</p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
            Welcome, {dashboard?.patient_name || 'Expecting Mother'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={loadDashboard} className="pc-btn-secondary">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('health')}
            className="pc-btn-primary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Health Record</span>
          </button>
        </div>
      </div>

      <StatusNotice type="error" message={error} onDismiss={() => setError('')} />

      {/* Pregnancy Summary Strip */}
      {pregnancy ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricTile
              label="Current Pregnancy Week"
              value={`Week ${pregnancy.current_week}`}
              detail={`Day ${pregnancy.current_day_in_week} of 7 · ${pregnancy.days_remaining} days remaining`}
            />
            <MetricTile
              label="Current Trimester"
              value={`Trimester ${pregnancy.trimester}`}
              detail={pregnancy.trimester_label}
            />
            <MetricTile
              label="Estimated Delivery Date"
              value={pregnancy.estimated_due_date}
              detail={`Estimated from LMP ${pregnancy.lmp_date}`}
            />
            <MetricTile
              label="Pregnancy Progress"
              value={`${pregnancy.progress_percent}%`}
              detail="Based on 40-week gestational timeline"
            />
          </div>

          <div className="pc-card p-5 flex flex-col sm:flex-row items-center gap-5">
            <img
              src="/assets/aistudio/image_e8d82fde.png"
              alt="PregaCare maternal wellness illustration"
              referrerPolicy="no-referrer"
              className="h-20 w-32 rounded-xl bg-[#FFFDF2] border border-[#EADFF0] object-contain p-1 shrink-0"
            />
            <div className="flex-1 w-full space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-semibold text-[#24192C]">
                  Gestational Progress Timeline
                </span>
                <span className="font-mono-nums text-xs text-[#5C4C68]">
                  {pregnancy.progress_percent}% Complete · Week {pregnancy.current_week} of 40
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-[#F2EBF6] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D982B5] to-[#7C5BA6] transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(2, pregnancy.progress_percent))}%` }}
                />
              </div>
              {guide ? (
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#5C4C68]">
                  <span>
                    Week {guide.week_number} milestone: Baby is about the size of a{' '}
                    <strong className="text-[#24192C]">{guide.baby_size_comparison}</strong> (
                    {guide.baby_length_cm} cm · {guide.baby_weight_g} g).
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('wellness')}
                    className="font-semibold text-[#9D4E7B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Weekly Wellness Guide
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <EmptyState
          title="No Pregnancy Profile Created Yet"
          description="Set your Last Menstrual Period (LMP) date to calculate your current pregnancy week, trimester, and estimated delivery date."
          actionLabel="Create Pregnancy Profile"
          onAction={() => onNavigate('tracker')}
        />
      )}

      {/* Main 2-column operational panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Health Records */}
        <section className="lg:col-span-7 pc-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-[#9D4E7B]" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-[#24192C]">
                Recent Health Records
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('health')}
              className="text-xs font-semibold text-[#9D4E7B] hover:underline cursor-pointer"
            >
              Manage All
            </button>
          </div>

          {records.length === 0 ? (
            <p className="text-sm text-[#5C4C68] py-4">
              No maternal vital readings recorded yet. Add your first weight, blood
              pressure, and blood sugar reading.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EADFF0] text-xs text-[#7D6D89]">
                    <th className="py-2 pr-4 font-medium">Date</th>
                    <th className="py-2 pr-4 font-medium text-right">Weight</th>
                    <th className="py-2 pr-4 font-medium text-right">Blood Pressure</th>
                    <th className="py-2 font-medium text-right">Blood Sugar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EAF6]">
                  {records.map((rec) => (
                    <tr key={rec.record_id} className="hover:bg-[#FAF7FC]">
                      <td className="py-2.5 pr-4 font-mono-nums text-xs text-[#24192C]">
                        {rec.record_date}
                      </td>
                      <td className="py-2.5 pr-4 font-mono-nums text-right text-[#24192C]">
                        {rec.weight_kg} kg
                      </td>
                      <td className="py-2.5 pr-4 font-mono-nums text-right text-[#24192C]">
                        {rec.systolic_bp}/{rec.diastolic_bp} mmHg
                      </td>
                      <td className="py-2.5 font-mono-nums text-right text-[#24192C]">
                        {rec.blood_sugar_mg_dl != null
                          ? `${rec.blood_sugar_mg_dl} mg/dL`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Upcoming Appointments & Medication Reminders */}
        <div className="lg:col-span-5 space-y-6">
          <section className="pc-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#7C5BA6]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-[#24192C]">
                  Upcoming Appointments
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('appointments')}
                className="text-xs font-semibold text-[#9D4E7B] hover:underline cursor-pointer"
              >
                Book / View
              </button>
            </div>

            {appointments.length === 0 ? (
              <p className="text-sm text-[#5C4C68]">
                No upcoming appointments scheduled.
              </p>
            ) : (
              <ul className="divide-y divide-[#F2EAF6]">
                {appointments.map((appt) => {
                  const statusStyle =
                    APPOINTMENT_STATUS_STYLES[appt.status] ||
                    APPOINTMENT_STATUS_STYLES.scheduled;
                  return (
                    <li key={appt.appointment_id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#24192C]">
                            {appt.doctor_name}
                          </p>
                          <p className="text-xs text-[#5C4C68]">
                            {appt.specialization} · {appt.reason}
                          </p>
                          <p className="mt-1 font-mono-nums text-xs text-[#7D6D89]">
                            {appt.appointment_date} at {String(appt.appointment_time).slice(0, 5)}
                          </p>
                        </div>
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${statusStyle.classes}`}
                        >
                          {statusStyle.label}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="pc-card p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Pill className="h-4 w-4 text-[#9D4E7B]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-[#24192C]">
                  Medication Reminders
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('medications')}
                className="text-xs font-semibold text-[#9D4E7B] hover:underline cursor-pointer"
              >
                Manage
              </button>
            </div>

            {reminders.length === 0 ? (
              <p className="text-sm text-[#5C4C68]">
                No active medication reminders configured.
              </p>
            ) : (
              <ul className="divide-y divide-[#F2EAF6]">
                {reminders.map((rem) => (
                  <li
                    key={rem.reminder_id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#24192C]">
                        {rem.medication_name}
                      </p>
                      <p className="text-xs text-[#5C4C68]">
                        {rem.dosage} · {rem.days_of_week}
                      </p>
                    </div>
                    <span className="font-mono-nums text-xs font-semibold text-[#7C5BA6]">
                      {String(rem.reminder_time).slice(0, 5)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
