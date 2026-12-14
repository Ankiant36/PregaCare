import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Pencil, Plus, Trash2 } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import StatusNotice from '../components/StatusNotice';
import { api } from '../services/api';

const EMPTY_FORM = {
  medication_name: '',
  dosage: '',
  frequency: 'Once daily',
  start_date: new Date().toISOString().slice(0, 10),
  end_date: '',
  prescribed_by: '',
  instructions: '',
  is_active: true,
  reminder_time: '08:00',
  days_of_week: 'Daily',
};

export default function MedicationManagementPage() {
  const [medications, setMedications] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [newReminder, setNewReminder] = useState({
    medicationId: null,
    reminder_time: '20:00',
    days_of_week: 'Daily',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState({ type: 'info', text: '' });

  const loadMedications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listMedications();
      setMedications(res.medications || []);
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMedications();
  }, [loadMedications]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice({ type: 'info', text: '' });

    try {
      if (editingId) {
        await api.updateMedication(editingId, {
          medication_name: form.medication_name.trim(),
          dosage: form.dosage.trim(),
          frequency: form.frequency.trim(),
          start_date: form.start_date,
          end_date: form.end_date || null,
          prescribed_by: form.prescribed_by.trim() || null,
          instructions: form.instructions.trim() || null,
          is_active: form.is_active,
        });
        setNotice({ type: 'success', text: 'Medication record updated.' });
      } else {
        await api.createMedication({
          medication_name: form.medication_name.trim(),
          dosage: form.dosage.trim(),
          frequency: form.frequency.trim(),
          start_date: form.start_date,
          end_date: form.end_date || null,
          prescribed_by: form.prescribed_by.trim() || null,
          instructions: form.instructions.trim() || null,
          is_active: form.is_active,
          reminders: form.reminder_time
            ? [
                {
                  reminder_time: `${form.reminder_time}:00`,
                  days_of_week: form.days_of_week,
                  is_enabled: true,
                },
              ]
            : [],
        });
        setNotice({
          type: 'success',
          text: 'Medication and reminder saved.',
        });
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadMedications();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (med) => {
    setEditingId(med.medication_id);
    setForm({
      medication_name: med.medication_name,
      dosage: med.dosage,
      frequency: med.frequency,
      start_date: med.start_date,
      end_date: med.end_date || '',
      prescribed_by: med.prescribed_by || '',
      instructions: med.instructions || '',
      is_active: Boolean(med.is_active),
      reminder_time: '08:00',
      days_of_week: 'Daily',
    });
  };

  const handleDeleteMedication = async (id) => {
    try {
      await api.deleteMedication(id);
      setNotice({ type: 'success', text: 'Medication deleted.' });
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      await loadMedications();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!newReminder.medicationId) return;
    try {
      await api.addReminder(newReminder.medicationId, {
        reminder_time:
          newReminder.reminder_time.length === 5
            ? `${newReminder.reminder_time}:00`
            : newReminder.reminder_time,
        days_of_week: newReminder.days_of_week,
        is_enabled: true,
      });
      setNewReminder({
        medicationId: null,
        reminder_time: '20:00',
        days_of_week: 'Daily',
      });
      setNotice({ type: 'success', text: 'Reminder time added.' });
      await loadMedications();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleToggleReminder = async (rem) => {
    try {
      await api.updateReminder(rem.reminder_id, {
        reminder_time: rem.reminder_time,
        days_of_week: rem.days_of_week,
        is_enabled: !rem.is_enabled,
      });
      await loadMedications();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const handleDeleteReminder = async (reminderId) => {
    try {
      await api.deleteReminder(reminderId);
      await loadMedications();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#9D4E7B]">Prescriptions &amp; Supplements</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#24192C]">
          Medication Management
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
            {editingId ? 'Edit Medication' : 'Add Medication & Reminder'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Medication / Supplement Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={form.medication_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, medication_name: e.target.value }))
                }
                placeholder="e.g., Prenatal Multivitamin + Folic Acid"
                className="pc-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Dosage *
                </label>
                <input
                  type="text"
                  required
                  value={form.dosage}
                  onChange={(e) => setForm((f) => ({ ...f, dosage: e.target.value }))}
                  placeholder="e.g., 400 mcg / 1 tablet"
                  className="pc-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Frequency *
                </label>
                <input
                  type="text"
                  required
                  value={form.frequency}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, frequency: e.target.value }))
                  }
                  placeholder="Once daily"
                  className="pc-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.start_date}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, start_date: e.target.value }))
                  }
                  className="pc-input font-mono-nums"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#24192C] mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
                  className="pc-input font-mono-nums"
                />
              </div>
            </div>

            {!editingId ? (
              <div className="pc-surface-subtle p-3.5 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#24192C] mb-1">
                    Reminder Time
                  </label>
                  <input
                    type="time"
                    value={form.reminder_time}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, reminder_time: e.target.value }))
                    }
                    className="pc-input font-mono-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#24192C] mb-1">
                    Schedule
                  </label>
                  <input
                    type="text"
                    value={form.days_of_week}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, days_of_week: e.target.value }))
                    }
                    placeholder="Daily"
                    className="pc-input"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Prescribed By
              </label>
              <input
                type="text"
                value={form.prescribed_by}
                onChange={(e) =>
                  setForm((f) => ({ ...f, prescribed_by: e.target.value }))
                }
                placeholder="e.g., Dr. Sarah Jenkins"
                className="pc-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#24192C] mb-1">
                Instructions
              </label>
              <textarea
                rows={2}
                value={form.instructions}
                onChange={(e) =>
                  setForm((f) => ({ ...f, instructions: e.target.value }))
                }
                placeholder="Take after breakfast with water"
                className="pc-input"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-[#24192C]">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_active: e.target.checked }))
                }
                className="h-4 w-4 accent-[#9D4E7B]"
              />
              <span>Active medication</span>
            </label>

            <div className="flex items-center gap-2 pt-1">
              <button type="submit" disabled={submitting} className="pc-btn-primary flex-1">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Saving...'
                    : editingId
                    ? 'Update Medication'
                    : 'Save Medication'}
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
          <h2 className="font-display text-xl font-semibold text-[#24192C]">
            Medication List &amp; Reminders
          </h2>

          {loading ? (
            <div className="h-48 pc-card animate-pulse bg-[#F7F3FA]" />
          ) : medications.length === 0 ? (
            <EmptyState
              title="No Medications Added Yet"
              description="Record prenatal vitamins, iron supplements, or prescribed medications along with daily reminder times."
            />
          ) : (
            <div className="space-y-4">
              {medications.map((med) => (
                <article key={med.medication_id} className="pc-card p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-semibold text-[#24192C]">
                          {med.medication_name}
                        </h3>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                            med.is_active
                              ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
                              : 'text-[#5C4C68] bg-[#F7F3FA] border-[#EADFF0]'
                          }`}
                        >
                          {med.is_active ? 'Active' : 'Completed'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5C4C68]">
                        {med.dosage} · {med.frequency}
                        {med.prescribed_by ? ` · Prescribed by ${med.prescribed_by}` : ''}
                      </p>
                      <p className="mt-0.5 font-mono-nums text-xs text-[#7D6D89]">
                        Start: {med.start_date}
                        {med.end_date ? ` · End: ${med.end_date}` : ' · Ongoing'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(med)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#7C5BA6] hover:underline cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedication(med.medication_id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:underline cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {med.instructions ? (
                    <p className="text-sm text-[#5C4C68]">{med.instructions}</p>
                  ) : null}

                  <div className="pt-3 border-t border-[#F2EAF6] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#24192C]">
                        <Bell className="h-3.5 w-3.5 text-[#9D4E7B]" />
                        Reminders
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setNewReminder({
                            medicationId: med.medication_id,
                            reminder_time: '20:00',
                            days_of_week: 'Daily',
                          })
                        }
                        className="text-xs font-semibold text-[#9D4E7B] hover:underline cursor-pointer"
                      >
                        + Add Reminder Time
                      </button>
                    </div>

                    {newReminder.medicationId === med.medication_id ? (
                      <form
                        onSubmit={handleAddReminder}
                        className="flex flex-wrap items-center gap-2 bg-[#FAF7FC] p-2.5 rounded-xl border border-[#EADFF0]"
                      >
                        <input
                          type="time"
                          required
                          value={newReminder.reminder_time}
                          onChange={(e) =>
                            setNewReminder((r) => ({
                              ...r,
                              reminder_time: e.target.value,
                            }))
                          }
                          className="rounded-lg border border-[#DCCDE5] bg-white px-2.5 py-1 text-xs font-mono-nums"
                        />
                        <input
                          type="text"
                          required
                          value={newReminder.days_of_week}
                          onChange={(e) =>
                            setNewReminder((r) => ({
                              ...r,
                              days_of_week: e.target.value,
                            }))
                          }
                          className="rounded-lg border border-[#DCCDE5] bg-white px-2.5 py-1 text-xs w-32"
                        />
                        <button type="submit" className="pc-btn-primary !py-1 !px-3 !text-xs">
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setNewReminder({
                              medicationId: null,
                              reminder_time: '20:00',
                              days_of_week: 'Daily',
                            })
                          }
                          className="pc-btn-secondary !py-1 !px-2.5 !text-xs"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : null}

                    {med.reminders && med.reminders.length > 0 ? (
                      <div className="space-y-1.5">
                        {med.reminders.map((rem) => (
                          <div
                            key={rem.reminder_id}
                            className="flex items-center justify-between gap-3 rounded-lg bg-[#FAF7FC] px-3 py-2 text-xs"
                          >
                            <div className="flex items-center gap-3">
                              <span className="font-mono-nums font-semibold text-[#24192C]">
                                {String(rem.reminder_time).slice(0, 5)}
                              </span>
                              <span className="text-[#5C4C68]">{rem.days_of_week}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => handleToggleReminder(rem)}
                                className={`font-semibold cursor-pointer ${
                                  rem.is_enabled ? 'text-emerald-700' : 'text-[#7D6D89]'
                                }`}
                              >
                                {rem.is_enabled ? 'Enabled' : 'Paused'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteReminder(rem.reminder_id)}
                                className="text-rose-700 hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#7D6D89]">No reminder times set.</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
